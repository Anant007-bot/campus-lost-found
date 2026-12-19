import { useState } from "react";
import { api, myReports, CATEGORIES, LOCATIONS } from "../api.js";

const blank = { title: "", category: "", color: "", brand: "", location: "", event_time: "", description: "", private_detail: "", reporter_name: "", reporter_email: "" };

export default function Report({ onSaved }) {
  const [kind, setKind] = useState("lost");
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const lost = kind === "lost";

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    const body = { ...f, kind };
    ["color", "brand", "description", "private_detail"].forEach((k) => { if (!body[k].trim()) body[k] = null; });
    try {
      const saved = await api.createReport(body);
      myReports.add(saved);
      onSaved(saved.id);
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="page narrow">
      <h1>{lost ? "Report a lost item" : "Report a found item"}</h1>
      <div className="kind-pick" role="group" aria-label="Report type">
        <button type="button" className={"lost" + (lost ? " on" : "")} aria-pressed={lost} onClick={() => setKind("lost")}>
          <b>I lost something</b>Tell finders what to look for
        </button>
        <button type="button" className={"found" + (!lost ? " on" : "")} aria-pressed={!lost} onClick={() => setKind("found")}>
          <b>I found something</b>Help it get back to its owner
        </button>
      </div>

      <form className="form" onSubmit={submit}>
        <label>Item name
          <input required maxLength={120} placeholder="Black JBL headphones" value={f.title} onChange={set("title")} />
        </label>
        <div className="grid2">
          <label>Category
            <select required value={f.category} onChange={set("category")}>
              <option value="">Choose one</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>{lost ? "Where you lost it" : "Where you found it"}
            <select required value={f.location} onChange={set("location")}>
              <option value="">Choose a place</option>
              {LOCATIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label><span>Colour <span className="opt">(optional)</span></span>
            <input maxLength={40} placeholder="Black" value={f.color} onChange={set("color")} />
          </label>
          <label><span>Brand <span className="opt">(optional)</span></span>
            <input maxLength={60} placeholder={lost ? "JBL" : "Leave blank if you can't tell"} value={f.brand} onChange={set("brand")} />
          </label>
        </div>
        <label>{lost ? "When you lost it" : "When you found it"}
          <input required type="datetime-local" value={f.event_time} onChange={set("event_time")} />
          <span className="hint">Your best guess is fine. Matching allows a few hours either way.</span>
        </label>
        <label><span>Public description <span className="opt">(optional)</span></span>
          <textarea rows={3} placeholder="Size, case, condition. Anyone can read this." value={f.description} onChange={set("description")} />
        </label>
        <label className="private">
          {lost ? "Something only the owner would know" : "A detail to check the owner against"}
          <span className="hint">Never shown on the board. {lost
            ? "For example the lock screen, a name inside, or a scratch."
            : "Keep one detail out of the description, such as the name on the ID or a sticker on the back."}</span>
          <textarea rows={2} value={f.private_detail} onChange={set("private_detail")} />
        </label>
        <div className="grid2">
          <label>Your name
            <input required maxLength={80} autoComplete="name" value={f.reporter_name} onChange={set("reporter_name")} />
          </label>
          <label>Your email
            <input required type="email" maxLength={120} autoComplete="email" autoCapitalize="none" value={f.reporter_email} onChange={set("reporter_email")} />
            <span className="hint">Only the admin sees this, to arrange the handover.</span>
          </label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className={"btn " + kind} disabled={busy}>{busy ? "Posting…" : lost ? "Post lost report" : "Post found report"}</button>
        </div>
      </form>
    </div>
  );
}
