import { useEffect, useRef } from "react";
import { landscape } from "./landscape";

export default function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => landscape(canvas.current!), []);
  return <canvas ref={canvas} className="landscape" aria-hidden="true" />;
}
