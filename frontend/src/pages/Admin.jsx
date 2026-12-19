import { useEffect, useState } from "react";
import { api } from "../api.js";

const KEY = "lf_admin";

export default function Admin() {
  const [pw, setPw] = useState(() => sessionStorage.getItem(KEY) || "");
  const [draft, setDraft] = useState("");
  const [claims, setClaims] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const fail = (e) => {
    if (e.status === 401) { sessionStorage.removeItem(KEY); setPw(""); setClaims(null); }
    setError(e.message);
  };
  const load = (p = pw) => {
    if (!p) return;
    api.adminClaims(p).then((c) => { setClaims(c); setError(""); }).catch(fail);
    api.stats().then(setStats).catch(() => {});
  };
  useEffect(() => { load(); }, [pw]);

  const unlock = (e) => {
    e.preventDefault();
    sessionStorage.setItem(KEY, draft);
    setError(""); setPw(draft); setDraft("");
  };
  const decide = async (id, d) => {
    setBusyId(id);
    try { await api.decide(id, d, pw); load(); } catch (e) { fail(e); } finally { setBusyId(null); }
  };

  if (!pw) {
    return (
      <div className="page narrow">
        <h1>Admin</h1>
        <p className="lede">Review ownership claims and approve handovers.</p>
        <form className="gate" onSubmit={unlock}>
          <label>Admin password
            <input type="password" required autoComplete="current-password" value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div><button className="btn strap">Unlock</button></div>
        </form>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Claims to review</h1>
      {stats && (
        <p className="tally-row">
          <span><b>{stats.total}</b> {stats.total === 1 ? "report" : "reports"}</span>
          <span><b>{stats.potential_matches}</b> {stats.potential_matches === 1 ? "possible match" : "possible matches"}</span>
          <span><b>{stats.pending_claims}</b> {stats.pending_claims === 1 ? "claim" : "claims"} waiting</span>
          <span><b>{stats.returned}</b> returned</span>
        </p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {claims && claims.length === 0 && <p className="empty">No claims waiting. When an owner says “This is mine” on a match, it lands here.</p>}
      {claims?.map((c) => (
        <section key={c.claim_id} className="claim" aria-label={`Claim for ${c.found_title}`}>
          <div className="band"><span>Claim for “{c.found_title}”</span><span className="no">{Math.round(c.score)}% match</span></div>
          <div className="claim-grid">
            <div>
              <h3>Owner says</h3>
              <p className="answer">{c.claimant_answer}</p>
            </div>
            <div>
              <h3>Finder noted</h3>
              <p className="answer">{c.finder_private_detail || "The finder left no private detail. Check in person."}</p>
            </div>
            <div>
              <h3>Owner</h3>
              <p>{c.owner.name}, <a href={"mailto:" + c.owner.email}>{c.owner.email}</a></p>
              <p className="muted">Lost: {c.lost_title}</p>
            </div>
            <div>
              <h3>Finder</h3>
              <p>{c.finder.name}, <a href={"mailto:" + c.finder.email}>{c.finder.email}</a></p>
            </div>
          </div>
          <div className="row-end">
            <button className="btn ghost" disabled={busyId === c.claim_id} onClick={() => decide(c.claim_id, "reject")}>Reject claim</button>
            <button className="btn found" disabled={busyId === c.claim_id} onClick={() => decide(c.claim_id, "approve")}>Approve handover</button>
          </div>
        </section>
      ))}
      <p className="muted" style={{ marginTop: "2rem" }}>
        <button className="btn ghost" onClick={() => { sessionStorage.removeItem(KEY); setPw(""); setClaims(null); }}>Lock admin</button>
      </p>
    </div>
  );
}
