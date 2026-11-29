"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { API_URL } from "@/lib/api";

export type ServerState = "checking" | "ready" | "asleep" | "waking" | "down";
type Ctx = { state: ServerState; elapsed: number; wake: () => void; recheck: () => void };

const ServerCtx = createContext<Ctx | null>(null);
const WAKE_LIMIT_S = 150;

/** GET /health. Any request wakes a sleeping free-tier Render instance. */
async function ping(timeoutMs: number): Promise<boolean> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(`${API_URL}/health`, { cache: "no-store", signal: ctl.signal });
    return r.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

export function ServerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ServerState>("checking");
  const [elapsed, setElapsed] = useState(0);
  const busy = useRef(false);
  const alive = useRef(true);

  const wake = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState("waking");
    setElapsed(0);
    const t0 = Date.now();
    const tick = setInterval(() => setElapsed(Math.round((Date.now() - t0) / 1000)), 1000);
    try {
      while (alive.current && (Date.now() - t0) / 1000 < WAKE_LIMIT_S) {
        if (await ping(20000)) { setState("ready"); return; }
        await new Promise((res) => setTimeout(res, 3000));
      }
      if (alive.current) setState("down");
    } finally {
      clearInterval(tick);
      busy.current = false;
    }
  }, []);

  const recheck = useCallback(() => {
    if (busy.current) return;
    setState("checking");
    ping(6000).then((ok) => { if (alive.current) setState(ok ? "ready" : "asleep"); });
  }, []);

  useEffect(() => {
    alive.current = true;
    recheck();
    return () => { alive.current = false; };
  }, [recheck]);

  return <ServerCtx.Provider value={{ state, elapsed, wake, recheck }}>{children}</ServerCtx.Provider>;
}

export function useServer(): Ctx {
  const c = useContext(ServerCtx);
  if (!c) throw new Error("useServer must be used inside ServerProvider");
  return c;
}

export const STATE_LABEL: Record<ServerState, string> = {
  checking: "Checking server…",
  ready: "Server ready",
  asleep: "Server asleep",
  waking: "Waking server…",
  down: "Server not responding",
};

/** Compact status pill for the header. */
export function ServerPill() {
  const { state, elapsed, wake, recheck } = useServer();
  return (
    <span className="server-status" role="status" aria-live="polite">
      <i className={`dot ${state}`} aria-hidden />
      <span className="label">{state === "waking" ? `Waking… ${elapsed}s` : STATE_LABEL[state]}</span>
      {(state === "asleep" || state === "down") && (
        <button className="small" onClick={wake}>{state === "down" ? "Try again" : "Wake server"}</button>
      )}
      {state === "ready" && <button className="ghost small" onClick={recheck} title="Check the API again">Recheck</button>}
    </span>
  );
}
