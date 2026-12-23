import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { random } from "./landscape";

const tau = 2 * Math.PI;
const lime = 0xc2ff86,
  pale = 0xb3ceae,
  jade = 0x628d71,
  dark = 0x183629;
export function system(index: number) {
  const root = new T.Group(),
    rand = random(340 + index);
  const parts: T.BufferGeometry[] = [],
    wires: number[] = [],
    dots: number[] = [];
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color = dark,
  ) {
    const g = new T.BoxGeometry(w, h, d).translate(x, y, z);
    const c = new T.Color(color),
      a = [];
    for (let i = 0; i < 24; i++) a.push(c.r, c.g, c.b);
    g.setAttribute("color", new T.Float32BufferAttribute(a, 3));
    parts.push(g);
  }
  function wire(...points: number[]) {
    for (let i = 3; i < points.length; i += 3)
      wires.push(...points.slice(i - 3, i + 3));
  }
  if (index === 1) {
    box(0, 0, 0, 3, 0.24, 3, jade);
    box(0, 0.23, 0, 2.55, 0.24, 2.55, dark);
    box(0, 0.38, 0, 1.9, 0.08, 1.9, pale);
    for (let i = -10; i <= 10; i += 2)
      for (const s of [-1, 1]) {
        box(s * 1.6, 0, i * 0.11, 0.25, 0.08, 0.04, lime);
        box(i * 0.11, 0, s * 1.6, 0.04, 0.08, 0.25, lime);
        wire(
          i * 0.11,
          0,
          s * 1.7,
          i * 0.11,
          0,
          s * 2,
          i * 0.2,
          0,
          s * 3.3,
          i * 0.2,
          0,
          s * 4.2,
        );
        wire(
          s * 1.7,
          0,
          i * 0.11,
          s * 2,
          0,
          i * 0.11,
          s * 3.3,
          0,
          i * 0.2,
          s * 4.2,
          0,
          i * 0.2,
        );
      }
  } else if (index === 8) {
    // Iterated affine maps grow a fern from the same point data as the queue.
    let x = 0,
      y = 0;
    for (let n = 0; n < 24000; n++) {
      const r = rand();
      if (r < 0.01) [x, y] = [0, 0.16 * y];
      else if (r < 0.86)
        [x, y] = [0.85 * x + 0.04 * y, -0.04 * x + 0.85 * y + 1.6];
      else if (r < 0.93)
        [x, y] = [0.2 * x - 0.26 * y, 0.23 * x + 0.22 * y + 1.6];
      else [x, y] = [-0.15 * x + 0.28 * y, 0.26 * x + 0.24 * y + 0.44];
      dots.push(
        x * 0.78 - 0.28,
        y * 0.78 - 3.88,
        0.21 * x * x + Math.sin(y) * 0.36,
      );
    }
  } else if (index === 2) {
    const racks: T.Mesh[] = [];
    const tasks: T.Mesh[] = [];
    const slots = new Array(7).fill(0);
    const cube = new T.BoxGeometry(0.18, 0.18, 0.18);
    const green = new T.MeshBasicMaterial({ color: lime });
    let offline = -1;
    for (let i = 0; i < 7; i++) {
      const x = i ? Math.sin((i * Math.PI) / 3) * 2.55 : 0,
        z = i ? Math.cos((i * Math.PI) / 3) * 2.55 : 0;
      wire(0, -1, 0, x, -1, z, x, 0, z);
      for (let j = 0; j < (i ? 6 : 10); j++) {
        const y = j * 0.32 - 1;
        box(x, y, z, 1.1, 0.28, 1.25, j % 2 ? jade : dark);
        box(x, y, z + 0.63, 1, 0.18, 0.02, dark);
        box(
          x + 0.34,
          y,
          z + 0.65,
          0.09,
          0.06,
          0.05,
          rand() < 0.5 ? lime : pale,
        );
        for (let k = 0; k < 6; k++)
          box(x - 0.4 + k * 0.09, y, z + 0.65, 0.04, 0.1, 0.03, jade);
      }

      const rack = new T.Mesh(
        mergeGeometries(parts.splice(0)),
        new T.MeshLambertMaterial({ vertexColors: true }),
      );
      rack.position.set(x, 0, z);
      rack.geometry.translate(-x, 0, -z);
      racks.push(rack);
      root.add(rack);
      for (let n = 0; n < 4; n++) {
        const task = new T.Mesh(cube, green);
        tasks.push(task);
        root.add(task);
      }
    }
    // Each rack lands separately, with its workload markers following it.
    root.userData.assemble = (amount: number) => {
      racks.forEach((rack, i) => {
        const u = T.MathUtils.smoothstep(amount, i * 0.061, 0.61 + i * 0.061);
        rack.position.y = (1 - u) * (i % 2 ? 3.7 : -3.7);
        rack.scale.y = 0.28 + 0.72 * u;
      });
    };
    root.userData.pick = (x: number, y: number) => {
      let closest = 1.25,
        chosen = -1;
      racks.forEach((rack, i) => {
        const point = rack.position.clone().applyMatrix4(root.matrixWorld);
        const distance = Math.hypot(x - point.x, y - point.y);
        if (distance < closest) {
          closest = distance;
          chosen = i;
        }
      });
      if (chosen < 0) return;
      offline = offline === chosen ? -1 : chosen;
      return offline < 0
        ? "All seven racks online"
        : `Rack ${offline + 1} offline · 28 workloads on six racks`;
    };
    root.userData.animate = (_t: number, immediate: boolean) => {
      slots.fill(0);
      racks.forEach(
        (rack, i) =>
          rack.material instanceof T.MeshLambertMaterial &&
          rack.material.color.set(i === offline ? 0x39443f : 0xffffff),
      );
      tasks.forEach((task, k) => {
        const home = Math.floor(k / 4);
        const target = home === offline ? (home + (k % 4) + 1) % 7 : home;
        const slot = slots[target]++;
        const pos = racks[target].position.clone();
        pos.x += ((slot % 2) - 0.5) * 0.39;
        pos.z += (Math.floor(slot / 2) - 0.5) * 0.38;
        pos.y += (target ? 1 : 2.27) * racks[target].scale.y;
        task.position.lerp(pos, immediate ? 1 : 0.13);
      });
    };
    root.userData.animate(0, true);
  } else if (index === 3) {
    // A minute scale with the original and shortened validation intervals.
    for (let tick = 0; tick < 360; tick++) {
      const a = (tau * tick) / 360,
        x = Math.sin(a),
        y = Math.cos(a);
      if (tick % 6 === 0)
        wire(
          x * 3.6,
          y * 3.6,
          0,
          x * (tick % 30 ? 3.4 : 3.05),
          y * (tick % 30 ? 3.4 : 3.05),
          0,
        );
      for (const r of [2.78, 3.15, 3.68]) dots.push(x * r, y * r, 0);
    }
    // The tracks fill at the same simulated rate and stop at their respective times.
    const tracks = [20, 8].map((minutes, i) => {
      const steps = minutes * 6;
      const pixels = new T.InstancedMesh(
        new T.BoxGeometry(0.12, 0.28, 0.1),
        new T.MeshBasicMaterial({ color: i ? lime : jade }),
        steps,
      );
      const radius = i ? 1.88 : 2.36;
      for (let j = 0; j < steps; j++) {
        const angle = (j * tau) / 120;
        pixels.setMatrixAt(
          j,
          new T.Matrix4()
            .makeRotationZ(-angle)
            .setPosition(Math.sin(angle) * radius, Math.cos(angle) * radius, 0),
        );
      }
      root.add(pixels);
      return { pixels, steps };
    });
    root.userData.animate = (_t: number, minutes: number) => {
      for (const { pixels, steps } of tracks)
        pixels.count = Math.min(steps, Math.round(minutes * 6));
    };
  } else if (index === 7) {
    // Two claims for one operator. Resolve the lock only once per race.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 140; j++) {
        const t = j / 140;
        dots.push(-4 + t * 4, side * 1.75 * (1 - t * t), 0, 4 * t, 0, 0);
      }
    }
    for (let j = 0; j < 140; j++) {
      const a = (j * tau) / 140;
      dots.push(0.23 * Math.sin(a), 1.08 * Math.cos(a), Math.sin(a));
    }
    const claims = [-1, 1].map(() => {
      const cube = new T.Mesh(
        new T.BoxGeometry(0.5, 0.5, 0.5),
        new T.MeshBasicMaterial({ color: lime }),
      );
      root.add(cube);
      return cube;
    });
    let started = -10,
      winner = 1;
    root.userData.claim = (t: number, y: number) => {
      if (t - started < 1.6) return;
      started = t;
      winner = y >= 0 ? 1 : 0;
    };
    root.userData.animate = (t: number) => {
      const elapsed = t - started;
      claims.forEach((claim, i) => {
        const win = i === winner;
        const f =
          elapsed > 2.4
            ? 0
            : win
              ? Math.min(2, elapsed * 1.5)
              : Math.max(0, 0.88 - Math.abs(elapsed - 0.72) * 1.3);
        claim.position.set(
          4 * f - 4,
          (i ? 1 : -1) * 1.75 * Math.max(0, 1 - f * f),
          0,
        );
        claim.material.color.set(elapsed < 2.4 && !win ? jade : lime);
      });
      return elapsed > 2.4
        ? "Tap a lane to race for the next ticket"
        : elapsed < 0.67
          ? "Two claims · One operator"
          : `Ticket ${winner ? "A" : "B"} claimed · Other claim rejected`;
    };
  } else if (index === 4) {
    for (let j = 0; j < 42; j++) {
      const r = 1.2 + rand() * 2.2,
        theta = rand() * 6.28;
      for (let i = -70; i <= 70; i++) {
        const a = theta + i * 0.023;
        dots.push(Math.cos(a) * r, i * 0.078, Math.sin(a) * r);
        if (i % 10 === 0)
          box(
            Math.cos(a) * r,
            i * 0.078,
            Math.sin(a) * r,
            0.06,
            0.24,
            0.06,
            j % 4 ? jade : lime,
          );
      }
    }
  } else if (index === 5) {
    for (let i = 0; i < 2050; i++) {
      const a = i * 2.4,
        y = 1 - i / 1025,
        r = Math.sqrt(1 - y * y) * 3;
      dots.push(r * Math.cos(a), 3 * y, r * Math.sin(a));
      if (i % 55 === 0) wire(r * Math.cos(a), 3 * y, r * Math.sin(a), 0, 0, 0);
    }
  } else if (index === 6) {
    // A tracked pose and its surrounding sample points.
    const limbs = [
      [0, 2.3, 0, 0, 0.1, 0],
      [-0.85, 1.6, 0, 0.85, 1.6, 0],
      [-0.85, 1.6, 0, -1.55, 0.7, 0.25, -2, 1.6, 0.65],
      [0.85, 1.6, 0, 1.7, 2, 0.3, 2, 3, 0.4],

      [0, 0.1, 0, -0.7, -1.3, 0.7, -1, -2.8, 0.3],
      [0, 0.1, 0, 0.9, -1.1, 0, 1.85, -2.5, -0.4],
    ];
    const arms = limbs.splice(2, 2).map((limb, i) => {
      const arm = new T.Group();
      arm.position.set(limb[0], limb[1], 0);
      root.add(arm);
      const bones = [0, 1].map(() => {
        const segment = new T.Group();
        const dot = new T.Mesh(
          new T.BoxGeometry(0.25, 0.25, 0.25),
          new T.MeshBasicMaterial({ color: lime }),
        );
        dot.position.x = 1;
        const cloud = [];
        for (let n = 0; n < 300; n++)
          cloud.push(rand(), (rand() - 0.5) * 0.33, (rand() - 0.5) * 0.33);
        segment.add(
          dot,
          new T.Points(
            geo(cloud),
            new T.PointsMaterial({ color: lime, size: 2 }),
          ),
        );
        arm.add(segment);
        return segment;
      });
      return { arm, bones, x: limb[6], y: limb[7], side: i ? 1 : -1 };
    });
    root.userData.pose = (x: number, y: number) => {
      const target = arms[x > 0 ? 1 : 0];
      target.x = x;
      target.y = y;
      for (const { arm, bones, x, y, side } of arms) {
        const dx = x - arm.position.x,
          dy = y - arm.position.y;
        const a = Math.atan2(dy, dx),
          bend = Math.acos(Math.min(1, Math.hypot(dx, dy) / 2.4)) * side;
        bones[0].rotation.z = a - bend;
        bones[1].rotation.z = a + bend;
        bones[1].position.set(
          Math.cos(a - bend) * 1.2,
          Math.sin(a - bend) * 1.2,
          0,
        );
        for (const bone of bones) bone.scale.x = 1.2;
      }
    };
    root.userData.pose(2, 3);
    for (const limb of limbs) {
      wire(...limb);
      for (let i = 0; i < limb.length; i += 3) {
        box(limb[i], limb[i + 1], limb[i + 2], 0.19, 0.19, 0.19, lime);
        if (i === 0) continue;
        for (let n = 0; n < 260; n++) {
          const t = rand();
          for (let d = i; d < i + 3; d++)
            dots.push(
              limb[d] * t + limb[d - 3] * (1 - t) + (rand() - 0.5) * 0.34,
            );
        }
      }
    }
    for (let i = 0; i < 650; i++) {
      const a = rand() * 6.28,
        b = rand() * 3.14;
      dots.push(
        0.55 * Math.sin(b) * Math.sin(a),
        2.66 + 0.67 * Math.cos(b),
        0.55 * Math.sin(b) * Math.cos(a),
      );
    }
  }
  if (parts.length)
    root.add(
      new T.Mesh(
        mergeGeometries(parts),
        new T.MeshLambertMaterial({ vertexColors: true }),
      ),
    );
  function geo(a: number[]) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(a, 3));
    return g;
  }
  if (wires.length)
    root.add(
      new T.LineSegments(geo(wires), new T.LineBasicMaterial({ color: jade })),
    );
  if (dots.length)
    root.add(
      new T.Points(
        geo(dots),
        new T.PointsMaterial({
          size: 2,
          color: lime,
        }),
      ),
    );
  const cloud = root.children.find((obj) => obj instanceof T.Points);
  if (cloud instanceof T.Points) {
    const attr = cloud.geometry.attributes.position,
      initial = attr.array.slice();
    if (index === 8)
      root.userData.animate = (t: number, f: number) => {
        for (let i = 0; i < attr.count; i++) {
          const y = initial[i * 3 + 1],
            s = (y + 4) / 8;
          attr.setX(
            i,
            initial[i * 3] + s * s * Math.sin(t * 1.4 + s * 3) * 0.51,
          );
          attr.setY(i, -4 + 8 * s * (0.65 + 0.35 * f));
        }
        attr.needsUpdate = true;
      };
    if (index === 4)
      root.userData.animate = (t: number) => {
        for (let i = 0; i < attr.count; i++) {
          const j = i * 3;
          const y =
            ((initial[j + 1] +
              5.5 +
              t * (1 + (Math.floor(i / 141) % 4) * 0.36)) %
              11) -
            5.5;
          const angle = (y - initial[j + 1]) * 0.295;
          attr.setXYZ(
            i,
            initial[j] * Math.cos(angle) - initial[j + 2] * Math.sin(angle),
            y,
            initial[j] * Math.sin(angle) + initial[j + 2] * Math.cos(angle),
          );
        }
        attr.needsUpdate = true;
      };
    if (index === 5)
      root.userData.animate = (t: number, f: number) => {
        cloud.geometry.setDrawRange(0, Math.round(2050 * (0.1 + 0.9 * f)));
        cloud.rotation.y = t * 0.17;
      };
  }
  return root;
}
export function phosphor() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 16;
  const ctx = c.getContext("2d")!;
  ctx.font = "bold 14px monospace";
  ctx.fillStyle = "white";
  Array.from(" .:+x%#@").forEach((g, i) => ctx.fillText(g, i * 16 + 4, 13));
  return new T.ShaderMaterial({
    uniforms: {
      atlas: { value: new T.CanvasTexture(c) },
      view: { value: null },
      resolution: { value: new T.Vector2() },
      mixArt: { value: 0 },
      shade: { value: 0 },
      phone: { value: 0 },
      project: { value: 0 },
      portrait: { value: 0 },
    },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `
 varying vec2 v;
 uniform sampler2D atlas,view;
 uniform vec2 resolution;
 uniform float mixArt,shade,phone,project,portrait;
 void main(){
 vec2 pixels=resolution/3.;
 vec3 col=texture2D(view,mix(v,(floor(v*pixels)+.5)/pixels,max(portrait,smoothstep(.05,.25,mixArt)))).rgb;
 if(mixArt>0.){
 vec2 size=vec2(8.,12.);
 vec2 grid=v*resolution/size;
 float light=texture2D(view,(floor(grid)+.5)*size/resolution).g;
 float idx=light<.035?0.:floor(clamp(sqrt(light)*8.,0.,7.));
 float glyph=texture2D(atlas,vec2((idx+fract(grid.x)*.7+.15)/8.,fract(grid.y))).a;
 vec2 cell=mod(floor(gl_FragCoord.xy),2.);
 float threshold=(cell.x+cell.y*2.)*.25;
 float tone=floor(sqrt(col.g)*5.+threshold)/5.;
 vec3 screen=mix(vec3(.003,.005,.004),vec3(.49,.95,.32),tone*tone*.68+glyph*.14);
 col=mix(col,screen,mixArt*(1.-portrait));
 col+=portrait*(.035*glyph+.013*(threshold-.5));
 float quiet=mix(smoothstep(.34,.545,v.x),1.-smoothstep(.59,.74,v.y),phone);
 quiet=mix(quiet,1.-smoothstep(.45,.62,v.y),project);
 col=mix(col,vec3(.00273,.00478,.00368),shade*quiet);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  });
}
