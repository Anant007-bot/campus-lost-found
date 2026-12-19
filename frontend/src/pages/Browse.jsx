import { useEffect, useState } from "react";
import { api, CATEGORIES, LOCATIONS } from "../api.js";
import ReportCard from "../components/ReportCard.jsx";

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function Browse() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [f, setF] = useState({ q: "", category: "", location: "", kind: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.stats().then(setStats).catch(() => {}); }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api.listReports({ q: f.q, category: f.category, location: f.location })
        .then((d) => { setReports(d); setError(""); })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [f.q, f.category, f.location]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const filtered = f.q || f.category || f.location;
  const cols = [
    { key: "lost", title: "Lost", items: reports.filter((r) => r.kind === "lost"),
      empty: filtered ? "No lost reports match these filters." : "Nothing reported lost yet." },
    { key: "found", title: "Found", items: reports.filter((r) => r.kind === "found"),
      empty: filtered ? "No found reports match these filters." : "Nothing handed in yet." },
  ].filter((c) => !f.kind || f.kind === c.key);
  const firstLoad = loading && !reports.length && !error;

  return (
    <div className="page">
      <section className="intro">
        <h1>Lost something? Found something?</h1>
        <p className="lede">Post it once. Every new report is checked against the other side, and a likely match shows up under My matches.</p>
        {stats && stats.total > 0 && (
          <p className="tally">
            So far: <b>{stats.lost}</b> lost, <b>{stats.found}</b> found, <b>{plural(stats.potential_matches, "possible match", "possible matches")}</b>, <b>{stats.returned}</b> returned.
          </p>
        )}
      </section>

      <div className="filters" role="search">
        <input type="search" enterKeyHint="search" placeholder="Search items: headphones, ID card, keys" aria-label="Search items" value={f.q} onChange={set("q")} />
        <select aria-label="Category" value={f.category} onChange={set("category")}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Place" value={f.location} onChange={set("location")}>
          <option value="">All places</option>
          {LOCATIONS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <div className="seg" role="group" aria-label="Show">
          {[["", "Both"], ["lost", "Lost"], ["found", "Found"]].map(([v, l]) => (
            <button key={v} type="button" className={f.kind === v ? "on" : ""} aria-pressed={f.kind === v} onClick={() => setF({ ...f, kind: v })}>{l}</button>
          ))}
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      <div className={"board" + (cols.length === 1 ? " single" : "")} aria-busy={loading}>
        {cols.map((c) => (
          <section key={c.key} aria-labelledby={"col-" + c.key}>
            <div className="col-head">
              <span className={"key " + c.key} aria-hidden="true" />
              <h2 id={"col-" + c.key}>{c.title}</h2>
              {!firstLoad && <span className="count">{c.items.length}</span>}
            </div>
            <div className="stack">
              {firstLoad && <><div className="ghostcard" /><div className="ghostcard" /></>}
              {!firstLoad && c.items.length === 0 && (
                <p className="empty">{c.empty} <a href="#report">Report an item</a></p>
              )}
              {c.items.map((r) => <ReportCard key={r.id} r={r} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
