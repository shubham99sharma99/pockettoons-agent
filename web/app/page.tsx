"use client";
import Link from "next/link";
import { useServer } from "./server-context";
import {
  IconArrow, IconBook, IconChart, IconChat, IconCheck, IconCode, IconFile, IconList, IconPower, IconSchema,
} from "./icons";

const TOUR = [
  { href: "/ask", icon: IconChat, title: "Ask", text: "Type a product question in plain English. Watch the agent check data quality, run SQL and test hypotheses live, then read a cited answer." },
  { href: "/dashboard", icon: IconChart, title: "Dashboard", text: "The headline numbers at a glance: MAU, paying users, payer rate, revenue, signups by channel and platform split, month over month." },
  { href: "/metrics", icon: IconBook, title: "Metrics", text: "The governed metric catalog from the dbt semantic layer: exactly how MAU, payer rate, net revenue and the rest are defined." },
  { href: "/schema", icon: IconSchema, title: "Schema", text: "An entity-relationship diagram of the nine tables, with keys, column descriptions and live checks that every link holds." },
  { href: "/sql", icon: IconCode, title: "SQL", text: "Run your own read-only SQL next to the agent, and re-run any query it wrote, to check its numbers yourself." },
  { href: "/eval", icon: IconCheck, title: "Eval", text: "How the agent scores on 21 golden questions, graded on the number and by an LLM judge on the reasoning." },
  { href: "/audit", icon: IconList, title: "Audit", text: "Every question, query and eval run the server has handled, with the SQL behind each answer." },
  { href: "/writeups", icon: IconFile, title: "Writeups", text: "How the project was built and why: the tech stack, hosting, agent design, evaluation and known limitations." },
];

