import { useEffect, useRef, useState } from "react";
import { api } from "../api.js";

export default function ClaimModal({ match, onClose, onDone }) {
  const ref = useRef(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Native modal dialog: focus trap, Escape and the backdrop come from the browser.
  useEffect(() => { ref.current.showModal(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await api.claim(match.id, answer); onDone(); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <dialog ref={ref} aria-labelledby="claim-title" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <form onSubmit={submit} style={{ display: "grid", gap: "1rem" }}>
        <h2 id="claim-title">Prove it's yours</h2>
        <p className="muted">
          Describe something about “{match.found.title}” that isn't on the board: a name inside, a sticker,
          a scratch, the lock screen. The admin checks it against what the finder noted.
        </p>
        <label>
          Your answer
          <textarea required rows={4} value={answer} onChange={(e) => setAnswer(e.target.value)} autoFocus />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row-end">
          <button type="button" className="btn ghost" onClick={() => ref.current.close()}>Cancel</button>
          <button className="btn strap" disabled={busy || !answer.trim()}>{busy ? "Sending…" : "Send claim"}</button>
        </div>
      </form>
    </dialog>
  );
}
