import { useEffect, useState } from "react";

export default function Cluster() {
  const [paused, pause] = useState(false);
  const [local, setLocal] = useState(1);
  const [remote, setRemote] = useState<number[]>([]);
  const [queue, setQueue] = useState(0);
  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const channel = new BroadcastChannel("supeem-demo-v1");
    const id = crypto.getRandomValues(new Uint32Array(3)).join("-");
    const peers = new Map<string, { workers: number; last: number }>();
    const send = (type: string) =>
      channel.postMessage({ id, type, workers: paused ? 0 : local });
    const update = () =>
      setRemote(Array.from(peers.values(), (p) => p.workers));
    channel.onmessage = ({ data }) => {
      if (data.type === "leave") peers.delete(data.id);
      else peers.set(data.id, { workers: data.workers, last: Date.now() });
      if (data.type === "join") send("beat");
      update();
    };
    send("join");
    const timer = setInterval(() => {
      send("beat");
      for (const [key, p] of peers)
        if (Date.now() - p.last > 6000) peers.delete(key);
      update();
    }, 1500);
    const leave = () => send("leave");
    window.addEventListener("pagehide", leave);
    return () => {
      leave();
      window.removeEventListener("pagehide", leave);
      clearInterval(timer);
      channel.close();
    };
  }, [local, paused]);
  const active = (paused ? 0 : local) + remote.reduce((a, b) => a + b, 0);
  useEffect(() => {
    const timer = setInterval(
      () => setQueue((q) => Math.max(0, q + 12 - active * 16)),
      1000,
    );
    return () => clearInterval(timer);
  }, [active]);
  return (
    <div className="demo" id="cluster">
      <div className="mono">Simulation / 12 messages per second</div>
      <div className="flow">
        <b>IN</b>
        <div className={"wire " + (!active ? "stall" : "")} />
        <strong>{queue} queued</strong>
        <div className={"wire " + (!active ? "stall" : "")} />
        <b>{active} active</b>
      </div>
      <button className="button" onClick={() => pause(!paused)}>
        {paused ? "Resume" : "Pause"} this tab
      </button>
      <button
        disabled={paused}
        className="button"
        onClick={() => setLocal(local === 1 ? 2 : 1)}
      >
        {local === 1 ? "Add" : "Remove"} worker
      </button>
      <p>
        {1 + remote.length} tab{remote.length ? "s" : ""} connected. Pause this
        tab and watch the backlog grow. Add a worker in another tab or resume
        here. Each tab models its own queue.
      </p>
      <a href="/#cluster" target="_blank" rel="noopener">
        Open another tab ↗
      </a>
    </div>
  );
}
