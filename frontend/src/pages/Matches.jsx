import { useEffect, useState } from "react";
import { api, myReports } from "../api.js";
import ReportCard, { Stamp } from "../components/ReportCard.jsx";
import ClaimModal from "../components/ClaimModal.jsx";

const MATCH_STAMP = {
  potential: ["potential", "Possible match"],
  claim_pending: ["claim_pending", "Claim under review"],
  confirmed: ["confirmed", "Returned"],
  rejected: ["rejected", "Claim rejected"],
};

const words = (s) => new Set((s || "").toLowerCase().match(/[a-z0-9]+/g) || []);
const known = (s) => s && s.trim() && s.trim().toLowerCase() !== "unknown";

function gap(a, b) {
  const mins = Math.round(Math.abs(new Date(b) - new Date(a)) / 60000);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return h >= 48 ? `${Math.round(h / 24)} days` : m ? `${h} h ${m} min` : `${h} h`;
}

// What the two reports have in common, read from their public fields (the score itself comes from the server).
function reasons(lost, found) {
  const out = [{ ok: true, text: `Both ${lost.category}` }];
  out.push(lost.location === found.location
    ? { ok: true, text: `Both at ${lost.location}` }
    : { ok: false, text: `${lost.location} and ${found.location}` });
  const hrs = (new Date(found.event_time) - new Date(lost.event_time)) / 3600000;
  out.push({ ok: hrs >= -2 && Math.abs(hrs) <= 3, text: `${gap(lost.event_time, found.event_time)} apart` });
  if (known(lost.color) && known(found.color)) {
    const shared = [...words(lost.color)].filter((w) => words(found.color).has(w));
    out.push(shared.length ? { ok: true, text: `Both ${shared.join(", ")}` } : { ok: false, text: `${lost.color} and ${found.color}` });
  }
  if (known(lost.brand) && known(found.brand)) {
    const same = lost.brand.trim().toLowerCase() === found.brand.trim().toLowerCase();
    out.push({ ok: same, text: same ? `Both ${lost.brand}` : `${lost.brand} and ${found.brand}` });
  }
  return out;
}

const Tick = () => <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;
const Dash = () => <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7h8" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;

export default function Matches({ focusId }) {
  const mine = myReports.all();
  const [id, setId] = useState(String(focusId || mine[0]?.id || ""));
  const [manual, setManual] = useState("");
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState("");
  const [claiming, setClaiming] = useState(null);
  const [justClaimed, setJustClaimed] = useState(null);

  const load = (rid) => {
    if (!rid) return;
    setMatches(null); setError("");
    api.matches(rid).then(setMatches).catch((e) => setError(e.message));
  };
  useEffect(() => { load(id); }, [id]);

  return (
    <div className="page">
      <h1>My matches</h1>
      {focusId && <p className="notice good">Report No. {String(focusId).padStart(4, "0")} is on the board. It has been checked against every open report on the other side; new ones are checked as they come in.</p>}

      <div className="lookup">
        {mine.length > 0 && (
          <label>Your report
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {mine.map((r) => <option key={r.id} value={r.id}>No. {String(r.id).padStart(4, "0")}: {r.kind === "lost" ? "Lost" : "Found"} {r.title}</option>)}
            </select>
          </label>
        )}
        <form onSubmit={(e) => { e.preventDefault(); setId(manual.replace(/\D/g, "")); }}>
          <label>{mine.length ? "Or look up a report number" : "Look up a report number"}
            <input inputMode="numeric" pattern="[0-9]*" enterKeyHint="search" value={manual} onChange={(e) => setManual(e.target.value)} />
          </label>
          <button className="btn ghost" disabled={!manual.trim()}>Look up</button>
        </form>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {!id && <p className="empty">You haven't posted a report from this browser yet. <a href="#report">Report an item</a>, or look one up by its number.</p>}
      {id && !matches && !error && <div className="ghostcard" aria-label="Loading matches" />}
      {matches && matches.length === 0 && (
        <p className="empty">No likely match for report No. {id.padStart(4, "0")} yet. Every new report is checked against it, so look again later.</p>
      )}

      {matches?.map((m) => {
        const ownsLost = String(m.lost.id) === String(id);
        const [cls, label] = MATCH_STAMP[m.status] || [m.status, m.status];
        return (
          <section key={m.id} className="pair" aria-label={`${m.lost.title} and ${m.found.title}, ${Math.round(m.score)} percent match`}>
            <ReportCard r={m.lost} />
            <div className="clip">
              <p className="score">{Math.round(m.score)}%<small>match score</small></p>
              <ul className="why">
                {reasons(m.lost, m.found).map((r) => (
                  <li key={r.text} className={r.ok ? "yes" : "no"}>{r.ok ? <Tick /> : <Dash />}<span style={{ color: "var(--ink)" }}>{r.text}</span></li>
                ))}
              </ul>
              {m.status === "potential" && ownsLost && (
                <button className="btn strap" onClick={() => setClaiming(m)}>This is mine</button>
              )}
              {m.status === "potential" && !ownsLost && <p className="muted" style={{ fontSize: "0.9rem" }}>Waiting for the owner to claim it.</p>}
              {m.status !== "potential" && <Stamp status={cls} label={label} fresh={justClaimed === m.id} />}
            </div>
            <ReportCard r={m.found} />
          </section>
        );
      })}

      {claiming && (
        <ClaimModal match={claiming} onClose={() => setClaiming(null)}
          onDone={() => { setJustClaimed(claiming.id); setClaiming(null); load(id); }} />
      )}
    </div>
  );
}
