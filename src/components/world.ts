import { city } from "./city";
import * as T from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { landscape, random } from "./landscape";
import { system, phosphor } from "./systems";
import { titleCloud } from "./particles";
import { spring } from "./spring";
const canvas = document.querySelector<HTMLCanvasElement>("#world");
if (canvas) start(canvas);
function start(canvas: HTMLCanvasElement) {
  document.documentElement.classList.add("ready");
  const reader = !!canvas.closest(".reader");
  const cover = document.querySelector<HTMLElement>(".cover");

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) {
    if (cover) {
      document.documentElement.classList.add("flat");
      const art = landscape(innerWidth / innerHeight);
      canvas.width = art.layers[0].width;
      canvas.height = 460;
      const ctx = canvas.getContext("2d");
      art.layers.forEach((l) => ctx?.drawImage(l, 0, 0));
      canvas.style.position = "absolute";
      canvas.style.height = "100svh";
    }
    return;
  }
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-8, 8, 5, -5, 0.1, 100);
  camera.position.z = 30;
  const buffer = new T.WebGLRenderTarget(1, 1);
  const post = new T.Scene(),
    shader = phosphor();
  shader.uniforms.view.value = buffer.texture;
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
  const light = new T.DirectionalLight(0xf4ffe2, 2.6);
  light.position.set(2, 6, 3);
  scene.add(light, new T.AmbientLight(0xffffff, 0.85));
  const day = new T.Color("#e8ede1"),
    night = new T.Color("#090f0c");
  const background = day.clone();
  scene.background = background;
  const models = new Map<number, T.Group>();
  let title: ReturnType<typeof titleCloud> | undefined;
  let terrain: T.Group,
    aspect = 1,
    mobile = false,
    dirty = true;
  const rand = random(721);
  const motes = new T.BufferGeometry(),
    positions = [];
  for (let i = 0; i < 380; i++)
    positions.push(rand() * 26 - 13, rand() * 14 - 7, rand() * 4 + 6);
  motes.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const pollen = new T.Points(
    motes,
    new T.PointsMaterial({ color: 0xc2ff86, size: 2, transparent: true }),
  );
  scene.add(pollen);
  let lastLayout = "";
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const layout = [w, h, document.fonts.status].join("/");
    if (lastLayout === layout) return;
    lastLayout = layout;
    aspect = w / h;
    mobile = w <= 800;
    camera.left = -aspect * 5;
    camera.right = aspect * 5;
    camera.updateProjectionMatrix();
    const scale = Math.min(1.4, devicePixelRatio, 1600 / w);
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
    buffer.setSize(canvas.width, canvas.height);
    shader.uniforms.resolution.value.set(canvas.width, canvas.height);
    if (!reader) {
      if (terrain) {
        scene.remove(terrain);
        terrain.children.forEach((obj) => {
          const plane = obj as T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
          plane.geometry.dispose();
          plane.material.map?.dispose();
          plane.material.dispose();
        });
      }
      if (title) {
        scene.remove(title);
        title.geometry.dispose();
        title.material.dispose();
      }
      title = titleCloud(cover!.querySelector("h1")!, aspect);
      scene.add(title);
      terrain = landscape(aspect).group;
      scene.add(terrain);
    }
    dirty = true;
  }
  document.fonts.ready.then(() => {
    lastLayout = "";
    resize();
    update();
  });
  resize();
  new ResizeObserver(() => {
    resize();
    update();
  }).observe(document.querySelector("main")!);
  addEventListener("resize", () => {
    resize();
    update();
  });
  if (!reader) {
    gsap.registerPlugin(ScrollTrigger);
    if (!reduce.matches)
      gsap.to(".edge", {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".opening",
          start: "top top",
          end: "+=160",
          scrub: true,
        },
      });
  }
  const smooth = (a: number, b: number, v: number) =>
    T.MathUtils.smoothstep(v, a, b);
  function progress() {
    if (reader)
      return document.querySelector("#infra")
        ? 2
        : document.querySelector("#work")
          ? 5
          : 1;
    const height = innerHeight;
    const openingEnd = Math.max(height, story!.offsetTop - height * 0.2);
    const hobbyTop = after!.getBoundingClientRect().top;
    const horizonTop = horizon!.getBoundingClientRect().top;
    const opening = smooth(0, openingEnd, scrollY);
    const evening = 1 - smooth(height * 0.07, height * 1.17, hobbyTop);
    const morning = 1 - smooth(height * 0.07, height * 0.84, horizonTop);
    return opening + 8 * evening + morning;
  }

  let portrait: ReturnType<typeof spring> | undefined;
  const after = document.querySelector<HTMLElement>(".journey #afk");
  const portraitArea = after?.querySelector<HTMLElement>(".portrait-area");
  const story = document.querySelector<HTMLElement>(".origin");
  const die = document.querySelector<HTMLElement>(".silicon");
  const mast = document.querySelector("header");
  const horizon = document.querySelector(".journey footer");
  if (portraitArea) {
    const prepare = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || portrait) return;
        portrait = spring();
        portrait.root.visible = false;
        scene.add(portrait.root);
        prepare.disconnect();
      },
      { rootMargin: "850px" },
    );
    prepare.observe(portraitArea);
  }
  let last = -100;
  const look = new T.Vector2(),
    target = new T.Vector2();
  let burstAt = -10,
    portraitAt = -10;
  let portraitHeld = false;
  const track = cover?.querySelector<HTMLElement>(".train-track");
  let offset = 0,
    velocity = 0,
    anchor = 0,
    held = false,
    previous = 0;
  track?.addEventListener("pointerdown", (e) => {
    track.setPointerCapture(e.pointerId);
    held = true;
    anchor = e.clientX / innerWidth - offset;
    previous = e.timeStamp;
    velocity = 0;
  });
  track?.addEventListener("pointermove", (e) => {
    if (!held) return;
    const next = T.MathUtils.clamp(
      e.clientX / innerWidth - anchor,
      -0.58,
      0.26,
    );
    velocity = T.MathUtils.clamp(
      ((next - offset) * 1000) / Math.max(e.timeStamp - previous, 8),
      -2,
      2,
    );
    previous = e.timeStamp;
    offset = next;
    update();
  });
  track?.addEventListener("lostpointercapture", () => {
    held = false;
  });

  function plant(e: PointerEvent) {
    if (!portrait?.root.visible) return;
    portrait.plant(
      new T.Vector3(
        (e.clientX / innerWidth - 0.5) * 10 * aspect,
        (0.5 - e.clientY / innerHeight) * 10,
        15,
      ),
    );
    update();
  }
  if (!reader) {
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse")
        target.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    });
    cover?.querySelector("h1")?.addEventListener("pointerdown", () => {
      if (!reduce.matches) burstAt = performance.now() / 1000;
    });
    after
      ?.querySelector<HTMLElement>(".portrait-area")
      ?.addEventListener("pointerdown", (e) => {
        portraitHeld = true;
        plant(e);
        portraitAt = performance.now() / 1000;
        target.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
      });
  }
  portraitArea?.addEventListener("pointermove", (e) => {
    if (!portraitHeld) return;
    plant(e);
    portraitAt = performance.now() / 1000;
    target.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  });
  for (const event of ["pointerup", "pointercancel", "pointerleave"])
    portraitArea?.addEventListener(event, () => (portraitHeld = false));
  function frame(ms: number) {
    const still = reduce.matches || reader;
    if (!still) requestAnimationFrame(frame);
    if (
      (!dirty && (still || ms - last < 22)) ||
      (reader && !canvas.clientWidth)
    )
      return;
    const dt = Math.min(0.05, (ms - last) / 1000);
    if (!held && !still) {
      velocity += (-26 * offset - 5 * velocity) * dt;
      offset += velocity * dt;
    }
    last = ms;
    dirty = false;
    const time = still ? 0 : ms * 0.001;
    if (still) look.set(0, 0);
    else look.lerp(target, 0.085);
    let p = progress();
    if (still && p < 1.1) p = Math.round(p);
    mast?.classList.toggle(
      "over-chapters",
      !reader && scrollY > innerHeight * 0.8,
    );
    const dawn = smooth(9.1, 9.88, p),
      descent = smooth(0, 0.92, p);
    const dark = reader ? 0 : descent - dawn;
    background.copy(day).lerp(night, dark);
    shader.uniforms.mixArt.value =
      dark *
      smooth(0.5, 0.9, p) *
      (0.78 - 0.48 * smooth(0.7, 1, p)) *
      (1 - smooth(8, 9, p) * 0.79);
    shader.uniforms.shade.value = reader ? 0 : smooth(1, 2, p) * (1 - dawn);
    const project =
      reader || mobile ? 0 : smooth(4.2, 4.9, p) * (1 - smooth(7.1, 7.85, p));
    shader.uniforms.phone.value = mobile ? 1 : 0;
    shader.uniforms.shade.value *= 1 - smooth(7.85, 8.8, p);
    shader.uniforms.project.value = project;
    const springtime = smooth(7.8, 8.98, p) * (1 - smooth(9.06, 9.74, p));
    shader.uniforms.portrait.value = springtime;
    if (portrait) portrait.root.visible = false;
    if (springtime && after && portraitArea) {
      if (!portrait) {
        portrait = spring();
        scene.add(portrait.root);
      }
      const travel = still
        ? 0.55
        : T.MathUtils.clamp(
            (scrollY - after.offsetTop + innerHeight * 0.47) /
              after.offsetHeight,
            0,
            1,
          );
      const bounds = portraitArea.getBoundingClientRect();
      const size = Math.min(
        (bounds.height / innerHeight) * 1.17,
        (bounds.width / innerHeight) * 1.69,
        1.15,
      );
      portrait.root.visible = true;
      portrait.root.position.set(
        ((bounds.left + bounds.width / 2) / innerWidth - 0.5) * 10 * aspect,
        (0.5 - (bounds.top + bounds.height * 0.45) / innerHeight) * 10,
        12,
      );
      portrait.root.scale.setScalar(size * springtime);
      portrait.move(
        time,
        still ? -0.15 : 0.18 - 0.68 * travel + look.x * 0.48,
        still ? 0 : 1 - smooth(0, 1.3, time - portraitAt),
        look.x,
      );
    }

    if (cover) {
      const burst = still
        ? 0
        : smooth(0, 0.15, time - burstAt) *
          (1 - smooth(0.18, 1.1, time - burstAt));
      const heading = cover.querySelector("h1")!;
      heading.style.opacity = String(1 - smooth(0, 0.22, burst));
      cover.style.opacity = String(1 - smooth(0.02, 0.225, p));
      if (title) {
        title.visible = burst > 0 && p < 0.2;
        title.material.opacity =
          smooth(0, 0.22, burst) * (1 - smooth(0.02, 0.2, p));
        title.morphTargetInfluences![0] = burst * 0.68;
        const label = heading.getBoundingClientRect();
        title.position.x =
          ((label.left + label.width / 2) / innerWidth - 0.5) * 10 * aspect;
        title.position.y =
          (0.5 - (label.top + label.height / 2) / innerHeight) * 10 - 1.9;
        title.material.color.set(0xe8ede1);
      }
      cover.style.transform = `translateX(${-50 * smooth(0, 0.28, p)}vw)`;
    }
    if (terrain) {
      terrain.visible = p < 0.995 || p > 6.7;
      const tilt = p < 1 ? descent : 0;
      terrain.rotation.set(
        tilt * 1.12 + look.y * 0.038,
        -tilt * 0.43 + look.x * 0.066,
        0,
      );
      terrain.position.set(0, p < 1 ? tilt * 4 : -1.65 * dawn, 0);
      terrain.scale.setScalar(1.035 + tilt * 0.85);
      terrain.children.forEach((layer, i) => {
        if (layer instanceof T.LineSegments) {
          layer.material.opacity =
            smooth(0.17, 0.41, p) * (1 - smooth(0.42, 0.74, p)) * 0.8;
          return;
        }
        if (terrain.visible)
          layer.userData.move?.(
            time,
            p < 1 ? smooth(0, 0.38, p) + offset * 0.8 : 1,
          );
        const m = (layer as T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>)
          .material;
        m.opacity =
          p < 1
            ? 1 - smooth(0.16 + i * 0.025, Math.min(0.985, 0.66 + i * 0.028), p)
            : smooth(6.7, 8.85, p);
        if (layer.name === "wires" || layer.name === "birds")
          m.opacity *= 1 - springtime;
        m.color
          .set(0xffffff)
          .lerp(new T.Color(i < 3 ? "#17261e" : "#568965"), dark);
      });
    }
    pollen.rotation.z = time * 0.032;
    pollen.position.y = Math.sin(time * 0.44) * 0.45;
    pollen.position.x = Math.sin(time * 0.18) * 0.45;
    pollen.material.opacity = reader ? 0 : p < 1 ? 0.55 : 1 - dawn;
    for (const model of models.values()) model.visible = false;
    for (let i = 1; i <= 8; i++) {
      const delta = p - i;
      const storyExit = story
        ? 1 -
          smooth(
            0,
            innerHeight * 0.6,
            -story.getBoundingClientRect().bottom + innerHeight * 0.5,
          )
        : 1;
      const weight = (1 - smooth(0.12, 0.89, Math.abs(delta))) * storyExit;
      if (!weight || (!reader && i !== 1)) continue;
      if (!models.has(i)) {
        const obj = system(i);
        if (die && i === 1) city(die, obj, camera, update);
        models.set(i, obj);
        scene.add(obj);
      }
      const model = models.get(i)!;
      model.visible = true;
      if (die) {
        const rect = die.getBoundingClientRect();
        const arrival = smooth(0.62, 1, p);
        const scale =
          (Math.min(rect.width * 0.183, rect.height * 0.26) * 10) / innerHeight;
        model.scale.setScalar(
          scale * weight * (1 + 1.2 * Math.exp(-(((p - 0.67) / 0.16) ** 2))),
        );
        model.position.set(
          0,
          arrival * (0.5 - (rect.top + rect.height * 0.55) / innerHeight) * 10 +
            delta * 4,
          0,
        );
      } else {
        model.scale.setScalar(weight);
        model.position.set(aspect * 2.65, 0, 0);
      }
      model.userData.animate?.(time, 1);
      const local = 1;
      const yaw = look.x * 0.23;
      switch (i) {
        case 1:
          model.rotation.set(0.73 + delta * 0.61, 0.73 + delta * 1.32, 0);
          break;
        case 2:
          model.rotation.set(0.48 + 0.52 * local, local * 1.4 + yaw, 0);
          break;
        case 3:
          model.rotation.set(0.05, yaw + delta * 0.6, -0.025);
          break;
        case 4:
          model.rotation.set(0.44, 0.36 + delta, 1.16 - local * 0.66);
          break;
        case 5:
          model.rotation.set(0.32, yaw + delta * 3, 0);
          break;
        case 6:
          model.rotation.set(0, Math.sin(time) * 0.19 + yaw, 0);
          break;
        case 7:
          model.rotation.set(0.23, yaw, -0.18);
          break;
        case 8:
          model.rotation.set(-0.1, yaw + delta * 0.65, 0.18);
          break;
      }
    }
    if (!canvas.width || !canvas.height) return;
    renderer.setRenderTarget(buffer);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(post, camera);
  }
  function update() {
    dirty = true;
    if (reader || reduce.matches) frame(performance.now());
  }
  if (!reader) addEventListener("scroll", update, { passive: true });
  reduce.addEventListener("change", () => {
    dirty = true;
    frame(performance.now());
  });
  frame(0);
}
