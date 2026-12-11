/** Mission 1: What AI Does. Same three steps as the sample:
 *  1. Nani's Tiffin AI: 4 stations (analyse data, find patterns, learn from experience, predict and decide). The "AI brain" is a
 *     real tiny learning program (src/learn/average.ts): its Thursday guess really moves 22 → 25 → 28 as weeks 4 and 5 are fed in,
 *     and the next-week chart in station 4 is its own prediction.
 *  2. AI All Around: 9 clue cards; click the photo in the town that does that job. 4 things only follow fixed rules (not AI).
 *  3. What Makes It Smart: feed each app the data pack that teaches it. Bad packs make the app answer wrongly. */
import { AudioLines, BrainCircuit, Check, Clapperboard, Clock, Cpu, Hash, Languages, NotebookPen, Sparkles, Utensils } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { flash, shake, shuffle } from "../../core/fx";
import { SFX } from "../../core/sound";
import { useLater } from "../../core/useLater";
import { DAYS, WEEKS, guessNext } from "../../learn/average";
import { Drag } from "../../ui/Drag";
import { How, Img, Rich } from "../../ui/bits";
import { zoneKeys } from "../../ui/zone";
import type { Step, StepCtx } from "../types";
import css from "./m1.module.css";

const wrong = (ctx: StepCtx, el: Element | null | undefined, html: string) => { shake(el); flash(el, "bad"); ctx.mistake(); ctx.say(html, "think"); };

/* ---------- Step 1: Nani's Tiffin AI ---------- */
const ST4 = ["Analyse data", "Find patterns", "Learn from experience", "Predict and decide"];
const HUMAN = [
  "Nani reads her order book page by page to understand her orders. It takes her about <b>1 hour</b>.",
  "Nani has noticed that some days are always busy. Humans spot <b>patterns</b> too.",
  "Nani gets better at guessing with <b>practice</b>. Every week teaches her something new.",
  "Nani guesses tomorrow's orders from past days, then decides how much to cook.",
];
const AIWAY = [
  "Reads all <b>18 days</b> of orders in about <b>1 second</b>.",
  "Draws the data as bars and spots what <b>repeats</b>.",
  "Updates its guess every time <b>new data</b> comes in.",
  "Predicts next week, so Nani can <b>decide</b> how much to cook.",
];
const PAST = WEEKS.slice(0, 3);
const MAXV = 32;

