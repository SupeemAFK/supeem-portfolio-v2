import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { random } from "./landscape";

const tau = Math.PI * 2;
// A cel-shaded portrait, built from swept surfaces. All coordinates are local to the head.
export function spring() {
  const root = new T.Group(),
    head = new T.Group(),
    rand = random(821);
  root.add(head);
  const pieces: T.BufferGeometry[] = [];
  function patch(
    n: number,
    m: number,
    sample: (u: number, v: number) => number[],
  ) {
    const vertices = [],
      colors = [],
      faces = [],
      c = new T.Color();
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const [x, y, z, color] = sample(i / n, j / m);
        vertices.push(x, y, z);
        c.setHex(color);
        colors.push(c.r, c.g, c.b);
        const k = j * (n + 1) + i;
        if (i * j) faces.push(k - n - 2, k - n - 1, k, k, k - 1, k - n - 2);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setIndex(faces);
    pieces.push(g);
  }
  function finish(group: T.Group) {
    const mesh = new T.Mesh(
      mergeGeometries(pieces.splice(0)),
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    );
    group.add(mesh);
  }
  function oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    angle = 0,
  ) {
    patch(12, 8, (u, v) => {
      const a = w * Math.cos(u * tau) * Math.sin(v * Math.PI),
        b = h * Math.cos(v * Math.PI);
      return [
        x + a * Math.cos(angle) - b * Math.sin(angle),
        y + a * Math.sin(angle) + b * Math.cos(angle),
        z + d * Math.sin(u * tau) * Math.sin(v * Math.PI),
        color,
      ];
    });
  }
  function lock(
    coords: number[][],
    width: number,
    color: number,
    shine = 0,
    tip = 0,
  ) {
    const path = new T.CatmullRomCurve3(coords.map((p) => new T.Vector3(...p)));
    patch(12, 24, (u, v) => {
      const p = path.getPoint(v),
        r =
          width *
          (tip +
            (1 - tip) * Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * v)), 0.62));
      const side = Math.cos(u * tau);
      return [
        p.x + r * side,
        p.y,
        p.z + r * 0.48 * Math.sin(u * tau),
        shine && v > 0.32 + 0.04 * side && v < 0.41 + 0.03 * side && side < 0.55
          ? shine
          : color,
      ];
    });
  }
  const ink = 0x142739,
    teal = 0x28535b,
    fern = 0x427b72,
    light = 0x93c9a1;
  // Rounded skull, narrowing to the jaw. Cheeks and lashes follow the face surface.
  const radius = (y: number) => Math.sqrt(Math.max(0, 1 - (y / 1.78) ** 2));
  const jaw = (y: number) =>
    1.52 * radius(y) * (1 + Math.min(0, y + 0.6) * 0.27);
  const skin = (x: number, y: number) =>
    1.42 * radius(y) * Math.sqrt(Math.max(0, 1 - (x / jaw(y)) ** 2));
  patch(112, 80, (u, v) => {
    const y = (v - 0.5) * 3.56,
      a = (u - 0.5) * tau,
      x = Math.sin(a) * jaw(y);
    const cheek = Math.hypot((Math.abs(x) - 0.85) * 0.63, y + 0.68);
    const nose = 0.145 * Math.exp(-x * x * 55 - (y + 0.73) ** 2 * 17);
    return [
      x,
      y,
      Math.cos(a) * 1.42 * radius(y) + nose,
      cheek < 0.235 ? 0xffafa2 : x > 1.07 || y > 0.27 ? 0xf6b3a2 : 0xffe1bf,
    ];
  });
  for (const s of [-1, 1]) {
    oval(s * 1.38, -0.46, 0.04, 0.21, 0.34, 0.21, 0xf5af94);
    for (const brow of [false, true]) {
      patch(26, 2, (u, v) => {
        const x = s * (0.26 + u * 0.86),
          y =
            (brow
              ? 0.05 + 0.13 * Math.sin(u * Math.PI)
              : -0.39 - 0.123 * Math.sin(u * Math.PI) + 0.062 * u) +
            (v - 0.5) * (brow ? 0.03 : 0.098) * Math.sin(Math.PI * u);
        return [x, y, skin(x, y) + 0.018, brow ? teal : ink];
      });
    }
    for (let j = 0; j < 3; j++) {
      const x = s * (0.9 + j * 0.07),
        y = -0.41 + j * 0.04;
      lock(
        [
          [x, y, skin(x, y) + 0.04],
          [x + s * 0.15, y + 0.13, skin(x + s * 0.15, y + 0.13) + 0.04],
        ],
        0.026,
        ink,
      );
    }
    for (let j = 0; j < 5; j++) {
      const x = s * (0.66 + j * 0.083);
      oval(
        x,
        -0.68,
        skin(x, -0.68) + 0.016,
        0.012,
        0.066,
        0.014,
        0xe37c78,
        -0.5,
      );
    }
  }
  patch(24, 2, (u, v) => {
    const x = (u - 0.5) * 0.36,
      y = -1.09 + 0.035 * (2 * u - 1) ** 2 + v * 0.025;
    return [x, y, skin(x, y) + 0.025, 0xb56161];
  });
  // Hair cap and bob, with a long windward sweep.
  patch(88, 42, (u, v) => {
    const a = tau * u,
      angle = v * (1.39 + 1.55 * Math.min(1, (1 - Math.cos(a)) * 2.55));
    return [
      1.71 * Math.sin(a) * Math.sin(angle),
      2.01 * Math.cos(angle),
      1.63 * Math.cos(a) * Math.sin(angle),
      Math.cos(a) < 0 ? ink : teal,
    ];
  });
  for (let i = 0; i < 28; i++) {
    const a = 0.86 + (i * (tau - 1.72)) / 27,
      x = 1.62 * Math.sin(a),
      z = 1.54 * Math.cos(a);
    const length = 2.05 + rand() * 0.95;
    lock(
      [
        [x * 0.25, 1.9, z * 0.25],
        [x * 0.87, 1.1, z * 0.89],
        [x, 0.02, z],
        [x + 0.06, -1.4, z * 0.97],
        [x + 0.35 + rand() * 0.72, -length, z * 0.68],
      ],
      0.24 + rand() * 0.22,
      [teal, ink, fern, teal][i % 4],
      i % 3 ? fern : light,
    );
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.242,
      edge = Math.abs(i) / 5;
    const bottom = -0.2 + rand() * 0.26 - edge ** 7 * 0.98;
    lock(
      [
        [0.08 + x * 0.24, 1.97, 0.22],
        [x * 0.68, 1.58, 1.1 - edge * 0.18],
        [x, 0.85, 1.52 - x * x * 0.29],
        [x + 0.055, 0.34, 1.61 - x * x * 0.3],
        [x + 0.18, bottom, 1.58 - x * x * 0.28],
      ],
      0.228 + rand() * 0.07,
      i % 3 ? fern : teal,
      i % 2 ? light : 0x72ad8e,
    );
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = s * (1.22 + i * 0.115);
      lock(
        [
          [x * 0.47, 1.79, 0.71],
          [x * 0.97, 0.76, 1.13 - i * 0.1],
          [x, -0.45, 1.16 - i * 0.078],
          [x + 0.18, -1.8, 1.06],
          [x + 0.6 + rand(), -2.4 + rand() * 0.8, 0.7],
        ],
        i < 3 ? 0.165 : 0.039,
        i % 2 ? teal : fern,
        light,
      );
    }
  }
  function bloom(x: number, y: number, z: number, r: number, color: number) {
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5 + x;
      oval(
        x + Math.cos(a) * r * 0.56,
        y + Math.sin(a) * r * 0.56,
        z + Math.sin(a) * r * 0.18,
        r * 0.55,
        r * 0.37,
        r * 0.22,
        color,
        a,
      );
    }
    oval(x, y, z + r * 0.23, r * 0.28, r * 0.28, r * 0.21, 0xffcb59);
  }
  for (let i = 0; i < 6; i++)
    bloom(
      1.36 + rand() * 0.37,
      0.35 + rand() * 0.65,
      1.25,
      0.1 + rand() * 0.28,
      i % 2 ? 0xff9693 : 0xfff4ce,
    );
  finish(head);
  head.position.y = 0.82;
  const bouquet = new T.Group();
  root.add(bouquet);
  oval(0, -1.15, 0, 0.53, 1, 0.53, 0xefaa8f);
  oval(0, -2.96, 0, 2.05, 1.36, 0.89, 0x87ad90);
  for (let i = 0; i < 92; i++) {
    const x = (rand() - 0.5) * 4.8,
      y = -3.65 + rand() * 3.42 - Math.abs(x) * 0.22,
      z = 0.8 + rand() * 1.52;
    lock(
      [
        [x * 0.43, -4, z * 0.46],
        [x * 0.8, -3.1, z * 0.85],
        [x, y, z],
      ],
      0.019,
      fern,
      0,
      1,
    );
    oval(
      x * 0.86,
      y - 0.48,
      z - 0.03,
      0.11,
      0.48,
      0.073,
      i % 2 ? fern : light,
      (rand() - 0.5) * 2.6,
    );
    bloom(
      x,
      y,
      z,
      0.055 + rand() * 0.32,
      [0xf5888b, 0xffd6ac, 0xf6f6d4, 0xb7eb82, 0xffadb3][i % 5],
    );
  }
  finish(bouquet);
  const garden = new T.Group();
  root.add(garden);
  const flowers = [0xffadc1, 0xffffcf, 0xb7eb82].map((color) => {
    const flower = new T.Group();
    bloom(0, 0, 0, 0.27, color);
    finish(flower);
    return flower;
  });
  let previousTime = 0;
  let lastPlant = new T.Vector2(-100, -100);
  const petals = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({ color: 0xffb8a9 }),
    130,
  );
  root.add(petals);
  const dummy = new T.Object3D();
  return {
    root,
    plant(world: T.Vector3) {
      const point = root.worldToLocal(world);
      const here = new T.Vector2(point.x, point.y);
      if (lastPlant.distanceTo(here) < 0.45) return;
      lastPlant = here;
      const flower = flowers[Math.floor(rand() * flowers.length)].clone();
      flower.position.copy(point);
      flower.userData.anchor = point.x;
      flower.userData.velocity = 0;
      flower.rotation.z = rand() * tau;
      flower.scale.setScalar(0.5 + rand());
      if (garden.children.length >= 100) garden.remove(garden.children[0]);
      garden.add(flower);
    },
    move(t: number, orbit: number, gust = 0, windDirection = 0) {
      const dt = Math.min(0.05, Math.max(0, t - previousTime));
      previousTime = t;
      for (const flower of garden.children) {
        const f = flower.userData;
        const bend = flower.position.x - f.anchor;
        const wind = gust * windDirection * 85;
        f.velocity += (wind - 48 * bend - 5 * f.velocity) * dt;
        flower.position.x += f.velocity * dt;
        flower.rotation.z -= f.velocity * dt;
      }
      head.rotation.set(0.105 + 0.024 * Math.sin(t), -0.2, -0.135, "YXZ");
      bouquet.rotation.z = Math.sin(t * 0.65) * 0.025;
      root.rotation.y = orbit;
      for (let i = 0; i < petals.count; i++) {
        const f = (i * 0.618 + t * 0.052) % 1,
          a = i * 72 + t * 0.35;
        dummy.position.set(
          Math.cos(a) * (3 + (i % 6) + gust * 4) +
            f * 2 +
            gust * (windDirection < 0 ? -1 : 1) * 4 * f,
          5 - f * 10 + gust * Math.sin(a) * 2,
          Math.sin(a) * 4,
        );
        dummy.rotation.set(t + i, a, a + t);
        dummy.scale.set(0.13, 0.048, 0.027);
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    },
  };
}