function WakeCard() {
  const { state, elapsed, wake, recheck } = useServer();
  const copy = {
    checking: { t: "Checking whether the server is awake…", b: "This takes a few seconds." },
    ready: { t: "The server is awake. You're good to go.", b: "Pick a tab below, or ask the agent a question." },
    asleep: { t: "The server is asleep. Wake it before you start.", b: "The API runs on a free server that sleeps after about 15 minutes without visitors. Waking it takes 30–60 seconds." },
    waking: { t: `Waking the server… ${elapsed}s`, b: "Usually 30–60 seconds. You can keep reading; the dot in the top bar turns green when it's ready." },
    down: { t: "The server didn't respond.", b: "Give it another try. If it keeps failing, Render may be redeploying; wait a minute." },
  }[state];
  return (
    <div className="panel wake-card">
      <div className="big-dot"><i className={`dot ${state}`} style={{ width: 14, height: 14, borderRadius: "50%", display: "block" }} /></div>
      <div>
        <div className="eyebrow" style={{ marginBottom: 2 }}><IconPower size={13} /> Step 1 · before you start</div>
        <h3 style={{ margin: 0 }}>{copy.t}</h3>
        <p className="muted" style={{ margin: "4px 0 0", fontSize: 14 }}>{copy.b} The same status and button sit in the top bar on every page.</p>
      </div>
      <div>
        {(state === "asleep" || state === "down") && <button onClick={wake}>{state === "down" ? "Try again" : "Wake server"}</button>}
        {state === "ready" && <button className="ghost" onClick={recheck}>Recheck</button>}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="badge">Built for the Pocket FM Lead Product Analyst take-home</span>
        <h1>Ask PocketToons&apos; data <span className="grad">anything.</span></h1>
        <p className="lead">An AI product analyst for a freemium anime streaming app. Ask in plain English: it checks the data,
          runs read-only SQL, tests hypotheses and cites the query behind every number it gives you.</p>
        <div className="row" style={{ gap: 12 }}>
          <Link href="/ask" className="btn-link">Ask the agent <IconArrow size={16} /></Link>
          <Link href="/dashboard" className="btn-link ghost">Explore the dashboard</Link>
        </div>
      </section>

      <WakeCard />

      <section className="section">
        <div className="eyebrow">The problem</div>
        <h2>MAU grew. Revenue didn&apos;t. Why?</h2>
        <div className="cols2" style={{ alignItems: "start" }}>
          <div>
            <p className="quote">&ldquo;MAU is up 20% QoQ but revenue is flat. Figure out what&apos;s happening and what we should do about it.&rdquo;</p>
            <p className="muted" style={{ margin: 0 }}>The question a GM brings to the analytics team. PocketToons has six months of data
              (1 Jun to 30 Nov 2026): 95K users, 564K sessions, 1.64M episode views and 36K transactions. Answering it well means
              checking that the numbers are right, splitting the change into its parts and separating real causes from coincidences,
              which is what the agent is built to do.</p>
          </div>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
            <div className="panel stat"><div className="v up">+19.4%</div><div className="l">MAU, Q2 vs Q1<br />12,466 → 14,888 a month</div></div>
            <div className="panel stat"><div className="v down">−6.5%</div><div className="l">Net revenue, after fixing a refund logging bug (reported: −3.5%)</div></div>
            <div className="panel stat"><div className="v down">−22%</div><div className="l">Revenue per MAU<br />$2.67 → $2.09</div></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="eyebrow">What the investigation found</div>
        <h2>Revenue isn&apos;t flat: it fell, and two changes explain it</h2>
        <div className="panel">
          <div className="finding"><span className="n">1</span><div><h3>First, the number was wrong</h3>
            <p>Google Play refunds were logged as income instead of negative amounts. That overstated Q2 revenue and turned a
              6.5% fall into a 3.5% dip that looked flat.</p></div></div>
          <div className="finding"><span className="n">2</span><div><h3>A more generous free allowance</h3>
            <p>The daily free-episode allowance went from 5 to 8 on 1 September. Far fewer people reached the paywall, so payer
              rates fell in every market.</p></div></div>
          <div className="finding"><span className="n">3</span><div><h3>A shift in acquisition spend</h3>
            <p>From mid-August, budget moved to TikTok and influencers, which bring mostly users from markets that pay about a third
              as often at the same price.</p></div></div>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <a className="btn-link ghost" href="/pockettoons-board-deck.pdf" target="_blank" rel="noreferrer"><IconFile size={16} /> Read the 10-page board deck (PDF)</a>
          <Link href="/ask" className="muted" style={{ fontSize: 14 }}>Or ask the agent to investigate it again →</Link>
        </div>
      </section>

      <section className="section">
        <div className="eyebrow">How it works</div>
        <h2>From raw events to a cited answer</h2>
        <p className="sub">Most of the accuracy comes from the data layer and the checks, not the model.</p>
        <div className="flow">
          <div className="panel"><h3>Simulated app data</h3><p>Six tables: users, sessions, episode views, transactions, the content catalog and marketing spend, in DuckDB.</p></div>
          <div className="panel"><h3>dbt semantic layer</h3><p>Cleaned staging tables, user-day and user-month marts, data tests and governed metric definitions.</p></div>
          <div className="panel"><h3>Agent with guardrails</h3><p>An NVIDIA NIM model with nine tools: read-only SQL, data-quality checks, a revenue bridge and a hypothesis log.</p></div>
          <div className="panel"><h3>Cited answer</h3><p>Every number points to the query that produced it, with a confidence level and what would change the conclusion.</p></div>
        </div>
      </section>

      <section className="section">
        <div className="eyebrow">Take the tour</div>
        <h2>What each tab does</h2>
        <p className="sub">Wake the server first (step 1 above). Then start with Ask, or check the numbers yourself in Dashboard and SQL.</p>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 250px), 1fr))" }}>
          {TOUR.map(({ href, icon: Icon, title, text }) => (
            <Link key={href} href={href} className="panel tab-card">
              <div className="ico"><Icon size={18} /></div>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="go">Open {title} →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="eyebrow">Good to know</div>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))" }}>
          <div className="panel"><h3>Answers take a moment</h3><p className="muted" style={{ margin: 0, fontSize: 14 }}>A simple lookup takes 15–30 seconds; a full investigation can take a few minutes while the agent runs dozens of queries.</p></div>
          <div className="panel"><h3>Fair-use limits</h3><p className="muted" style={{ margin: 0, fontSize: 14 }}>Up to 4 questions a minute per visitor and 200 a day in total, to keep the free model quota available.</p></div>
          <div className="panel"><h3>Simulated, read-only data</h3><p className="muted" style={{ margin: 0, fontSize: 14 }}>The data is generated, not real user data. Nothing you type can change it: every query is checked to be a single read-only SELECT.</p></div>
        </div>
      </section>
    </>
  );
}
