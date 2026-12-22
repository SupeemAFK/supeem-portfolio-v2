// A low-resolution framebuffer keeps every layer on the same pixel grid.
export function landscape(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0,
    height = 0,
    frame = 0,
    visible = true,
    pan = 0,
    target = 0;
  const ink = "#171812",
    paper = "#f7f5eb",
    red = "#ff531b";
  const layers: HTMLCanvasElement[] = [];
  function build() {
    width = canvas.width = Math.round(
      canvas.clientWidth / Math.max(1.6, canvas.clientWidth / 710),
    );
    height = canvas.height = Math.round(
      (canvas.clientHeight * width) / canvas.clientWidth,
    );
    let seed = 82;
    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    layers.length = 0;
    function layer() {
      const c = document.createElement("canvas");
      c.width = width + 40;
      c.height = height;
      layers.push(c);
      const g = c.getContext("2d")!;
      g.translate(20, 0);
      return g;
    }
    const sky = layer();
    const radius = Math.round(Math.min(width * 0.14, height * 0.132)),
      sun = Math.round(height * 0.754 - radius);
    for (let y = -radius; y <= radius; y++) {
      const dx = Math.round(Math.sqrt(radius ** 2 - y ** 2));
      sky.fillStyle = red;
      sky.fillRect(Math.round(width / 2) - dx, sun + y, 2 * dx, 1);
    }
    // Broken horizontal strips of high cloud
    for (let i = 0; i < 32; i++) {
      const x = random() * width,
        y = Math.round((0.34 + random() * 0.29) * height);
      if (Math.abs(x - width / 2) < width * 0.23) continue;
      sky.fillStyle = "#dfded2";
      for (let j = 0; j < 7; j++)
        sky.fillRect(
          Math.round(x + random() * 40),
          y + Math.floor(random() * 4),
          Math.ceil(random() * 36),
          1,
        );
    }
    const terrain = [
      "#cecec0",
      "#a6a799",
      "#797c6e",
      "#474b40",
      "#2d3028",
      ink,
    ];
    for (const [k, color] of terrain.entries()) {
      const g = layer();
      const phases = Array.from({ length: 9 }, () => random() * 20);
      function pine(x: number, y: number, size: number) {
        g.fillRect(x, y - size, 1, size + 1);
        for (let j = 1; j < size; j++) {
          const span = Math.floor((0.07 + random() * 0.17) * j);
          g.fillRect(x - span, y - size + j, span * 2 + 1, 1);
        }
      }
      for (let x = -20; x < width + 20; x++) {
        const t = x / width,
          edge = Math.min(1, Math.abs(t - 0.5) * 2);
        const noise = phases.reduce(
          (v, p, i) => v + Math.sin(t * 13 * 2 ** i + p) / 1.72 ** i,
          0,
        );
        const ridge =
          0.68 +
          k * 0.042 -
          edge * (0.25 - k * 0.014) +
          noise * (0.014 + edge * 0.026);
        const y = Math.floor(
          height *
            (k === 5
              ? 0.846 +
                0.013 * Math.sin(t * 18) +
                noise * 0.01 -
                0.12 * edge ** 4
              : ridge),
        );
        g.fillStyle = color;
        g.fillRect(x, y, 1, height - y);
        if (k < 3) {
          for (let j = 0; j < 32; j++) {
            if (random() < 0.22 - j * 0.006) {
              g.fillStyle = terrain[k + 1];
              g.fillRect(x, y + j, 1, 1);
            }
          }
        } else if (random() < 0.28 && (k !== 5 || edge > 0.72)) {
          pine(
            x,
            y + 2,
            Math.round(
              (3 + random() ** 3 * height * (k === 5 ? 0.22 : 0.063)) * edge,
            ),
          );
        }
        if (k === 5) {
          g.fillRect(x, y - Math.floor(random() * 4), 1, 5);
          if (random() < 0.14) {
            g.fillStyle = "#585a4a";
            g.fillRect(x, y + Math.floor(random() * 12), 2, 1);
          }
        }
      }
    }
  }
  function draw(time: number) {
    frame = 0;
    const t = motion.matches ? 0 : time / 1000;
    pan += ((motion.matches ? 0 : target) - pan) * 0.065;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
    const scroll = motion.matches
      ? 0
      : Math.max(0, -canvas.getBoundingClientRect().top) / canvas.clientHeight;
    layers.forEach((l, i) =>
      ctx.drawImage(
        l,
        -20 + Math.round(pan * i),
        Math.round(scroll * (6 - i) * height * 0.07),
      ),
    );
    ctx.fillStyle = ink;
    for (let i = 0; i < 6; i++) {
      const x = Math.round(
        width * (0.64 + 0.026 * i) + Math.sin(t * 0.25 + i) * 6 + pan * 2,
      );
      const y = Math.round(
        height * (0.54 - 0.014 * i) +
          Math.sin(i * 7 + t * 0.6) * 6 +
          scroll * height * 0.29,
      );
      const wing = Math.round(Math.sin(t * 3 + i));
      ctx.fillRect(x, y, 2, 1);
      ctx.fillRect(x - 2, y + wing, 2, 1);
      ctx.fillRect(x + 2, y + wing, 2, 1);
    }
    const x = Math.round(width * 0.5 + pan * 6),
      y = Math.round(height * 0.846);
    // Small traveler looking into the valley
    ctx.fillRect(x - 3, y - 24, 7, 7);
    ctx.fillRect(x - 2, y - 25, 5, 1);
    ctx.fillRect(x - 4, y - 17, 9, 13);
    ctx.fillRect(x - 5, y - 14, 11, 7);
    ctx.fillRect(x - 4, y - 5, 3, 8);
    ctx.fillRect(x + 2, y - 5, 3, 8);
    ctx.fillStyle = "#555647";
    ctx.fillRect(x - 3, y - 13, 7, 6);
    ctx.fillStyle = red;
    ctx.fillRect(x - 5, y - 18, 11, 3);
    for (let j = 0; j < 17; j++)
      ctx.fillRect(
        x - 5 - j,
        y - 18 + Math.round(Math.sin(j * 0.4 - t * 4) * j * 0.13),
        1,
        2,
      );
    if (visible && !motion.matches) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    build();
    refresh();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  function move(e: PointerEvent) {
    target = (0.5 - e.clientX / innerWidth) * 3;
  }
  resize.observe(canvas);
  observer.observe(canvas);
  window.addEventListener("pointermove", move);
  motion.addEventListener("change", refresh);
  return () => {
    resize.disconnect();
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", move);
    motion.removeEventListener("change", refresh);
  };
}
