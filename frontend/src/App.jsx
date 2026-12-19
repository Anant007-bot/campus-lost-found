import { useEffect, useState } from "react";
import Browse from "./pages/Browse.jsx";
import Report from "./pages/Report.jsx";
import Matches from "./pages/Matches.jsx";
import Admin from "./pages/Admin.jsx";

const PAGES = [
  { id: "browse", label: "Board" },
  { id: "matches", label: "My matches" },
  { id: "admin", label: "Admin" },
  { id: "report", label: "Report an item", cta: true },
];
const TITLES = { browse: "Board", report: "Report an item", matches: "My matches", admin: "Admin" };

const read = () => (PAGES.some((p) => p.id === location.hash.slice(1)) ? location.hash.slice(1) : "browse");

export default function App() {
  const [page, setPage] = useState(read);
  const [focusId, setFocusId] = useState(null);

  useEffect(() => {
    const onHash = () => { setPage(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => { document.title = TITLES[page] + " · Campus Lost & Found"; }, [page]);

  const saved = (id) => { setFocusId(id); location.hash = "matches"; };

  return (
    <>
      <header className="strap">
        <div className="strap-row">
          <a className="brand" href="#browse">
            <svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true">
              <rect x="0.75" y="0.75" width="24.5" height="18.5" rx="3" fill="#F6F7F2" stroke="#F6F7F2" strokeWidth="1.5" />
              <rect x="0.75" y="0.75" width="24.5" height="6" rx="3" fill="#C93A20" />
              <rect x="0.75" y="4" width="24.5" height="2.75" fill="#C93A20" />
              <rect x="4" y="10" width="11" height="2" rx="1" fill="#2335A8" />
              <rect x="4" y="14" width="7" height="2" rx="1" fill="#9aa0aa" />
            </svg>
            Campus Lost &amp; Found
          </a>
          <nav aria-label="Main">
            {PAGES.map((p) => (
              <a key={p.id} href={"#" + p.id} className={p.cta ? "cta" : undefined} aria-current={page === p.id ? "page" : undefined}>
                {p.cta ? <>Report<span className="wide"> an item</span></> : p.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="weave" aria-hidden="true">{"Campus Lost & Found   ".repeat(24)}</div>
      </header>
      <main>
        {page === "browse" && <Browse />}
        {page === "report" && <Report onSaved={saved} />}
        {page === "matches" && <Matches focusId={focusId} />}
        {page === "admin" && <Admin />}
      </main>
    </>
  );
}
