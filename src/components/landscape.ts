import * as T from "three";

export function random(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// One pixel grid across the whole valley. Each cut of terrain has its own depth.
export function landscape(aspect: number) {
  const rand = random(862),
    w = Math.round(460 * aspect),
    h = 460;
  const group = new T.Group();
  const colors = [
    "#faffee",
    "#e8edde",
    "#d4dfc9",
    "#c1d1ba",
    "#9fb69a",
    "#7d997e",
    "#5c7e69",
    "#416750",
    "#284e40",
    "#18392e",
    "#0e291f",
    "#b3f35b",
  ];
  const layers: HTMLCanvasElement[] = [];
  let c!: CanvasRenderingContext2D;
  function layer(z: number, name = "") {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    layers.push(canvas);
    c = canvas.getContext("2d")!;
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.magFilter = map.minFilter = T.NearestFilter;
    map.generateMipmaps = false;
    const plane = new T.Mesh(
      new T.PlaneGeometry(
        10 * aspect,
        10,
        ["grass", "wires", "lake"].includes(name) ? 112 : 1,
        ["grass", "wires", "lake"].includes(name) ? 58 : 1,
      ),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    plane.position.z = z;
    plane.name = name;
    if (name === "grass") {
      const positions = plane.geometry.attributes.position;
      const initial = positions.array.slice();
      plane.userData.move = (t: number) => {
        for (let i = 0; i < positions.count; i++) {
          const x = initial[3 * i],
            y = initial[3 * i + 1];
          if (y > 1) continue;
          const wind =
            Math.sin(x * 3 - t * 2.5) + 0.55 * Math.sin(x * 5 - t * 3.6);
          positions.setX(
            i,
            x +
              wind *
                (0.014 + 0.023 * Math.exp(-((y + 3.2) ** 2) * 4)) *
                Math.max(0, 1 - (x / (5 * aspect)) ** 8),
          );
        }
        positions.needsUpdate = true;
      };
    }
    if (name === "clouds" || name === "lake") {
      map.wrapS = T.RepeatWrapping;
      plane.userData.move = (t: number) => {
        map.offset.x = name === "lake" ? 0.015 * Math.sin(t * 1.37) : t * 0.009;
      };
    }
    plane.renderOrder = layers.length;
    group.add(plane);
  }
  function dot(x: number, y: number, k: number, a = 1, b = 1) {
    c.fillStyle = colors[k];
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(a), Math.ceil(b));
  }
  function line(
    x: number,
    y: number,
    X: number,
    Y: number,
    k: number,
    size = 1,
  ) {
    const steps = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))) || 1;
    for (let j = 0; j <= steps; j++)
      dot(x + ((X - x) * j) / steps, y + ((Y - y) * j) / steps, k, size, size);
  }
  function disk(x: number, y: number, r: number, k: number) {
    for (let j = -r; j <= r; j++) {
      const a = Math.round(Math.sqrt(r * r - j * j));
      dot(x - a, y + j, k, 2 * a + 1);
    }
  }
  layer(-6);
  dot(0, 0, 2, w, h);
  for (let y = 0; y < 250; y++)
    for (let x = 0; x < w; x++) {
      if (((x + y) % 2 === 0 && y > 40 + rand() * 90) || y > 132 + rand() * 65)
        dot(x, y, 1);
    }
  dot(0, 250, 1, w, 210);
  disk(w * 0.73, 222, 65, 0);
  layer(-5.9, "clouds");
  for (let i = 0; i < 28; i++) {
    const x = rand() * w,
      y = 55 + rand() * 177;
    if (x > w * 0.16 && x < w * 0.84 && y < 175) continue;
    for (let j = 0; j < 14; j++) {
      const r = rand() * 12;
      dot(x + rand() * 65, y - r * 0.5, 0, r * 3 + 7, 1 + rand() * r * 0.5);
    }
  }
  // Jagged ridgelines with strata, scree and tree lines.
  function noise(x: number, s: number) {
    let v = 0;
    for (let j = 1; j < 40; j *= 2)
      v +=
        (Math.sin((x * j) / s + j * 7.1 + Math.sin(((x * j) / s) * 0.43)) * s) /
        (j * 4);
    return v;
  }
  function pine(x: number, y: number, size: number, k: number) {
    dot(x, y - size, k, Math.max(1, size / 32), size + 1);
    for (let j = 1; j < size * 0.9; j++) {
      const a =
        j * (0.1 + rand() * 0.105) * (1 - 0.32 * Math.cos((j * 32) / size));
      for (const d of [-1, 1])
        line(
          x,
          y - size + j,
          x + d * a,
          y - size + j + a * 0.45,
          k,
          Math.max(1, size / 65),
        );
      if (size > 23 && rand() < 0.65)
        dot(
          x + (x > w / 2 ? -1 : 1) * a,
          y - size + j + a * 0.42,
          k - 1,
          rand() * 2 + 1,
        );
    }
  }
  const ridges: number[][] = [];
  for (let i = 0; i < 4; i++) {
    ridges.push([]);
    layer(-4 + i * 1.65);
    let slope = 0;
    for (let x = 0; x < w; x++) {
      const u = x / w,
        s = Math.abs(u - 0.5);
      const y = Math.floor(
        263 +
          30 * i -
          s * (106 + i * 20) +
          noise(x + i * 124, 52 - i * 7) +
          8 * Math.sin(u * 18 + i) +
          rand() * 2,
      );
      ridges[i].push(5 - y / 46);
      const k = 3 + i;
      slope += (y - (263 + 30 * i - s * (106 + i * 20)) - slope) * 0.08;
      dot(x, y, k, 1, h - y);
      for (let j = 0; j < 65; j++) {
        const detail = noise(x + j * (u < 0.5 ? -0.65 : 0.65), 13);
        if ((x + j) % 2 === 0 && detail + slope * 0.22 > j * 0.12 - 2)
          dot(x, y + j, k + 1);
        if (detail > 3 && j < 22) dot(x, y + j, k + 1);
      }
      if (i > 0 && rand() < 0.47)
        pine(x, y + 4, rand() * (i * i * 2) + 4, k + 1);
    }
  }
  layer(1.4, "lake");
  dot(0, 340, 3, w, 120);
  for (let i = 0; i < w; i++)
    dot(rand() * w, 340 + rand() * 80, rand() < 0.4 ? 1 : 4, rand() * 18);
  for (let i = 0; i < 2; i++) {
    layer(2.1 + i * 1.4);
    for (let x = 0; x < w; x++) {
      const u = x / w,
        y =
          386 +
          i * 58 -
          Math.abs(u - 0.53) * 174 +
          noise(x + 301 * i, 34) +
          10 * Math.sin(10 * u + i);
      dot(x, y, 8 + i, 1, h - y);
      if (rand() < 0.21)
        pine(x, y + 4, 7 + rand() * Math.abs(u - 0.53) * 122, 8 + i);
    }
  }
  layer(4, "wires");
  // Power line receding into the valley
  const poles = [
    [0.12, aspect < 1 ? 209 : 165, aspect < 1 ? 0.63 : 1],
    [0.29, 284, 0.5],
    [0.394, 334, 0.235],
    [0.459, 359, 0.12],
  ];
  poles.forEach(([u, y, s], i) => {
    const x = u * w;
    line(x, y, x - 4 * s, y + 228 * s, 10, 5 * s);
    for (const t of [8, 25]) {
      dot(x - 23 * s, y + t * s, 10, 49 * s, 3 * s);
      for (const dir of [-1, 1]) {
        line(x, y + (t + 13) * s, x + dir * 16 * s, y + t * s, 10, s);
        for (const a of [12, 21]) {
          const start = x + a * dir * s,
            top = y + (t - 4) * s;
          dot(start, top, 10, s * 2, s * 5);
          dot(start - s, top + s, 10, s * 4, s);
          const [v, Y, S] = poles[i + 1] || [0.51, 379, 0];
          for (let j = 0; j <= (v - u) * w; j++) {
            const f = j / ((v - u) * w);
            const end = v * w + a * dir * S;
            const g = (j + 1) / ((v - u) * w);
            const drop = (q: number) =>
              top + (Y + (t - 4) * S - top) * q + q * (1 - q) * 105 * s;
            line(
              start + (end - start) * f,
              drop(f),
              start + (end - start) * g,
              drop(g),
              9,
            );
          }
          if (!i)
            line(
              start,
              top,
              -2,
              top - (aspect < 1 ? 15 : 42) - dir * a * 0.85,
              9,
            );
        }
      }
    }
    dot(x - 5 * s, y + 39 * s, 9, 9 * s, 17 * s);
    dot(x + 9 * s, y + 28 * s, 9, 6 * s, 13 * s);
  });
  layer(4.2, "birds");
  const air = c,
    flock = group.children.at(-1) as T.Mesh<
      T.PlaneGeometry,
      T.MeshBasicMaterial
    >;
  const birds = Array.from({ length: 10 }, () => [
    w * (0.62 + rand() * 0.21),
    191 + rand() * 32,
  ]);
  function fly(t: number) {
    air.clearRect(0, 0, w, h);
    air.fillStyle = colors[8];
    birds.forEach(([x, y], i) => {
      const u = Math.floor(((x + t * 14) % (w + 14)) - 7),
        v = Math.floor(y + 5 * Math.sin(t * 0.95 + i));
      for (let dx = -3; dx <= 3; dx++) {
        air.fillRect(
          u + dx,
          v +
            Math.round(
              Math.abs(dx) * 0.77 * Math.sin(5 * t + i * 0.8) -
                Math.sin(Math.abs(dx)),
            ),
          1,
          1,
        );
      }
    });
    flock.material.map!.needsUpdate = true;
  }
  flock.userData.move = fly;
  fly(0);
  // A short commuter train crosses the valley on a steel trestle.
  layer(4.4, "bridge");
  const rail = aspect < 1 ? 358 : 350;
  dot(0, rail, 9, w, 4);
  dot(0, rail + 1, 6, w, 1);
  for (let x = 0; x < w; x += 32) {
    line(x, rail + 4, x + 16, rail + 14, 9, 2);
    line(x + 16, rail + 14, x + 32, rail + 4, 9, 2);
    dot(x, rail + 14, 10, 32, 2);
    if (x % 96 === 0) {
      dot(x - 3, rail + 16, 9, 9, 95);
      dot(x - 5, rail + 15, 9, 13, 6);
      dot(x - 3, rail + 21, 7, 2, 90);
    }
  }
  layer(4.6, "train");
  const length = Math.min(77, Math.floor(w * 0.23));
  for (let n = 0; n < 3; n++) {
    const x = n * (length + 2),
      y = rail - 23;
    dot(x + 3, y - 2, 9, length - 6, 2);
    dot(x + 8, y - 4, 7, 16, 2);
    dot(x + length - 27, y - 4, 7, 14, 2);
    dot(x, y, 10, length, 20);
    dot(x + 1, y, 2, length - 2, 17);
    dot(x + 1, y + 11, 7, length - 2, 4);
    dot(x + 1, y + 11, 11, length - 2, 1);
    for (let i = 4; i < length - 6; i += 9) {
      dot(x + i, y + 2, 9, 7, 7);
      dot(x + i + 1, y + 3, 6, 5, 2);
      dot(x + i + 1, y + 6, 8, 2, 3);
    }
    for (const d of [3, length - 11]) {
      dot(x + d, y + 1, 5, 8, 16);
      dot(x + d + 1, y + 2, 10, 6, 8);
      dot(x + d + 4, y + 1, 4, 1, 16);
      dot(x + d, y + 20, 10, 9, 3);
    }
    if (n === 2) {
      dot(x + length - 6, y + 1, 9, 6, 10);
      dot(x + length - 3, y + 12, 0, 4, 2);
    }
    if (n < 2) dot(x + length, y + 5, 10, 2, 13);
  }
  const train = group.children[group.children.length - 1];
  train.userData.move = (_time: number, travel: number) => {
    train.position.x =
      (0.67 - (1.5 * (length + 2)) / w + travel * 1.25) * 10 * aspect;
  };
  layer(5, "grass");
  for (let i = 0; i < 32; i++) {
    const side = i % 2;
    pine(
      (side ? 1 : -1) * rand() * w * 0.21 + (side ? 0 : w),
      420,
      70 + rand() * Math.max(18, 180 - i * 5),
      10,
    );
  }
  for (let x = 0; x < w; x++) {
    const y = 414 - Math.abs(x / w - 0.46) * 89 + noise(x, 23);
    dot(x, y, 10, 1, h - y);
    for (let j = 0; j < 4; j++) {
      const a = x + rand() * 12 - 6,
        b = y - rand() * 17;
      line(x, y + 1, a, b, rand() < 0.24 ? 7 : 10);
      if (rand() < 0.095) dot(a, b, rand() < 0.5 ? 11 : 2, 2, 2);
    }
  }
  // Connect each sampled mountain profile to the next in world space.
  const lines: number[] = [];
  function ridge(x: number, j: number) {
    const i = Math.floor(j / 20),
      f = j / 20 - i;
    const y = T.MathUtils.lerp(ridges[i][x], ridges[i + 1][x], f);
    return [
      (x / w - 0.5) * aspect * 10,
      y - 0.32 * Math.sin(f * Math.PI),
      -4 + j * 0.0825,
    ];
  }
  for (let j = 0; j < 59; j++)
    for (let x = 0; x < w - 4; x += 4) {
      const point = ridge(x, j);
      lines.push(...point, ...ridge(x + 4, j));
      if (x % 16 === 0) lines.push(...point, ...ridge(x, j + 1));
    }
  const grid = new T.BufferGeometry();
  grid.setAttribute("position", new T.Float32BufferAttribute(lines, 3));
  const contour = new T.LineSegments(
    grid,
    new T.LineBasicMaterial({
      color: 0xbaff85,
      transparent: true,
      depthTest: false,
    }),
  );
  contour.renderOrder = 20;
  group.add(contour);
  return { group, layers };
}
