import { useEffect, useState } from "react";
import "./styles.css";

type Voice = {
  id: string;
  display_name: string;
  project_root: string;
  engine: string;
  sample_rate_train: number;
  rvc_version: string;
  f0_enabled: number;
  f0_method: string;
  updated_at: string;
};

const API = "http://127.0.0.1:8750";

export default function App() {
  const [voices, setVoices] = useState<Voice[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function refresh() {
    setErr(null);
    const r = await fetch(`${API}/voices`);
    const data = await r.json();
    setVoices(data);
  }

  async function createVoice() {
    if (!name.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch(`${API}/voices`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: name.trim() }),
      });
      if (!r.ok) throw new Error(await r.text());
      setName("");
      await refresh();
    } catch (e: any) {
      setErr(String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    refresh().catch((e) => setErr(String(e)));
  }, []);

  return (
    <div style={{ padding: 24, fontFamily: "system-ui", maxWidth: 980, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 4 }}>FORMANT</h1>
      <p style={{ marginTop: 0, opacity: 0.75 }}>Voices</p>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New voice name…"
          style={{ padding: 10, width: 360 }}
        />
        <button onClick={createVoice} disabled={busy || !name.trim()} style={{ padding: "10px 14px" }}>
          {busy ? "Creating…" : "Create"}
        </button>
        <button onClick={() => refresh()} disabled={busy} style={{ padding: "10px 14px" }}>
          Refresh
        </button>
      </div>

      {err && <p style={{ color: "crimson", marginTop: 12 }}>Error: {err}</p>}

      <div style={{ marginTop: 18, padding: 14, border: "1px solid #333", borderRadius: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h3 style={{ margin: 0 }}>Your voices</h3>
          <span style={{ opacity: 0.7 }}>{voices.length} total</span>
        </div>

        {voices.length === 0 ? (
          <p style={{ opacity: 0.7, marginTop: 10 }}>No voices yet. Create one above.</p>
        ) : (
          <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
            {voices.map((v) => (
              <div key={v.id} style={{ padding: 12, border: "1px solid #222", borderRadius: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{v.display_name}</div>
                    <div style={{ opacity: 0.75, marginTop: 2 }}>
                      {v.engine}/{v.rvc_version} • {v.sample_rate_train}Hz • f0: {v.f0_method}
                    </div>
                    <div style={{ opacity: 0.55, marginTop: 6, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                      {v.project_root}
                    </div>
                  </div>

                  <div style={{ opacity: 0.6, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                    {v.id.slice(0, 8)}…
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p style={{ marginTop: 14, opacity: 0.6 }}>
        Next: click into a voice → import dataset → preprocess → train.
      </p>
    </div>
  );
}
