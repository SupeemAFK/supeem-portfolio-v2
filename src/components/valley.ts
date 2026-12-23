import { random } from "./landscape";

// A 200 by 112 pixel stage. Coordinates and velocities are in sprite pixels and seconds.
const palette = [
  "#091710",
  "#112c23",
  "#1d4334",
  "#315e47",
  "#4c815d",
  "#78a977",
  "#accf96",
  "#e3eed1",
  "#beff78",
  "#ffce83",
  "#e88b61",
  "#82daca",
];
const { sin, cos, round, PI, hypot } = Math;
const clamp = (x: number, min: number, max: number) =>
  Math.max(min, Math.min(max, x));
type Input = {
  x: number;
  y: number;
  down: boolean;
  stamp: number;
  hitX: number;
  hitY: number;
};
export function valley(el: HTMLElement, id: string, p: Input) {
  const canvas = document.createElement("canvas");
  el.append(canvas);
  const c = canvas.getContext("2d")!;
  const rand = random(427);
  const hint = el.dataset.hint!;
  function dot(x: number, y: number, k: number, w = 1, h = 1) {
    c.fillStyle = palette[k];
    c.fillRect(round(x), round(y), round(w), round(h));
  }
  function line(x: number, y: number, u: number, v: number, k: number, s = 1) {
    const n = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))),
    );
    for (let j = 0; j <= n; j++)
      dot(x + ((u - x) * j) / n, y + ((v - y) * j) / n, k, s, s);
  }
  function disc(x: number, y: number, r: number, k: number) {
    for (let i = -r; i <= r; i++) {
      const w = Math.floor(Math.sqrt(r * r - i * i));
      dot(x - w, y + i, k, w * 2 + 1);
    }
  }
  function pine(x: number, y: number, h: number, k: number) {
    dot(x, y - h, k, 1, h);
    for (let i = 2; i < h - 2; i++) {
      const w = Math.floor((i % 6) * 0.52 + i * 0.14);
      dot(x - w, y - h + i, k, w * 2 + 1);
      if (i % 6 > 2) dot(x - w, y - h + i, k + 1, Math.ceil(w * 0.6));
    }
  }
  // Timber framing, shaded gable and a long roof seen slightly from the side.
  function mill() {
    dot(46, 48, 0, 53, 30);
    dot(48, 50, 3, 25, 24);
    dot(75, 51, 2, 22, 24);
    for (let y = 52; y < 75; y += 4) dot(48, y, 2, 25);
    for (let j = 0; j < 22; j++) {
      const half = round(j * 0.8);
      dot(60 - half, 29 + j, 2, half * 2 + 1);
      dot(60 + half, 29 + j, 3, 31 + round(j * 0.27));
      dot(59 - half, 29 + j, 6, 2);
      dot(61 + half, 29 + j, 0, 2);
      if (j % 4 === 0) dot(64 + half, 29 + j, 4, 29);
    }
    dot(58, 28, 5, 35, 2);
    dot(41, 50, 0, 39, 2);
    dot(79, 50, 4, 37, 2);
    dot(57, 40, 9, 7, 7);
    dot(60, 40, 1, 1, 7);
    dot(57, 43, 1, 7);
    for (const x of [50, 64, 79]) {
      dot(x - 1, 56, 0, 10, 13);
      dot(x, 57, 10, 8, 11);
      dot(x, 57, 9, 8, 8);
      dot(x + 3, 57, 1, 1, 11);
      dot(x, 61, 1, 8);
    }
    dot(40, 71, 4, 52, 2);
    dot(38, 73, 0, 58, 4);
    for (let x = 39; x < 86; x += 11) dot(x, 67, 0, 2, 10);
    dot(38, 68, 1, 51);
  }
  function train(x: number, y: number, k: number) {
    for (let i = 0; i < 2; i++) {
      const a = x - 24 * i;
      dot(a - 21, y - 10, 0, 23, 11);
      dot(a - 20, y - 11, 5, 19, 2);
      dot(a - 21, y - 9, 7, 22, 8);
      dot(a - 21, y - 4, k, 22, 2);
      for (let j = 0; j < 5; j++) dot(a - 20 + j * 4, y - 8, 3, 3, 3);
      dot(a - 3, y - 8, 1, 3, 7);
      dot(a - 2, y - 7, 6, 1, 3);
      for (const j of [-18, -5]) disc(a + j, y, 1, 0);
    }
    dot(x + 1, y - 4, 9, 2, 2);
  }
  function bridge(y: number) {
    for (let i = 12; i < 190; i += 22) {
      line(i, y + 2, i + 11, y + 10, 3);
      line(i + 11, y + 10, i + 22, y + 2, 3);
      dot(i, y + 2, 2, 3, 15);
    }
    dot(9, y + 10, 2, 188, 2);
    dot(6, y + 1, 1, 192, 2);
    dot(6, y, 6, 192);
  }
  // Prepaint the ridges once. The silhouettes have different elevations at each stop.
  const hills = document.createElement("canvas");
  hills.width = canvas.width = 200;
  hills.height = canvas.height = 112;
  const ground = id === "infra" ? 80 : id === "fullstack" ? 87 : 91;
  const moon = id === "comcamp36" ? 64 : 149;
  if (id === "edumotion") {
    // A small patch of grass under the motion study.
    for (let x = 24; x < 176; x++) {
      const depth = round(11 * (1 - ((x - 100) / 76) ** 2));
      dot(x, 91 - depth * 0.38, 2, 1, depth);
      if (rand() < 0.35) dot(x, 89 - depth * 0.38, 4, 1, 3);
    }
    for (const x of [43, 53, 61, 141, 147, 164]) {
      const y = round(75 + rand() * 12);
      line(x, 91, x - 2, y, 4);
      dot(x - 3, y, 9, 3, 2);
    }
  } else if (id === "infra") {
    disc(148, 29, 10, 7);
    for (let l = 0; l < 2; l++)
      for (let x = 0; x < 200; x++) {
        const y = round(
          44 + 13 * l + 9 * sin(0.046 * x + l * 3) + 3 * cos(0.09 * x),
        );
        dot(x, y, l ? 1 : 2, 1, 77 - y);
      }
    for (const x of [6, 14, 22, 31, 40, 122, 129, 170, 181, 192, 198])
      pine(x, 76, round(15 + rand() * 26), 1);
    mill();
  } else if (id === "quevo") {
    for (let i = 0; i < 200; i++) {
      const h = round(8 + 6 * sin(i * 0.1) + rand() * 5);
      dot(i, 8, 2, 1, h);
      dot(i, 8 + h, 3, 1, 2);
      dot(i, 100 - h, 2, 1, h);
      if (i % 27 === 0) dot(i, 100 - h - 6, 11, 2, 6);
    }
    for (let x = 10; x < 200; x += 44) {
      dot(x, 14, 1, 6, 81);
      line(x, 33, x + 15, 18, 3, 3);
      dot(x + 6, 17, 0, 1, 10);
      dot(x + 4, 26, 9, 5, 5);
    }
    dot(6, 16, 4, 188, 3);
  } else if (id === "opsta") {
    for (let x = 2; x < 192; x += 12) {
      const y = round(42 + 12 * cos(x * 0.06) + rand() * 12);
      dot(x, y, 2, 11, 92 - y);
      dot(x + 6, y - 6, 4, 1, 6);
      for (let j = y + 2; j < 87; j += 4)
        for (let k = 1; k <= 8; k += 3)
          if (rand() > 0.4) dot(x + k, j, rand() > 0.88 ? 9 : 4, 2, 2);
    }
    dot(5, 91, 4, 190, 2);
  } else {
    if (id !== "fullstack") {
      disc(moon, 34, 16, 6);
      disc(moon - 1, 33, 15, 7);
    } else {
      for (let i = 0; i < 6; i++)
        dot(rand() * 180, 18 + rand() * 15, 5, 13 + rand() * 17, 2);
    }
    for (let l = 0; l < 3; l++)
      for (let i = 0; i < 200; i++) {
        const y = round(
          ground -
            43 +
            l * 14 +
            sin(i * 0.061 + l + moon) * 8 +
            sin(i * 0.12) * 3 +
            rand() * 3,
        );
        dot(i, y, 3 - l, 1, ground - y + 2);
        for (let j = 0; j < 5; j++) if (rand() > 0.51) dot(i, y + j, 4 - l);
        if (l === 2 && rand() < 0.29) pine(i, y + 4, 8 + round(rand() * 14), 1);
      }
    for (const x of [10, 18, 29, 175, 182, 194])
      pine(x, ground + 2, round(21 + rand() * 24), 2);
    for (let x = 0; x < 200; x++) {
      const depth = Math.min(13, Math.min(x, 200 - x) * 0.4) + rand() * 3;
      for (let j = 0; j < depth; j++)
        dot(x, ground + j, j < 2 ? 5 : j < 5 ? 3 : rand() < 0.85 ? 1 : 2);
    }
  }
  hills.getContext("2d")!.drawImage(canvas, 0, 0);
  const tasks = Array.from({ length: 28 }, (_, i) => ({
    x: 22 + 26 * Math.floor(i / 4),
    y: 0,
    vx: 0,
    vy: 0,
  }));
  const flies = Array.from({ length: 135 }, () => ({
    x: rand() * 164 + 18,
    y: rand() * 65 + 15,
    vx: 0,
    vy: 0,
  }));
  const links = Array.from({ length: 11 }, (_, i) => ({
    x: 100 + (i - 6) * 3,
    y: 18 + i * 3,
    ox: 100 + (i - 6) * 3,
    oy: 18 + i * 3,
  }));
  const waves = new Float32Array(200),
    velocity = new Float32Array(200);
  let last = 0,
    stamp = -100,
    offline = -1,
    minutes = 20,
    spin = 0,
    angle = 0,
    backlog = 0,
    age = 10,
    lane = 0,
    grab = -1,
    cart = 0,
    speed = 0;
  let mx = 0,
    my = 0,
    prevX = 0,
    prevY = 0;
  return (t: number, entry: number, still: boolean) => {
    const dt = clamp(t - last, 0, 0.055);
    last = t;
    const scale = Math.min(el.clientWidth / 200, el.clientHeight / 112);
    const px = (x: number) => 100 + (x - el.clientWidth / 2) / scale;
    const py = (y: number) => 56 + (y - el.clientHeight / 2) / scale;
    const click = p.stamp !== stamp;
    stamp = p.stamp;
    prevX = mx;
    prevY = my;
    mx = px(p.x);
    my = py(p.y);
    const held = p.down && mx >= 0 && mx <= 200;
    const hit = px(p.hitX);
    const dx = clamp(mx - prevX, -15, 15),
      dy = clamp(my - prevY, -15, 15);
    let caption = hint;
    c.clearRect(0, 0, 200, 112);
    c.save();
    c.translate(0, round((1 - entry) * 24));
    c.drawImage(hills, 0, 0);
    if (id === "opsta") {
      if (click) {
        const pick = clamp(round((hit - 22) / 26), 0, 6);
        offline = offline === pick ? -1 : pick;
      }
      if (offline >= 0)
        caption = `Rack ${offline + 1} offline. 28 simulated jobs on six racks`;
      else if (stamp >= 0) caption = "All seven racks online";
      const roofs: number[] = [];
      for (let i = 0; i < 7; i++) {
        const x = 22 + i * 26,
          off = i === offline;
        const focus = Math.abs(mx - x) < 13 && my > 25 && my < 98;
        const preview = stamp < 0 && !still && i === 3 && (mx < 0 || mx > 200);
        const lift = focus ? 5 : preview ? 3 * (1 - Math.cos(t * 2.4)) : 0;
        const y = round(
          47 - lift + Math.abs(i - 3) * 5 + (1 - entry) * 22 + (off ? 18 : 0),
        );
        roofs.push(y);
        dot(x - 10, y, 0, 21, 92 - y);
        dot(x - 9, y, 3, 18, 90 - y);
        for (let j = y + 4; j < 86; j += 6) {
          dot(x - 8, j, 1, 16, 5);
          dot(x - 6, j + 1, off ? 2 : 5, 7, 2);
          dot(x + 4, j + 1, off ? 10 : 8, 2, 2);
        }
        dot(x - 11, y, focus || preview ? 8 : off ? 3 : 6, 23, 3);
        if (focus) {
          dot(x - 11, y + 3, 8, 1, 88 - y);
          dot(x + 11, y + 3, 8, 1, 88 - y);
        }
        dot(x - 9, 90, 2, 19, 3);
        if (off) {
          line(x - 3, y - 8, x + 3, y - 2, 10, 2);
          line(x + 3, y - 8, x - 3, y - 2, 10, 2);
        }
      }
      const slots = Array(7).fill(0);
      tasks.forEach((a, i) => {
        const home = i >> 2,
          target = home === offline ? (home + 1 + (i % 4)) % 7 : home;
        const j = slots[target]++,
          x = 22 + 26 * target + ((j % 3) - 1) * 6,
          y = roofs[target] - 4 - 6 * Math.floor(j / 3);
        if (click && Math.abs(a.x - x) > 10) a.vy = -160;
        if (still) {
          a.x = x;
          a.y = y;
        } else
          for (let n = 0; n < 4; n++) {
            const h = dt / 4;
            a.vx += ((x - a.x) * 75 - 12 * a.vx) * h;
            a.x += a.vx * h;
            a.vy += 410 * h;
            a.y += a.vy * h;
            if (a.y > y) {
              a.y = y;
              a.vy = -Math.abs(a.vy) * 0.47;
            }
          }
        dot(a.x - 2, a.y - 2, 3, 5, 5);
        dot(a.x - 2, a.y - 2, 8, 4, 4);
        dot(a.x - 2, a.y - 2, 7, 2);
      });
    } else if (id === "fullstack") {
      if (click) {
        minutes = still ? 8 : 0;
        spin = 4;
      }
      if (held && Math.abs(hit - mx) > 2) {
        minutes = clamp((mx - 42) / 7, 0, 20);
        spin = clamp(dx * 0.45, -15, 18);
      } else if (stamp >= 0) {
        spin += (4 - spin) * (1 - Math.exp(-3 * dt));
        minutes = clamp(minutes + dt * spin, 0, 20);
      } else minutes = entry * 20;
      [8, 20].forEach((duration, i) => {
        const y = 47 + i * 36;
        bridge(y);
        dot(182, y - 20, 1, 2, 20);
        dot(180, y - 20, 0, 6, 9);
        disc(182, y - 17, 1, minutes >= duration ? 8 : 10);
        train(48 + Math.min(1, minutes / duration) * 128, y - 1, i ? 10 : 8);
      });
      if (stamp >= 0 && minutes < 20)
        caption = `Copier ${minutes >= 8 ? "done" : Math.floor(minutes) + "/8"}. FreeMarker ${Math.floor(minutes)}/20 min`;
    } else if (id === "infra") {
      const blocked = held || click;
      backlog = still
        ? blocked
          ? 50
          : 0
        : clamp(backlog + dt * (blocked ? 50 : -85), 0, 500);
      if (backlog)
        caption = `${blocked ? "Stalled" : "Catching up"}. ${Math.ceil(backlog)} queued in simulation`;
      const surface = 75 - Math.min(18, backlog * 0.12);
      const splash = clamp(round(mx), 1, 198);
      if (held) velocity[splash] += dy * 2;
      if (click || (!blocked && backlog > 0)) velocity[103] += click ? 60 : 7;
      for (let n = 0; n < 5; n++) {
        for (let i = 1; i < 199; i++)
          velocity[i] +=
            (((waves[i - 1] + waves[i + 1] - 2 * waves[i]) * 3700 -
              20 * waves[i] -
              3 * velocity[i]) *
              dt) /
            5;
        for (let i = 1; i < 199; i++) waves[i] += (velocity[i] * dt) / 5;
      }
      spin +=
        ((blocked ? 0 : backlog ? 2.4 : 0.68) - spin) * (1 - Math.exp(-dt * 7));
      angle += spin * dt;
      // The wheel passes behind the waterline as the backlog rises.
      for (let i = 0; i < 8; i++) {
        const a = angle + (i * PI) / 4;
        const x = 105 + 17 * cos(a),
          y = 61 + 17 * sin(a);
        line(105, 61, x, y, 0, 2);
        line(x, y, 105 + 17 * cos(a + PI / 4), 61 + 17 * sin(a + PI / 4), 0, 3);
        line(x, y, 105 + 17 * cos(a + PI / 4), 61 + 17 * sin(a + PI / 4), 5);
        line(
          x - 3 * sin(a),
          y + 3 * cos(a),
          x + 3 * sin(a),
          y - 3 * cos(a),
          3,
          2,
        );
      }
      disc(106, 62, 4, 0);
      disc(106, 62, 2, blocked ? 10 : 6);
      for (let x = 0; x < 200; x++) {
        const y = round(
          surface + clamp(waves[x], -10, 10) + 0.48 * sin(x * 0.25 + t * 2),
        );
        const bottom = round(103 - 18 * ((x - 100) / 100) ** 2);
        dot(x, y, 1, 1, bottom - y);
        if (sin(x * 0.31 + t * 2) > 0.25) dot(x, y, 4);
        for (let j = y + 2; j < bottom; j += 3) {
          const ripple = sin(j * 16 + t * 1.7) * 4,
            rx = x + ripple;
          if (Math.abs(rx - 148) < 8 - (j - y) * 0.19) dot(x, j, j % 2 ? 6 : 5);
          else if (rx > 49 && rx < 73 && rx % 14 < 6 && j - y < 16)
            dot(x, j, j % 2 ? 9 : 4);
          else if (sin(x * 0.22 + j * 2 + t) > 0.83) dot(x, j, 2);
        }
      }
      for (let i = 0; i < 9; i++) {
        const f = (angle * 0.8 + i * 0.31) % 1;
        dot(120 + f * 11, surface - 14 * f * (1 - f), 6, 2);
      }
    } else if (id === "comcamp36") {
      for (const [x, y] of [
        [40, 86],
        [144, 83],
        [165, 92],
      ]) {
        for (let j = 0; j < 25; j++) {
          dot(x - j, y - 24 + j, 5, 2 * j + 1);
          dot(x - j, y - 24 + j, 7, j);
          dot(x - j / 2, y - 24 + j, 3, j);
          if (j > 8) dot(x - j / 3, y - 24 + j, 1, (2 * j) / 3);
        }
        line(x - 3, y - 29, x + 22, y, 6);
      }
      for (let j = 0; j < 15; j++) {
        const x = 98 + sin(t * 5 + j * 0.4) * j * 0.25;
        dot(x - 9 + j * 0.5, 88 - j, 10, 18 - j);
        dot(x - 5 + j * 0.3, 88 - j, 9, 10 - j * 0.6);
      }
      let count = 0;
      flies.forEach((a, i) => {
        const x = held ? mx : 100 + sin(i * 11 + t * 0.55) * 76,
          y = held ? my : 46 + cos(i * 17 + t * 0.85) * 30;
        for (let n = 0; n < 3; n++) {
          const h = dt / 3;
          a.vx += ((x - a.x) * (held ? 29 : 2) - a.vx * (held ? 3 : 1.3)) * h;
          a.vy += ((y - a.y) * (held ? 29 : 2) - a.vy * (held ? 3 : 1.3)) * h;
          a.x += a.vx * h;
          a.y += a.vy * h;
          if (a.x < 3 || a.x > 196) a.vx *= -0.65;
          if (a.y < 4 || a.y > 89) a.vy *= -0.65;
          a.x = clamp(a.x, 3, 196);
          a.y = clamp(a.y, 4, 89);
        }
        if (hypot(a.x - mx, a.y - my) < 20) count++;
        dot(a.x, a.y, sin(t * 4 + i) > 0 ? 8 : 5, i % 9 ? 1 : 2, i % 9 ? 1 : 2);
      });
      if (held) caption = `${count} fireflies gathered. Release to scatter`;
    } else if (id === "edumotion") {
      // Verlet puppet. Each constraint keeps a bone at its resting length.
      const bones = [
        [0, 1, 13],
        [1, 2, 20],
        [1, 3, 15],
        [3, 4, 14],
        [1, 5, 15],
        [5, 6, 14],
        [2, 7, 14],
        [7, 8, 14],
        [2, 9, 14],
        [9, 10, 14],
        [3, 5, 27],
        [7, 9, 15],
      ];
      if (click) {
        grab = 4;
        let nearest = Infinity;
        for (const i of [0, 4, 6, 8, 10]) {
          const d = hypot(links[i].x - hit, links[i].y - py(p.hitY));
          if (d < nearest) {
            nearest = d;
            grab = i;
          }
        }
      }
      if (!held) grab = -1;
      for (let n = 0; n < 4; n++) {
        links.forEach((a, i) => {
          const x = a.x,
            y = a.y;
          a.x += (x - a.ox) * 0.965;
          a.y += (y - a.oy) * 0.965 + dt * dt * 18;
          a.ox = x;
          a.oy = y;
          if (i === grab) {
            a.x = clamp(mx, 20, 180);
            a.y = clamp(my, 12, 94);
          }
        });
        for (let j = 0; j < 6; j++) {
          for (const [i, k, length] of bones) {
            const a = links[i],
              b = links[k],
              x = b.x - a.x,
              y = b.y - a.y;
            const d = (1 - length / (hypot(x, y) || 1)) * 0.5;
            if (i !== grab) {
              a.x += x * d;
              a.y += y * d;
            }
            if (k !== grab) {
              b.x -= x * d;
              b.y -= y * d;
            }
          }
          // Suspend the shoulders and guide the stance with elastic strings.
          for (const [i, x, y, pull] of [
            [0, 100, 22, 0.18],
            [2, 100, 55, 0.12],
            [4, 75, 46, 0.018],
            [6, 125, 32 + sin(t * 3) * 6, 0.018],
            [7, 92, 68, 0.12],
            [9, 108, 68, 0.12],
            [8, 88, 83, 0.14],
            [10, 112, 83, 0.14],
          ]) {
            if (i === grab) continue;
            links[i].x += (x - links[i].x) * pull;
            links[i].y += (y - links[i].y) * pull;
          }
        }
      }
      const hip = links[2],
        neck = links[1];
      // The tail follows the hip, while the scarf trails the head.
      for (let j = 0; j < 30; j++) {
        const a = j * 0.088;
        dot(
          hip.x - 4 - 10 * sin(a) - j * 0.54,
          hip.y + 6 - 9 * (1 - cos(a)) + 2 * sin(t * 2 + a),
          j > 23 ? 7 : 5,
          5,
          5,
        );
      }
      for (const [i, k] of bones.slice(1, 10)) {
        const a = links[i],
          b = links[k];
        line(a.x - 3, a.y - 3, b.x - 3, b.y - 3, 1, 8);
        line(a.x - 2, a.y - 2, b.x - 2, b.y - 2, 6, 6);
      }
      for (const i of [4, 6, 8, 10]) {
        const a = links[i];
        disc(a.x, a.y, 5, 1);
        disc(a.x, a.y, 4, i === grab ? 9 : 7);
      }
      for (let j = 0; j < 21; j++) {
        const x = neck.x + ((hip.x - neck.x) * j) / 20,
          w = 8 + round(3 * sin(j * 0.155));
        dot(x - w, neck.y + j, 5, w * 2);
        dot(x - w + 3, neck.y + j, 6, w * 2 - 4);
        if (j > 5) dot(x - 5, neck.y + j, 7, 11);
      }
      const { x, y } = links[0];
      for (let j = 0; j < 39; j++)
        dot(
          x - 6 - j,
          y + 12 + 3 * sin(j * 0.2 - t * 4) + j * 0.14,
          j % 14 < 3 ? 9 : 10,
          2,
          5,
        );
      dot(x - 11, y + 10, 10, 23, 6);
      dot(x - 9, y + 11, 9, 19, 2);
      for (const side of [-1, 1]) {
        for (let j = 0; j < 13; j++) {
          dot(x + side * 12 - j * 0.5, y - 16 + j, 6, j + 1);
          if (j > 3)
            dot(x + side * 12 - (j - 3) * 0.35, y - 16 + j, 10, (j - 3) * 0.7);
        }
      }
      for (let j = -10; j <= 11; j++) {
        const w = round(11 + 5 * Math.sqrt(1 - (j / 11) ** 2));
        dot(x - w, y + j, 6, 2 * w);
        dot(x - w + 2, y + j, j > 3 ? 7 : 6, 2 * w - 4);
      }
      for (const side of [-1, 1]) {
        dot(x + side * 7 - 1, y - 2, 0, 3, cos(t * 1.8) > 0.98 ? 1 : 5);
        dot(x + side * 11 - 2, y + 4, 10, 4, 2);
        dot(x + side * 3 - 1, y - 10, 5, 2, 4);
      }
      dot(x - 1, y + 3, 1, 3, 2);
      dot(x, y + 5, 1, 1, 2);
      dot(x - 3, y + 7, 1, 3);
      dot(x + 1, y + 7, 1, 3);
    } else {
      // A spring switch feeds one cart into the single-track section.
      if (click) {
        age = 0;
        lane = py(p.hitY) < 56 ? -1 : 1;
        cart = 0;
        speed = 0;
      }
      if (held && cart < 0.05) lane = my < 56 ? -1 : 1;
      else if (age < 3) {
        age += dt;
        speed += dt * (5.3 * (1 - cart) - 2.4 * speed);
        cart += dt * speed;
        if (still) {
          age = 1;
          cart = 1;
        }
      }
      const running = age < 3;
      if (running)
        caption =
          cart > 0.54
            ? `Ticket ${lane < 0 ? "A" : "B"} claimed. Other claim rejected`
            : "Two claims. One operator";
      for (const side of [-1, 1]) {
        const y = (x: number) =>
          58 + side * 23 * Math.max(0, 1 - (x / 107) ** 2);
        for (let x = 3; x < 196; x++) {
          dot(x, y(x), 1, 1, 6);
          if (x % 6 === 0) dot(x, y(x) - 1, 4, 2, 8);
          dot(x, y(x), 6);
          dot(x, y(x) + 5, 4);
        }
        const win = lane === side;
        if (held && win) line(14, y(15) - 21, 34, y(35) - 21, 8, 2);
        const f = running
          ? win
            ? cart
            : Math.min(0.44, cart) - Math.max(0, cart - 0.44) * 0.45
          : 0;
        const x = 25 + f * 135,
          v = y(x) - 2;
        dot(x - 10, v - 13, 0, 21, 14);
        dot(x - 9, v - 12, side < 0 ? 8 : 9, 19, 9);
        for (let j = -6; j <= 6; j += 12) {
          disc(x + j, y(x + j) - 2, 3, 0);
          disc(x + j, y(x + j) - 2, 1, 6);
        }
        dot(x - 10, v - 14, 7, 21, 2);
      }
      dot(118, 36, 0, 3, 22);
      dot(115, 29, 0, 9, 15);
      disc(119, 33, 2, running ? 8 : 3);
      disc(119, 40, 2, running ? 2 : 10);
    }
    c.restore();
    if (el.dataset.hint !== caption) el.dataset.hint = caption;
  };
}
