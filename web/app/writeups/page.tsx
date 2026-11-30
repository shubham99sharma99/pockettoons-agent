import type { ReactNode } from "react";
import PageHead from "../page-head";

type QA = { q: string; a: ReactNode };
type Section = { id: string; title: string; sub?: string; items: QA[]; extra?: ReactNode };

const STACK = [
  ["Data", "Python data generator, stored in DuckDB (opened read-only)", "Embedded with no server to run, fast for columnar analytics, a single file and free."],
  ["Modelling", "dbt staging and marts (fct_user_day, fct_user_month, fct_transactions) plus a MetricFlow semantic layer", "MAU, payer rate and net revenue each have one governed definition, so the model never invents its own."],
  ["Agent", "Python tool-calling loop; LLM is NVIDIA Nemotron 3 Ultra (550B) via NVIDIA NIM, through an OpenAI-compatible client", "A hand-written loop of nine tools is easier to debug, guard and evaluate than a framework, with no lock-in."],
  ["API", "FastAPI, with server-sent events (SSE) for /ask", "Answers take 15 seconds to a few minutes, so tool calls stream live instead of a spinner."],
  ["Web", "Next.js 16 (React, TypeScript), hand-built SVG charts, dark and light themes", "Small bundle, full control, and a chart palette checked for colour-blind safety."],
  ["Audit", "SQLite log; client IPs stored only as salted hashes", "Keeps the analytics database read-only, while logs live in their own write-heavy store."],
  ["Tests", "pytest (83 tests) plus a 21-question golden eval", "Unit tests cover the guards and APIs; the eval measures answer quality."],
];

