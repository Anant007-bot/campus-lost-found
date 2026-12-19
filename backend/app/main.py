import os
import secrets
from pathlib import Path

from fastapi import FastAPI, Depends, HTTPException, Header, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import models, schemas
from .database import DatabaseUnavailable, ensure_db, get_db
from .matcher import score_pair, MATCH_THRESHOLD

app = FastAPI(title="Smart Campus Lost & Found")


@app.exception_handler(DatabaseUnavailable)
def db_unavailable(_: Request, e: DatabaseUnavailable):
    return JSONResponse(status_code=503, content={"detail": str(e)})


@app.get("/health")
def health():
    ensure_db()
    return {"database": "ok"}


# FRONTEND_ORIGINS: comma-separated deployed frontend URLs; any localhost port is allowed for dev.
app.add_middleware(CORSMiddleware,
                   allow_origins=[o.strip() for o in os.getenv("FRONTEND_ORIGINS", "").split(",") if o.strip()],
                   allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
                   allow_methods=["*"], allow_headers=["*"])


@app.post("/reports", response_model=schemas.ReportPublic)
def create_report(data: schemas.ReportCreate, db: Session = Depends(get_db)):
    report = models.Report(**data.model_dump())
    db.add(report)
    db.commit()
    db.refresh(report)

    # Run the matcher against all open reports of the opposite kind
    other_kind = "found" if report.kind == "lost" else "lost"
    candidates = db.query(models.Report).filter(
        models.Report.kind == other_kind,
        models.Report.status.in_(["open", "potential_match"]),
    ).all()
    for other in candidates:
        lost, found = (report, other) if report.kind == "lost" else (other, report)
        score = score_pair(lost, found)
        if score >= MATCH_THRESHOLD:
            db.add(models.Match(lost_id=lost.id, found_id=found.id, score=score))
            lost.status = found.status = "potential_match"
    db.commit()
    db.refresh(report)
    return report


@app.get("/reports", response_model=list[schemas.ReportPublic])
def list_reports(kind: str | None = None, category: str | None = None,
                 location: str | None = None, q: str | None = None,
                 db: Session = Depends(get_db)):
    query = db.query(models.Report)
    if kind:
        query = query.filter(models.Report.kind == kind)
    if category:
        query = query.filter(models.Report.category == category)
    if location:
        query = query.filter(models.Report.location == location)
    if q:
        query = query.filter(models.Report.title.ilike(f"%{q}%"))
    return query.order_by(models.Report.created_at.desc()).all()


@app.get("/reports/{report_id}/matches", response_model=list[schemas.MatchOut])
def report_matches(report_id: int, db: Session = Depends(get_db)):
    return db.query(models.Match).filter(
        (models.Match.lost_id == report_id) | (models.Match.found_id == report_id)
    ).order_by(models.Match.score.desc()).all()


@app.post("/matches/{match_id}/claim")
def claim(match_id: int, data: schemas.ClaimCreate, db: Session = Depends(get_db)):
    match = db.get(models.Match, match_id)
    if not match:
        raise HTTPException(404, "Match not found")
    db.add(models.Claim(match_id=match_id, claimant_answer=data.claimant_answer))
    match.status = "claim_pending"
    match.lost.status = match.found.status = "claim_pending"
    db.commit()
    return {"status": "claim_pending"}


# ---- Admin: one shared password from the ADMIN_PASSWORD env var ----
def require_admin(x_admin_password: str = Header(default="")):
    expected = os.getenv("ADMIN_PASSWORD", "")
    if not expected:
        raise HTTPException(503, "Admin is switched off. Set ADMIN_PASSWORD on the server to turn it on.")
    if not secrets.compare_digest(x_admin_password.encode(), expected.encode()):
        raise HTTPException(401, "Wrong admin password.")


@app.get("/admin/claims", dependencies=[Depends(require_admin)])
def admin_claims(db: Session = Depends(get_db)):
    """Admin sees the finder's private_detail next to the claimant's answer, plus both contacts."""
    out = []
    for c in db.query(models.Claim).filter_by(status="pending").all():
        m = db.get(models.Match, c.match_id)
        out.append({"claim_id": c.id, "match_id": m.id, "score": m.score,
                    "claimant_answer": c.claimant_answer,
                    "finder_private_detail": m.found.private_detail,
                    "lost_title": m.lost.title, "found_title": m.found.title,
                    "owner": {"name": m.lost.reporter_name, "email": m.lost.reporter_email},
                    "finder": {"name": m.found.reporter_name, "email": m.found.reporter_email}})
    return out


@app.post("/admin/claims/{claim_id}/{decision}", dependencies=[Depends(require_admin)])
def decide(claim_id: int, decision: str, db: Session = Depends(get_db)):
    if decision not in ("approve", "reject"):
        raise HTTPException(400, "decision must be approve or reject")
    c = db.get(models.Claim, claim_id)
    if not c:
        raise HTTPException(404, "Claim not found")
    m = db.get(models.Match, c.match_id)
    if decision == "approve":
        c.status, m.status = "approved", "confirmed"
        m.lost.status = m.found.status = "resolved"
    else:
        c.status, m.status = "rejected", "rejected"
        m.lost.status = m.found.status = "open"
    db.commit()
    return {"claim": c.status, "match": m.status}


@app.get("/stats")
def stats(db: Session = Depends(get_db)):
    r = db.query(models.Report)
    return {
        "total": r.count(),
        "lost": r.filter_by(kind="lost").count(),
        "found": r.filter_by(kind="found").count(),
        "potential_matches": db.query(models.Match).filter_by(status="potential").count(),
        "returned": r.filter_by(status="resolved", kind="lost").count(),
        "pending_claims": db.query(models.Claim).filter_by(status="pending").count(),
    }


# `site` is what servers run: the API under /api, plus the built frontend when it exists (one service).
# On Vercel the frontend is served separately and only the /api part is used.
site = FastAPI(title="Campus Lost & Found")
site.mount("/api", app)
DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if DIST.is_dir():
    site.mount("/", StaticFiles(directory=DIST, html=True), name="site")
