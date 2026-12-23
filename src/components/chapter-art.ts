import { guide, sceneGuides } from "./gestures";
import * as T from "three";
import { valley } from "./valley";

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = T.MathUtils.clamp;
const resize = new ResizeObserver((entries) => {
  for (const entry of entries) paint.get(entry.target)?.resize();
});
type Frame = (t: number, progress: number) => void;
const paint = new Map<Element, { resize: () => void; frame: Frame }>();
let dirty = true,
  lastFrame = -100;
function register(
  el: HTMLElement,
  setup: (w: number, h: number) => void,
  frame: Frame,
) {
  const fit = () => {
    setup(el.clientWidth, el.clientHeight);
    dirty = true;
  };
  paint.set(el, { resize: fit, frame });
  resize.observe(el);
  fit();
}
function pointer(el: HTMLElement) {
  const p = { x: -500, y: -500, down: false, stamp: -100, hitX: 0, hitY: 0 };
  function move(e: PointerEvent) {
    const r = el.getBoundingClientRect();
    dirty = true;
    p.x = e.clientX - r.left;
    p.y = e.clientY - r.top;
  }
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerdown", (e) => {
    move(e);
    p.down = true;
    p.hitX = p.x;
    p.hitY = p.y;
    p.stamp = performance.now() / 1000;
  });
  el.addEventListener("pointerleave", () => {
    p.x = p.y = -500;
    p.down = false;
  });
  for (const event of ["pointercancel", "pointerup"])
    window.addEventListener(event, () => {
      p.down = false;
      dirty = true;
    });
  return p;
}
function render(ms: number) {
  requestAnimationFrame(render);
  if (document.hidden || (!dirty && (reduce.matches || ms - lastFrame < 24)))
    return;
  lastFrame = ms;
  dirty = false;

  for (const [el, { frame }] of paint) {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight)
      frame(
        reduce.matches ? 0 : ms / 1000,
        reduce.matches
          ? 0.5
          : clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1),
      );
  }
}
addEventListener("scroll", () => (dirty = true), { passive: true });
reduce.addEventListener("change", () => {
  dirty = true;
  document.querySelector("h1")!.style.opacity = "";
});
function tools() {
  const el = document.querySelector<HTMLElement>(".sand")!;
  const canvas = el.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  let width = 0,
    height = 0,
    field = new Uint8Array(),
    source = -1,
    end = 0;
  const colors = [
    "",
    "#1b3b2c",
    "#26533a",
    "#43744a",
    "#6f985d",
    "#99c878",
    "#c2ff86",
    "#e8ede1",
  ];
  const p = pointer(el);
  const icons = document.querySelectorAll<HTMLElement>(".bench .node");
  const demo = icons.length - 1;
  const hand = guide(icons[demo], "hold", 100, 20);
  guide(el, "drag", 28, 64);
  let demonstrated = false;
  function pour(i: number, until: number) {
    icons[source]?.removeAttribute("data-pouring");
    source = i;
    icons[i].setAttribute("data-pouring", "");
    end = until;
    dirty = true;
  }
  icons.forEach((node, i) => {
    const start = () => {
      hand.remove();
      pour(i, Infinity);
    };
    node.addEventListener("pointerdown", start);
    node.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        start();
      }
    });
    node.addEventListener("blur", () => stop());
  });
  function stop() {
    if (end === Infinity) end = performance.now() + 350;
  }
  for (const name of ["pointerup", "pointercancel", "keyup", "blur"])
    window.addEventListener(name, stop);
  register(
    el,
    (w, h) => {
      width = canvas.width = Math.ceil(w / 4);
      height = canvas.height = Math.ceil(h / 4);
      field = new Uint8Array(width * height);
      for (let x = 0; x < width; x++) {
        const ridge =
          height *
          (0.4 +
            0.13 * Math.cos(x * 0.035) +
            0.04 * Math.cos(x * 0.123) +
            0.07 * Math.sin(x * 0.068));
        for (let y = 0; y < ridge; y++) {
          const depth = ridge - y;
          field[(height - y - 1) * width + x] = Math.max(
            1,
            6 - Math.floor(depth * 0.4 + Math.random() * 1.8),
          );
        }
      }
    },
    () => {
      const now = performance.now();
      if (
        !demonstrated &&
        hand.isConnected &&
        !reduce.matches &&
        el.getBoundingClientRect().top < innerHeight * 0.83
      ) {
        pour(demo, now + 540);
        demonstrated = true;
      }
      if (source >= 0) {
        const rect = icons[source].getBoundingClientRect();
        const x = Math.floor(
          ((rect.left + rect.width / 2) / innerWidth) * width,
        );
        for (let i = 0; i < (reduce.matches ? 35 : 6); i++) {
          const col = clamp(
            x + Math.floor(Math.random() * 9) - 4,
            0,
            width - 1,
          );
          field[col + (reduce.matches ? Math.floor(height * 0.4) : 0) * width] =
            3 + (source % 5);
        }
        if (reduce.matches || now > end) {
          icons[source].removeAttribute("data-pouring");
          source = -1;
        }
      }
      if (p.down) {
        const x = Math.round((p.x * width) / el.clientWidth),
          y = Math.round((p.y * height) / el.clientHeight);
        for (let j = -6; j <= 6; j++)
          for (let i = -6; i <= 6; i++) {
            if (i * i + j * j > 36 || x + i < 0 || x + i >= width) continue;
            field[(y + j) * width + x + i] = 0;
          }
      }
      // Settle grains from the bottom up, randomly breaking left/right ties.
      for (let pass = 0; pass < (reduce.matches ? height : 2); pass++) {
        for (let k = field.length - width - 1; k >= 0; k--) {
          if (!field[k]) continue;
          let to = k + width;
          if (field[to]) {
            const d = Math.random() < 0.5 ? -1 : 1;
            if (k % width === 0 || k % width === width - 1) continue;
            to += field[to + d] ? -d : d;
            if (field[to]) continue;
          }
          field[to] = field[k];
          field[k] = 0;
        }
      }
      ctx.clearRect(0, 0, width, height);
      for (let k = 0; k < field.length; k++) {
        if (!field[k]) continue;
        ctx.fillStyle = colors[field[k]];
        ctx.fillRect(k % width, Math.floor(k / width), 1, 1);
      }
    },
  );
}
sceneGuides();
tools();
for (const el of document.querySelectorAll<HTMLElement>(".stage")) {
  const draw = valley(el, el.parentElement!.id, pointer(el));
  register(
    el,
    () => {},
    (t, f) =>
      draw(
        t,
        reduce.matches ? 1 : T.MathUtils.smoothstep(f, 0.025, 0.44),
        reduce.matches,
      ),
  );
}
requestAnimationFrame(render);
