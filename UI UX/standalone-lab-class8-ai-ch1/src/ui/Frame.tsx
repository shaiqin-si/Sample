/** The Oathwell student portal around the lab: the slim icon menu on the left and the top bar.
 *  Standalone, the portal links only show a short message; when the lab moves into the portal they become real. */
import { Award, FileText, FlaskConical, LayoutDashboard, LogOut, PanelLeft, Smile, Star } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "../core/fx";
import { SFX } from "../core/sound";
import { useProgress } from "../core/store";
import { MISSIONS, TOTAL_STARS } from "../missions";
import { imgUrl } from "./bits";
import css from "./frame.module.css";

const NAV = [
  { label: "Dashboard", Icon: LayoutDashboard },
  { label: "Labs & Missions", Icon: FlaskConical, here: true },
  { label: "Syllabus", Icon: FileText },
  { label: "Achievements", Icon: Award },
  { label: "Meet BRIX", Icon: Smile },
];
const away = () => toast("This opens a page in the Oathwell portal. This lab runs on its own for now.");

export function Frame({ title, onDashboard, children }: { title: string; onDashboard: () => void; children: ReactNode }) {
  const p = useProgress();
  const [open, setOpen] = useState(false);
  const done = MISSIONS.filter((m) => p.done[m.id]).length;
  const stars = MISSIONS.reduce((s, m) => s + (p.stars[m.id] ?? 0), 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const item = (label: string, Icon: typeof Star, here = false) => (
    <button key={label} type="button" data-tip={label} aria-label={label} {...(here ? { "aria-current": "page" as const } : {})}
      onClick={() => { SFX.click(); setOpen(false); if (!here) away(); }}>
      <Icon size={20} /><span className={css.label}>{label}</span>
    </button>
  );

  return (
    <div className={`${css.frame} ${open ? css.open : ""}`}>
      <div className={css.sideSlot}>
        <aside className={css.side} aria-label="Main menu" data-keep-pick="">
          <div className={css.brand}>
            <img src={imgUrl("brand-logo")} alt="Oathwell Academy" />
            <span className={css.word}><b>Oathwell</b><small>Academy</small></span>
            <button className={css.railBtn} type="button" title="Open menu (Ctrl + B)" aria-label={open ? "Close menu" : "Open menu"} onClick={() => { SFX.click(); setOpen((o) => !o); }}>
              <PanelLeft size={20} />
            </button>
          </div>
          <div className={css.portalName}>Student portal</div>
          <nav className={css.nav}>{NAV.map((n) => item(n.label, n.Icon, n.here))}</nav>
          <div className={`${css.nav} ${css.foot}`}>
            {item("Log out", LogOut)}
            <div className={css.me}><i>TS</i><div><b>Test student</b><small>Class 8</small></div></div>
          </div>
        </aside>
      </div>
      <div className={css.main}>
        <header className={css.top} data-keep-pick="">
          <div className={css.title}><span>Class 8 · Student</span><h1>{title}</h1></div>
          <div className={css.labBar}>
            <span>{done} of {MISSIONS.length} missions</span>
            <i><i style={{ width: `${(done / MISSIONS.length) * 100}%` }} /></i>
            <button className="btn btn-sm" type="button" onClick={() => { SFX.click(); onDashboard(); }}><LayoutDashboard size={15} /> Student Dashboard</button>
          </div>
          <span className={css.chip} title="Stars earned"><Star size={16} /> <b key={stars} className="pop-in">{stars}</b> / {TOTAL_STARS} stars</span>
        </header>
        <main className={css.content}>{children}</main>
      </div>
      {open && <div className={css.scrim} onClick={() => setOpen(false)} />}
    </div>
  );
}
