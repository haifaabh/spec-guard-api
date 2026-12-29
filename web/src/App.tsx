import { useEffect, useState } from "react";
import type { Finding } from "../../src/findings";

type Sample = { base: string; head: string };

function explain(f: Finding) {
  const field = f.message.match(/`([^`]+)`/)?.[1];
  if (f.ruleId === "response-required-property-removed" && field)
    return `Apps that read “${field}” will no longer receive it.`;
  return f.message.replaceAll("`", "");
}

export default function App() {
  const [sample, setSample] = useState<Sample>({ base: "", head: "" });
  const [base, setBase] = useState("");
  const [head, setHead] = useState("");
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/sample")
      .then((r) => r.json())
      .then((s: Sample) => {
        setSample(s);
        setBase(s.base);
        setHead(s.head);
      })
      .catch(() => setError("The example didn’t load. Refresh the page."));
  }, []);

  function edit(set: (v: string) => void, value: string) {
    set(value);
    setFindings(null);
    setError("");
  }

  async function compare() {
    setLoading(true);
    setError("");
    setFindings(null);
    try {
      const res = await fetch("/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base, head }),
      });
      if (!res.ok) throw new Error();
      setFindings(await res.json());
    } catch {
      setError("These specs couldn’t be compared. Check that both are valid OpenAPI, then try again.");
    } finally {
      setLoading(false);
    }
  }

  const errors = findings?.filter((f) => f.severity === "error").length ?? 0;

  return (
    <main>
      <header>
        <h1>Will this API change break your app?</h1>
        <p>
          The example below drops two pieces of user data from an API. Press the button to see
          what would break.
        </p>
      </header>

      <div className="specs">
        <label>
          Before the change
          <textarea spellCheck={false} value={base} onChange={(e) => edit(setBase, e.target.value)} />
        </label>
        <label>
          After the change
          <textarea spellCheck={false} value={head} onChange={(e) => edit(setHead, e.target.value)} />
        </label>
      </div>

      <div className="actions">
        <button className="primary" onClick={compare} disabled={loading || !base || !head}>
          {loading ? "Checking…" : "Check for breaking changes"}
        </button>
        <button
          onClick={() => {
            edit(setBase, sample.base);
            setHead(sample.head);
          }}
        >
          Reset example
        </button>
      </div>

      <section aria-live="polite">
        {error && <p className="verdict warn">{error}</p>}
        {findings && (
          <>
            <p className={`verdict ${errors ? "bad" : findings.length ? "warn" : "good"}`}>
              {errors
                ? `This change would break existing apps (${errors} ${errors === 1 ? "problem" : "problems"}).`
                : findings.length
                  ? "No definite breaks, but check the warnings below."
                  : "No breaking changes found."}
            </p>
            <ul>
              {findings.map((f, i) => (
                <li key={i} className={f.severity}>
                  <strong>{explain(f)}</strong>
                  <code>
                    {f.method} {f.path}
                  </code>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