function Tiffin({ ctx }: { ctx: StepCtx }) {
  const [st, setSt] = useState(0);
  const [read, setRead] = useState(-1); // -1 waiting, 1..18 reading, 19 done
  const [hits, setHits] = useState<string[]>([]);
  const [fed, setFed] = useState<number[]>([]); // week numbers 4 / 5 fed in
  const [tags, setTags] = useState<Record<string, number>>({});
  const { later, wait } = useLater();
  useEffect(() => {
    ctx.setTask("Station 1: drag Nani's order book into the AI brain.");
    ctx.say("Meet Nani! She runs a tiffin service from home. Let us see how an AI could help her. Station 1: <b>analyse data</b>. Drag her order book into the AI brain.", "hello");
  }, []);

  /* station 1 */
  const dropBook = (z: HTMLElement) => {
    if (z.dataset.k !== "core") return false;
    SFX.click(); setRead(1);
    (async () => {
      for (let d = 1; d <= 18; d++) { setRead(d); await wait(55); }
      setRead(19); SFX.click();
      ctx.say("The AI read all <b>18 days</b> of data in about 1 second. Nani needs an hour. AI can <b>analyse huge amounts of data</b> quickly. Now it draws the data as bars...", "wow");
      await wait(1900);
      setSt(1);
      ctx.setTask("Station 2: click the 3 tallest bars. What do they have in common?");
      ctx.setHint("Look for the 3 tallest bars, one in each week. Which day are they?");
      ctx.say("Station 2: <b>recognise patterns</b>. Look at the bars. Click the <b>3 tallest</b> bars and see which day they are.", "think");
    })();
    return true;
  };

  /* station 2 */
  const bar = (w: number, d: number, el: HTMLElement) => {
    const id = `${w}-${d}`;
    if (hits.includes(id) || hits.length >= 3) return;
    const v = PAST[w]![d]!, top = Math.max(...PAST[w]!);
    if (v !== top) { wrong(ctx, el, `That bar shows only <b>${v}</b> tiffins (a ${DAYS[d]}). Look for the <b>3 tallest</b> bars, one in each week.`); return; }
    SFX.click(); flash(el, "good");
    const h = [...hits, id];
    setHits(h);
    if (h.length < 3) { ctx.say(`Yes, <b>${v}</b> tiffins! Find the other tall ones. (${h.length} of 3)`, "happy"); return; }
    ctx.say("All 3 tallest bars are <b>Mondays</b>! The same thing repeats every week. That is a <b>pattern</b>. AI finds patterns, trends and repeated behaviour in data.", "wow");
    later(() => {
      setSt(2);
      ctx.setTask("Station 3: drag Week 4 and Week 5 into the AI. Watch its guess.");
      ctx.setHint("Drag both new weeks of orders into the AI brain, one after the other.");
      ctx.say(`Station 3: <b>learn from experience</b>. Things changed: Paneer Thursday is popular! The AI still guesses <b>${guessNext(PAST)[3]}</b> for Thursday. Feed it the new weeks.`, "think");
    }, 2600);
  };

  /* station 3: the real learner sees weeks 1-3 plus whatever was fed, in week order */
  const known = (f: number[]) => [...PAST, ...[...f].sort().map((k) => WEEKS[k - 1]!)];
  const thu = (f: number[]) => guessNext(known(f))[3]!;
  const REAL_THU = 28;
  const dropWeek = (k: number) => (z: HTMLElement) => {
    if (z.dataset.k !== "core") return false;
    SFX.click(); flash(z, "good");
    const f = [...fed, k];
    setFed(f);
    const g = thu(f);
    if (f.length === 1) ctx.say(`The AI learned from Week ${k}. Its guess moved from ${thu([])} to <b>${g}</b>. Closer! Feed it the next week.`, "happy");
    else {
      ctx.say(`Now the guess is <b>${g}</b>: spot on! The AI <b>learns from experience</b>. The more new data it gets, the better it becomes, just like practice.`, "wow");
      later(() => {
        setSt(3);
        ctx.setTask("Station 4: drag each tag onto the day the AI predicts.");
        ctx.setHint("<b>Cook the MOST</b> goes on the tallest predicted bar, <b>Cook the LEAST</b> on the shortest.");
        ctx.say("Station 4: <b>predict and decide</b>. The AI predicts next week's orders. Help Nani decide: drag <b>Cook the MOST</b> and <b>Cook the LEAST</b> onto the right days.", "happy");
      }, 2600);
    }
    return true;
  };

  /* station 4 */
  const pred = useMemo(() => guessNext(WEEKS), []);
  const most = pred.indexOf(Math.max(...pred)), least = pred.indexOf(Math.min(...pred));
  const dropTag = (t: "most" | "least") => (z: HTMLElement) => {
    const d = z.dataset.d === undefined ? NaN : Number(z.dataset.d);
    if (Number.isNaN(d)) return false;
    const want = t === "most" ? most : least;
    if (d !== want) { wrong(ctx, z, `The AI predicts <b>${pred[d]}</b> tiffins on ${DAYS[d]}. ${t === "most" ? "Find the <b>tallest</b> predicted bar." : "Find the <b>shortest</b> predicted bar."}`); return false; }
    SFX.click(); flash(z, "good");
    const n = { ...tags, [t]: d };
    setTags(n);
    if (Object.keys(n).length < 2) ctx.say("Good decision! Now place the other tag.", "happy");
    else { setSt(4); ctx.done(`Nani will cook <b>${pred[most]}</b> on ${DAYS[most] === "Mon" ? "Monday" : DAYS[most]} and only <b>${pred[least]}</b> on ${DAYS[least] === "Sat" ? "Saturday" : DAYS[least]}: less food wasted! AI used past data to <b>predict</b>, and the prediction helped <b>decide</b>.`); }
    return true;
  };

  const g = thu(fed), off = Math.abs(REAL_THU - g), off0 = Math.abs(REAL_THU - thu([]));
  const lastTwo = known(fed).slice(-2);
  const looked = known(fed).length;

  return (
    <div className={css.tf}>
      <div className={css.sts}>
        {ST4.map((s, i) => (
          <div key={s} className={`${css.st} ${i === st ? css.on : ""} ${i < st ? css.dn : ""}`}>
            <b>{i < st ? <Check size={15} strokeWidth={3} /> : i + 1}</b><span>{s}</span>
          </div>
        ))}
      </div>
      <div className={css.human}>
        <div className={css.hh}><span className={css.face}><Img name="p-nani" alt="Nani" /></span><div><small>Human way</small><h3>Nani</h3></div></div>
        <p className={css.hp}><Rich html={HUMAN[Math.min(st, 3)]!} /></p>
        {st === 0 && read > 0 && <p className={`${css.clock} fade-up`}><Clock size={18} /> Nani: about 1 hour</p>}
        {st === 2 && <div className={`${css.news} fade-up`}>
          <span className={css.newsPic}><Img name="m1-paneer" alt="Nani's paneer tiffin" /></span>
          <p><Rich html="<b>New!</b> In Week 4 Nani started <b>Paneer Thursday</b>. Thursday orders jumped to <b>28</b>." /></p>
        </div>}
        {st !== 2 && <div className={css.aiway}><small>AI way</small><p><Rich html={AIWAY[Math.min(st, 3)]!} /></p></div>}
      </div>

      <div className={css.ai}>
        <div className={css.aiH}><span className={css.bi}><BrainCircuit size={24} /></span><div><h3>Tiffin AI</h3><small>A real tiny learning program</small></div></div>

        {st === 0 && (
          <div className={css.s1}>
            {read < 0
              ? <Drag className={css.book} onDrop={dropBook} label="Nani's order book: 18 days of orders">
                  <span className={css.bookPic}><Img name="prop-orderbook" alt="" fit="contain" /></span>
                  <span><b>Order book</b><small>18 days of orders</small></span>
                </Drag>
              : <span className={css.bookGone} />}
            <div className={`${css.core} ${read > 0 ? css.busy : ""}`} data-dz="" data-k="core" {...(read > 0 ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label="AI brain">
              <Cpu size={60} strokeWidth={1.5} />
              <b>AI brain</b>
              <span>{read < 0 ? "Drop the order book here" : read <= 18 ? `Reading day ${read} of 18...` : <b className={css.okT}>Done in 1 second!</b>}</span>
            </div>
            <How html="Drag the order book into the AI brain, or click it, then click the brain." />
          </div>
        )}

        {st === 1 && (
          <div className={css.s2}>
            <div className={css.chart}>
              {PAST.map((w, wi) => (
                <div key={wi} className={css.wk}>
                  <div className={css.bars}>
                    {w.map((v, d) => (
                      <button key={d} type="button" className={`${css.bar} ${hits.includes(`${wi}-${d}`) ? css.hit : ""}`} style={{ height: `${(v / MAXV) * 100}%` }}
                        onClick={(e) => bar(wi, d, e.currentTarget)} aria-label={`Week ${wi + 1}, ${DAYS[d]}: ${v} tiffins`}><span>{v}</span></button>
                    ))}
                  </div>
                  <div className={css.dl}>{DAYS.map((d) => <span key={d}>{d[0]}</span>)}</div>
                  <div className={css.wl}>Week {wi + 1}</div>
                </div>
              ))}
            </div>
            <p className={css.cap}>{hits.length === 3 ? <Rich html="<b>Pattern found:</b> every <b>Monday</b> is the busiest day, and every Saturday is the quietest." /> : "Tiffins ordered each day (3 weeks)"}</p>
            <How html="Click a bar to pick it." />
          </div>
        )}

        {st === 2 && (
          <div className={css.s3}>
            <div className={css.weeks}>
              {[4, 5].map((k) => fed.includes(k) ? <span key={k} className={css.wGone}><Check size={18} /> Week {k} learned</span> : (
                <Drag key={k} className={css.wcard} onDrop={dropWeek(k)} label={`Week ${k} orders`}>
                  <NotebookPen size={26} /><span><b>Week {k} orders</b><small>Thursday: {WEEKS[k - 1]![3]}</small></span>
                </Drag>
              ))}
            </div>
            <div className={`${css.core} ${css.sm}`} data-dz="" data-k="core" {...zoneKeys} aria-label="AI brain"><Cpu size={42} strokeWidth={1.5} /><b>AI brain</b><span>Feed new weeks here</span></div>
            <div className={css.guess}>
              <small>AI's guess for next Thursday</small>
              <div className={css.gnum}>{g}</div>
              <div className={css.err}><i style={{ width: `${off0 ? (off / off0) * 100 : 0}%` }} /></div>
              <span className={off ? css.offT : css.okT}>{off ? `Off by ${off} tiffins` : "Spot on!"}</span>
              <p className={css.how}><Rich html={`It learns from its <b>${looked} weeks</b> of data. Its guess = the average of the last 2 Thursdays: <b>${lastTwo.map((w) => w[3]).join(" and ")}</b>.`} /></p>
            </div>
            <How html="Drag each week card into the AI brain, or click it, then click the brain." />
          </div>
        )}

        {st >= 3 && (
          <div className={css.s4}>
            <div className={`${css.tags} ${st === 4 ? css.tagsDone : ""}`}>
              {(["most", "least"] as const).map((t) => tags[t] !== undefined ? <span key={t} className={css.tagGone} /> : (
                <Drag key={t} className={`${css.tag} ${t === "most" ? css.tMost : css.tLeast}`} onDrop={dropTag(t)} label={t === "most" ? "Cook the MOST" : "Cook the LEAST"}>
                  <Utensils size={18} /> Cook the {t === "most" ? "MOST" : "LEAST"}
                </Drag>
              ))}
            </div>
            <div className={css.pchart}>
              {pred.map((v, d) => {
                const t = (Object.keys(tags) as ("most" | "least")[]).find((k) => tags[k] === d);
                return (
                  <div key={d} className={`${css.pcol} ${t ? css.pdone : ""}`} data-dz="" data-d={d} {...(t ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label={`${DAYS[d]}: AI predicts ${v} tiffins`}>
                    <div className={css.slot}>{t && <span className={`${css.tag} ${t === "most" ? css.tMost : css.tLeast} ${css.placed}`}>{t === "most" ? "MOST" : "LEAST"}</span>}</div>
                    <div className={css.pwrap}><div className={css.pbar} style={{ height: `${(v / MAXV) * 100}%` }}><span>{v}</span></div></div>
                    <b>{DAYS[d]}</b>
                  </div>
                );
              })}
            </div>
            <p className={css.cap}>The AI's own prediction: tiffins next week (from all 5 weeks)</p>
            <How html="Drag a tag onto a day, or click the tag, then click the day." />
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Step 2: AI All Around ---------- */
type Area = "Healthcare" | "At home" | "Getting around" | "On your smartphone" | "Personalised apps";
const SPOTS: Record<string, { name: string; area?: Area; does?: string; not?: string }> = {
  scan: { name: "Scan screen", area: "Healthcare", does: "helps a doctor read scans" },
  fan: { name: "Ceiling fan", not: "A ceiling fan only follows its switch and regulator. It never learns. That is not AI." },
  clock: { name: "Wall clock", not: "A wall clock just ticks the same way every second. It does not learn or decide. Not AI." },
  thermo: { name: "Thermostat", area: "At home", does: "learns the temperature you like" },
  speaker: { name: "Smart speaker", area: "At home", does: "plays music when you ask" },
  lamp: { name: "Street light", not: "This street light only switches on at a fixed time. It follows a fixed rule. Not AI." },
  nav: { name: "Map app", area: "Getting around", does: "finds the quickest route" },
  selfcar: { name: "Self-driving car", area: "Getting around", does: "drives by itself" },
  voice: { name: "Voice assistant", area: "On your smartphone", does: "sets reminders when you speak" },
  photos: { name: "Photo app", area: "On your smartphone", does: "groups photos of the same person" },
  calc: { name: "Calculator app", not: "A calculator app follows fixed maths rules. It does not learn from data. Not AI." },
  videos: { name: "Video app", area: "Personalised apps", does: "suggests videos" },
  shop: { name: "Shopping app", area: "Personalised apps", does: "suggests products" },
};
const PLACES = [
  { name: "Dr. Sana's clinic", spots: ["scan", "fan"] },
  { name: "Nani's home", spots: ["clock", "thermo", "speaker"] },
  { name: "Gangapur Road", spots: ["lamp", "nav", "selfcar"] },
  { name: "Kunal's phone", spots: ["voice", "photos", "calc"] },
  { name: "Zoya's laptop", spots: ["videos", "shop"] },
];
const CLUES = [
  { s: "scan", t: "Helps a doctor find a disease faster by looking at <b>scans and reports</b>." },
  { s: "speaker", t: "Plays your <b>favourite song</b> when you ask for it." },
  { s: "thermo", t: "Learns what <b>temperature</b> you like and sets it for you." },
  { s: "selfcar", t: "Drives a car with <b>no driver</b> at the wheel." },
  { s: "nav", t: "Finds the <b>quickest route</b> through traffic." },
  { s: "voice", t: "Sets a <b>reminder</b> when you speak to your phone." },
  { s: "photos", t: "Puts <b>photos of the same person</b> together by itself." },
  { s: "videos", t: "Suggests new <b>videos</b> based on what you watched before." },
  { s: "shop", t: "Suggests <b>products</b> you might like to buy." },
];
const AREAS: [Area, number][] = [["Healthcare", 1], ["At home", 2], ["Getting around", 2], ["On your smartphone", 2], ["Personalised apps", 2]];

function Town({ ctx }: { ctx: StepCtx }) {
  const [clues] = useState(() => shuffle(CLUES));
  const [i, setI] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  useEffect(() => { ctx.say("AI is all around us in Nashik! Read the clue card, then click the thing in the town that does that job. Careful: some things are <b>not AI</b>.", "hello"); }, []);
  const all = i >= clues.length;

  const click = (s: string, el: HTMLElement) => {
    if (all) return;
    const sp = SPOTS[s]!, c = clues[i]!;
    const card = document.getElementById("m1-clue");
    if (sp.not) { wrong(ctx, el, sp.not); shake(card); return; }
    if (found.includes(s)) { ctx.say("You already matched that one. Read the new clue again.", "think"); return; }
    if (s !== c.s) { wrong(ctx, el, `That is AI too, but it <b>${sp.does}</b>. Read the clue again: which thing does <b>this</b> job?`); shake(card); return; }
    SFX.click(); flash(el, "good");
    setFound([...found, s]);
    const n = i + 1;
    setI(n);
    if (n < clues.length) ctx.say(`Found it! That AI is used <b>${sp.area!.toLowerCase()}</b>. Next clue.`, "happy");
    else ctx.done("Brilliant! AI is all around us: in healthcare, at home, on the road, on our phones and in apps that suggest things. The fan, clock, street light and calculator follow <b>fixed rules</b>, so they are not AI.");
  };

  return (
    <div className={css.tw}>
      <div className={css.clue} id="m1-clue">
        <div className={css.cn}>{all ? "All 9 found!" : `Clue ${i + 1} of 9`}</div>
        <p className={css.ct}><Rich html={all ? "AI is at work in <b>healthcare</b>, <b>at home</b>, in <b>getting around</b>, <b>on smartphones</b> and in <b>personalised apps</b>." : clues[i]!.t} /></p>
        <div className={css.areas}>
          {AREAS.map(([a, need]) => {
            const got = found.filter((s) => SPOTS[s]!.area === a).length;
            return <div key={a} className={`${css.ar} ${got === need ? css.full : ""}`}><span>{a}</span><b>{got}/{need}</b></div>;
          })}
        </div>
        <How html="Click the photo in the town that does the job on the clue card." />
      </div>
      <div className={css.town}>
        {PLACES.map((p) => (
          <div key={p.name} className={css.place}>
            <h4>{p.name}</h4>
            <div className={css.spots} style={{ gridTemplateRows: `repeat(${p.spots.length}, minmax(0, 1fr))` }}>
              {p.spots.map((s) => (
                <button key={s} type="button" className={`${css.spot} ${found.includes(s) ? css.got : ""}`} onClick={(e) => click(s, e.currentTarget)} aria-label={SPOTS[s]!.name}>
                  <Img name={`t-${s}`} alt="" />
                  <span className={css.sn}>{SPOTS[s]!.name}</span>
                  {found.includes(s) && <span className={css.tick}><Check size={18} strokeWidth={3} /></span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Step 3: What Makes It Smart ---------- */
const APPS = [
  { k: "voice", name: "Voice assistant", test: "You say: \"Set a reminder for 6 PM.\"", good: "Reminder set for <b>6 PM</b>!", bad: "\"Sorry, I did not understand.\"" },
  { k: "trans", name: "Language translator", test: "Translate: \"Mi shalet jato.\"", good: "\"<b>I go to school.</b>\"", bad: "\"I eat to cupboard?\"" },
  { k: "rec", name: "Recommendation system", test: "Zoya loves cricket videos.", good: "Suggests <b>3 new cricket videos</b>!", bad: "Suggests 3 videos about... socks?" },
];
const PACKS = [
  { id: "p1", k: "voice", I: AudioLines, t: "50,000 voice clips, each with the correct words" },
  { id: "p2", k: "trans", I: Languages, t: "1 lakh Marathi–English sentence pairs, all checked" },
  { id: "p3", k: "rec", I: Clapperboard, t: "What millions of people watched and liked" },
  { id: "x1", k: "", I: AudioLines, t: "Only 5 voice clips", why: "Only 5 clips is far too little! AI needs <b>huge amounts of data</b> to learn all the ways people speak." },
  { id: "x2", k: "", I: Languages, t: "1 lakh sentence pairs full of mistakes", why: "These pairs are full of mistakes, so the AI would learn wrong answers. Data must be <b>accurate and reliable</b>." },
  { id: "x3", k: "", I: Hash, t: "A long list of random numbers", why: "Random numbers have nothing to do with voices, words or videos. The data must <b>match the job</b>." },
];

function Feed({ ctx }: { ctx: StepCtx }) {
  const [packs] = useState(() => shuffle(PACKS));
  const [full, setFull] = useState<Record<string, string>>({}); // app -> pack id
  const [bad, setBad] = useState<string | null>(null);
  const { later } = useLater();
  useEffect(() => { ctx.say("Kunal Bhaiya builds apps. How do apps like these become so smart? Feed each app the data pack it needs. Watch what bad data does!", "hello"); }, []);

  const drop = (p: (typeof PACKS)[number]) => (z: HTMLElement) => {
    const app = APPS.find((a) => a.k === z.dataset.app);
    if (!app || full[app.k]) return false;
    if (p.why) { setBad(app.k); later(() => setBad((b) => (b === app.k ? null : b)), 1800); wrong(ctx, z, p.why); return false; }
    if (p.k !== app.k) { const other = APPS.find((a) => a.k === p.k)!; wrong(ctx, z, `That is good data, but it is for the <b>${other.name.toLowerCase()}</b>. Which data would teach the ${app.name.toLowerCase()}?`); return false; }
    SFX.click(); flash(z, "good");
    const f = { ...full, [app.k]: p.id };
    setFull(f);
    const n = Object.keys(f).length;
    if (n < 3) ctx.say(`It works! Lots of correct, matching data made the <b>${app.name.toLowerCase()}</b> smart. ${3 - n} app${n === 2 ? "" : "s"} to go.`, "happy");
    else ctx.done("All 3 apps are smart now! The magic of AI is <b>data</b>: huge amounts of <b>accurate, reliable</b> data that matches the job. Bad data gives bad answers.");
    return true;
  };

  const used = Object.values(full);
  return (
    <div className={css.fw}>
      <div className={css.apps}>
        {APPS.map((a) => {
          const p = PACKS.find((x) => x.id === full[a.k]);
          return (
            <div key={a.k} className={`${css.app} ${p ? css.appOk : ""}`} data-dz="" data-app={a.k} {...(p ? { "data-dz-off": "" } : {})} {...zoneKeys} aria-label={`${a.name}: drop a data pack here`}>
              <span className={css.appPic}><Img name={`a-${a.k}`} alt="" /></span>
              <div className={css.appB}>
                <h3>{a.name}</h3>
                <p className={css.test}>{a.test}</p>
                <div className={`${css.out} ${p ? css.outOk : bad === a.k ? css.outBad : ""}`}>
                  {p ? <><Sparkles size={16} /><span><Rich html={a.good} /></span></> : bad === a.k ? <span><Rich html={a.bad} /></span> : "Feed me data!"}
                </div>
                {p && <p className={css.fedWith}><Rich html={`Learned from: <b>${p.t}</b>`} /></p>}
              </div>
            </div>
          );
        })}
      </div>
      <div className={css.packs}>
        {packs.map((p) => used.includes(p.id) ? <span key={p.id} className={css.pGone} /> : (
          <Drag key={p.id} className={css.pack} onDrop={drop(p)} label={`Data pack: ${p.t}`}>
            <span className={css.pi}><p.I size={22} /></span><span>{p.t}</span>
          </Drag>
        ))}
      </div>
      <How html="Drag a data pack onto an app, or click the pack, then click the app." />
    </div>
  );
}

export const M1_STEPS: Step[] = [
  { title: "Nani's Tiffin AI", task: "Power up all 4 stations. See how Nani does each job, then make the AI do it.", View: Tiffin,
    term: ["Artificial Intelligence", "Human-made intelligence: machines that analyse data, find patterns, learn and predict."],
    hint: "Drag the order book onto the AI brain to start station 1." },
  { title: "AI All Around", task: "Read each clue card, then click the thing in the town that matches it.", View: Town,
    term: ["AI or not?", "AI learns from data. A fan, clock or calculator only follows fixed rules."],
    hint: "Read the bold words on the clue card. Which photo does exactly that job? Things that only follow fixed rules are not AI." },
  { title: "What Makes It Smart", task: "Feed each app the right data pack. Bad data packs make the apps go wrong!", View: Feed,
    term: ["Data", "What AI learns from. It must be huge, accurate and reliable, and match the job."],
    hint: "Each app needs a <b>big</b>, <b>correct</b> pack about <b>its own</b> job. Too little, wrong or random data fails." },
];
