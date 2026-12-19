import { STATUS_LABEL } from "../api.js";

export function formatTime(iso) {
  return new Date(iso).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export function Stamp({ status, label, fresh }) {
  return <span className={"stamp " + status + (fresh ? " fresh" : "")}>{label || STATUS_LABEL[status] || status}</span>;
}

// A report drawn as a college ID card: colour band says lost or found, fixed fields below.
export default function ReportCard({ r }) {
  return (
    <article className={"idcard " + r.kind} aria-label={`${r.kind === "lost" ? "Lost" : "Found"}: ${r.title}`}>
      <div className="band">
        <span>{r.kind === "lost" ? "Lost" : "Found"}</span>
        <span className="no">No. {String(r.id).padStart(4, "0")}</span>
      </div>
      <div className="idbody">
        <div className="idtop">
          <h3>{r.title}</h3>
          <Stamp status={r.status} />
        </div>
        <dl className="fields">
          <div><dt>Place</dt><dd>{r.location}</dd></div>
          <div><dt>{r.kind === "lost" ? "Lost on" : "Found on"}</dt><dd>{formatTime(r.event_time)}</dd></div>
          <div><dt>Type</dt><dd>{r.category}</dd></div>
          {r.color && <div><dt>Colour</dt><dd>{r.color}</dd></div>}
          {r.brand && <div><dt>Brand</dt><dd>{r.brand}</dd></div>}
        </dl>
        {r.description && <p className="desc">{r.description}</p>}
      </div>
    </article>
  );
}
