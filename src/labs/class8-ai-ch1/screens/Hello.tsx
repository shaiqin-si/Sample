/** First screen (same look as the Class 6 labs): BRIX says hi. One click (on BRIX or the button) opens the Lifecycle Ring map. No name is asked. */
import { ArrowRight, ListChecks, Star, Target } from "lucide-react";
import { useEffect, useState } from "react";
import type { Go } from "../App";
import { Orb } from "../../../brix/Orb";
import type { OrbState } from "../../../brix/expressions";
import { SFX } from "../core/sound";
import { updateProgress, useProgress } from "../core/store";
import { MISSIONS, TOTAL_STARS, TOTAL_STEPS } from "../missions";
import { Img, Rich } from "../ui/bits";
import css from "./hello.module.css";

export function Hello({ go }: { go: Go }) {
  const p = useProgress();
  const back = p.greeted;
  const doneCount = MISSIONS.filter((m) => p.done[m.id]).length;
  const line = back
    ? `Welcome back, explorer! You have finished <b>${doneCount} of ${MISSIONS.length}</b> missions. Click me to open your lifecycle map.`
    : "Hello! I am <b>BRIX</b>. Zoya and Aarav from the AI Club want to build a real AI project. Will you help them through the whole <b>AI project lifecycle</b>? Click me to begin!";
  const [face, setFace] = useState<OrbState>("hello");
  const [size, setSize] = useState(() => orbSize());
  useEffect(() => { const t = window.setTimeout(() => setFace("happy"), 2600); return () => window.clearTimeout(t); }, []);
  useEffect(() => { const r = () => setSize(orbSize()); window.addEventListener("resize", r); return () => window.removeEventListener("resize", r); }, []);

  const start = () => {
    SFX.click();
    updateProgress((x) => ({ ...x, greeted: true }));
    go({ kind: "map" });
  };

  return (
    <div className={css.wrap}>
      <Img name="scene-hello" className={css.bg} />
      <div className={css.shade} />
      <div className={css.grid} />
      <div className={css.in}>
        <section>
          <span className={css.kicker}>Class 8 · Computational Thinking and AI · Chapter 1</span>
          <h1 className={css.h1}>AI Lifecycle Lab</h1>
          <p className={css.ch}>AI Project Lifecycle</p>
          <p className={css.lead}>Play 11 missions with the AI Club. Take a real AI project through every stage: define the problem, collect and clean data, train, test, refine, deploy and keep it working.</p>
          <div className={css.stats}>
            <span><Target size={18} /> {MISSIONS.length} missions</span>
            <span><ListChecks size={18} /> {TOTAL_STEPS} steps</span>
            <span><Star size={18} /> {TOTAL_STARS} stars</span>
          </div>
          <button className={css.cta} type="button" onClick={start}>
            {back ? "Continue" : "Let's start"} <ArrowRight size={22} />
          </button>
        </section>
        <section className={css.brix}>
          <div className={css.bubble} role="status"><p><Rich html={line} /></p></div>
          <button className={css.orbBtn} type="button" onClick={start} aria-label="Click BRIX to start">
            <span className={css.halo} />
            <Orb size={size} state={face} tone="dark" decorative />
          </button>
          <span className={css.hint}>Click BRIX</span>
        </section>
      </div>
    </div>
  );
}

const orbSize = () => Math.round(Math.max(200, Math.min(320, window.innerWidth * 0.2, window.innerHeight * 0.4)));