const SECTIONS: Section[] = [
  {
    id: "overview", title: "The project in brief",
    items: [
      { q: "What is this project?", a: <>An AI product analyst for PocketToons, a fictional freemium anime streaming app. A GM asks why MAU is up 20% but revenue is flat. The agent checks data quality, runs read-only SQL against a dbt semantic layer, tests hypotheses and gives an answer where every number cites the query behind it. The web app has Home, Ask, Dashboard, Metrics, Schema, SQL, Eval, Audit and Writeups tabs.</> },
      { q: "What was the answer to the business question?", a: <ul>
        <li>Revenue wasn&apos;t flat: it <b>fell 6.5%</b>. Google Play refunds were logged as positive amounts, which made the fall look like a 3.5% dip.</li>
        <li>MAU rose 19.4% (12,466 → 14,888 a month), while revenue per MAU fell 22% ($2.67 → $2.09).</li>
        <li><b>Cause 1:</b> the daily free-episode allowance went from 5 to 8 on 1 September, so fewer users reached the paywall and payer rates fell in every market.</li>
        <li><b>Cause 2:</b> from mid-August, acquisition spend moved to TikTok and influencers, which bring users from markets that pay about a third as often.</li>
      </ul> },
      { q: "What should the business do about it?", a: <>Fix the refund logging first. Run an A/B test of the free allowance at 5, 6 and 8 episodes a day. Judge acquisition channels on payer rate or lifetime value per dollar spent, not on installs.</> },
    ],
  },
  {
    id: "stack", title: "Tech stack", sub: "Each layer, what it uses and why.",
    items: [],
    extra: (
      <div className="panel" style={{ overflowX: "auto", padding: 0 }}>
        <table className="data">
          <thead><tr><th>Layer</th><th>What</th><th>Why</th></tr></thead>
          <tbody>{STACK.map(([l, w, y]) => <tr key={l}><td><b>{l}</b></td><td>{w}</td><td className="muted">{y}</td></tr>)}</tbody>
        </table>
      </div>
    ),
  },
  {
    id: "hosting", title: "Hosting and deployment",
    items: [
      { q: "Where is it hosted?", a: <ul>
        <li><b>Frontend:</b> Vercel (pockettoons-agent.vercel.app), built from the <code>web/</code> folder and deployed automatically from GitHub. <code>NEXT_PUBLIC_API_URL</code> points it at the API.</li>
        <li><b>Backend:</b> a free Render web service built from a Docker image, defined in <code>render.yaml</code> (a Blueprint) and redeployed on every push to <code>main</code>.</li>
      </ul> },
      { q: "Why split the frontend and the backend?", a: <>Vercel is serverless and suits Next.js, but the agent needs long-running requests, a local DuckDB file and streaming, which fit a container better.</> },
      { q: "What are the trade-offs of free hosting?", a: <>The Render server sleeps after about 15 minutes without visitors and takes 30–60 seconds to wake, which is why the site has a <b>Wake server</b> button: it pings <code>/health</code> and polls every 3 seconds. The server&apos;s disk is temporary, so the audit log starts empty after each redeploy.</> },
      { q: "How do the two halves talk securely?", a: <>CORS allows only localhost and this project&apos;s Vercel domains. Secrets (the NVIDIA API key, the admin token) live only in Render&apos;s environment settings, never in the repository or the browser.</> },
      { q: "How would it scale?", a: <>An always-on paid instance or Cloud Run; the data in MotherDuck or a warehouse (the setting for it already exists); audit logs in Postgres; a queue for long investigations; and a cache for common questions.</> },
    ],
  },
  {
    id: "agent", title: "Agent design",
    items: [
      { q: "What tools does the agent have?", a: <>Nine: <code>get_schema</code>, <code>get_metric_catalog</code>, <code>get_playbook</code>, <code>profile_column</code>, <code>run_sql</code>, <code>run_dq_checks</code>, <code>decompose_change</code>, <code>log_hypothesis</code> and <code>submit_answer</code>.</> },
      { q: "How does it avoid made-up numbers?", a: <ul>
        <li>Every <code>run_sql</code> call returns a query ID, and the final answer must cite query IDs.</li>
        <li><code>submit_answer</code> has a fixed structure: headline, value, unit, confidence, query IDs and assumptions.</li>
        <li>A hypothesis can&apos;t be marked confirmed or rejected without evidence query IDs.</li>
      </ul> },
      { q: "How is the database protected?", a: <ul>
        <li>sqlglot parses every query and allows only a single <code>SELECT</code> or <code>WITH … SELECT</code>.</li>
        <li>The database connection is read-only.</li>
        <li>Queries have a time limit and return at most 200 rows, with the true row count reported.</li>
        <li>Each visitor can ask 4 questions a minute, with 200 a day in total.</li>
      </ul> },
      { q: "What does decompose_change do?", a: <>It builds a revenue bridge: it splits the change in net revenue into <b>volume</b> (MAU), <b>mix</b> (segment shares), <b>rate</b> (payer rate) and <b>price</b> (ARPPU) by sequential substitution. It can also recompute with every refund forced negative.</> },
      { q: "How does it handle open-ended “why” questions?", a: <>A playbook gives it an issue tree to work through. It logs hypotheses, tests each with SQL, and gives verdicts with a confidence level and what would change the conclusion.</> },
      { q: "What problems did the open model cause?", a: <>It sometimes sent numbers as text (&ldquo;15,057&rdquo;, &ldquo;8.5%&rdquo;), so tool inputs are converted to numbers before they are checked. It also needed tighter tool descriptions.</> },
    ],
  },
  {
    id: "eval", title: "Evaluation",
    items: [
      { q: "How is answer quality measured?", a: <>21 golden questions in eight categories: simple, filtered, time, cohort, ambiguous, unanswerable, data-quality traps and end-to-end. Each is scored on the number (within a tolerance), and a separate LLM judge (a different Nemotron model) scores the reasoning.</> },
      { q: "What is the score?", a: <><b>20 of 21 (95%)</b> in the latest full run, with a median of 8 tool calls and 42 seconds per question. The one failure is E15, an unanswerable question. See the Eval tab for details.</> },
      { q: "Is that score stable?", a: <>Not exactly. Earlier full runs scored 18 and 17 out of 21, so results vary by a question or two between runs. Only complete runs count as a score; partial or re-run results don&apos;t.</> },
      { q: "What are the eval's limits, and how would it improve?", a: <>The set is small, the judge comes from the same model family, scores come from single runs, and the data is simulated. Next steps: average 3–5 runs, add harder adversarial questions, and have people spot-check the judge.</> },
    ],
  },
  {
    id: "analytics", title: "Analytics",
    items: [
      { q: "How are the key metrics defined?", a: <>In the dbt semantic layer; see the Metrics tab. Net revenue = subscription + pay-per-view − |refunds|.</> },
      { q: "How was the refund bug found?", a: <><code>run_dq_checks</code> checks the sign of <code>amount_usd</code> by transaction type, payment method and month. Google Play refunds were stored as positive amounts.</> },
      { q: "How were the two causes separated?", a: <>By looking within each market and channel: payer rates fell inside every market (the allowance effect) and also through the change in mix (the channel effect). The timing differs too: mid-August for the channel shift, 1 September for the allowance.</> },
      { q: "Is this correlation or causation?", a: <>Timing, the pattern within segments and the revenue bridge make a strong case, but proving the allowance effect needs an A/B test.</> },
      { q: "What does the ER diagram show?", a: <>Nine tables with their primary keys, 8 foreign keys plus a logical link between marketing channel and acquisition source, and live checks for orphan rows. See the Schema tab.</> },
    ],
  },
  {
    id: "product", title: "Product, privacy and cost",
    items: [
      { q: "Who is it for?", a: <>PMs and GMs who don&apos;t write SQL, and analysts who want to check the agent&apos;s work: the SQL tab can re-run any query it wrote.</> },
      { q: "Why is there an Audit tab?", a: <>Trust and governance: it lists every question, query and eval run, with the SQL behind each answer. Visitor IPs are stored only as salted hashes.</> },
      { q: "What does it cost to run?", a: <>Nothing: NVIDIA NIM&apos;s free tier plus the free Vercel and Render plans. A question uses about 30K input tokens, so free tiers with low token limits (such as Groq&apos;s 8K tokens a minute) don&apos;t fit.</> },
      { q: "What would come next?", a: <>Averaged eval scores, cached answers, a Gemini fallback model, sign-in for the audit log, a warehouse connection, and charts inside answers.</> },
      { q: "What was hardest?", a: <>Making an open model reliable at tool calling, and deployment details: a non-root container that couldn&apos;t write the audit database (fixed by giving it its own writable folder), CORS, and cold starts.</> },
    ],
  },
  {
    id: "limits", title: "Known limitations",
    items: [
      { q: "The data is simulated", a: <>The causes were planted in the generated data, so it is fair to ask whether the agent only finds what was planted. The eval includes traps, ambiguous and unanswerable questions, and the same checks would apply to real data.</> },
      { q: "The score comes from single runs", a: <>The 95% is one full run, and scores move by a question or two between runs.</> },
      { q: "The Audit tab is public", a: <>Deliberate for a personal demo (set with <code>PT_EXPOSE_AUDIT=1</code>); a production version would need sign-in.</> },
      { q: "Free hosting means cold starts", a: <>The first request after a quiet spell waits 30–60 seconds for the server to wake.</> },
    ],
  },
];

export default function Writeups() {
  return (
    <>
      <PageHead eyebrow="Writeups" title="How it was built, and why">
        Common questions about the project: the answer it found, the tech stack, where it runs, how the agent works, how it is evaluated and what its limits are.
      </PageHead>

      <nav className="chips" aria-label="Sections">
        {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} className="chip">{s.title}</a>)}
      </nav>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="section writeup">
          <h2>{s.title}</h2>
          {s.sub && <p className="sub">{s.sub}</p>}
          {s.extra}
          {s.items.length > 0 && (
            <div className="panel qa">
              {s.items.map((it) => (
                <details key={it.q} open>
                  <summary>{it.q}</summary>
                  <div className="a">{it.a}</div>
                </details>
              ))}
            </div>
          )}
        </section>
      ))}
    </>
  );
}
