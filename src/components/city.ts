import * as T from "three";

// Paint directly onto the die in board coordinates. Towers stay put as the camera moves.
export function city(
  area: HTMLElement,
  board: T.Group,
  camera: T.Camera,
  update: () => void,
) {
  const blocks = new T.InstancedMesh(
    new T.BoxGeometry(0.17, 0.095, 0.17),
    new T.MeshLambertMaterial(),
    81 * 12,
  );
  blocks.frustumCulled = false;
  board.add(blocks);
  const levels = Array.from({ length: 81 }, (_, i) =>
    i % 13 === 1 ? 2 + (i % 5) : 0,
  );
  const drops = new Map<
    number,
    { height: number; speed: number; start: number }
  >();
  let last = 0;
  board.userData.animate = (time: number) => {
    const dt = Math.min(0.05, time - last);
    last = time;
    if (!drops.size) return;
    for (const [index, drop] of drops) {
      drop.speed -= 12 * dt;
      drop.height += drop.speed * dt;
      if (drop.height <= 0) {
        drop.height = 0;
        drop.speed *= -0.35;
        if (drop.speed < 0.25 || time === 0) drops.delete(index);
      }
      if (time === 0) drops.delete(index);
    }
    rebuild();
  };
  const matrix = new T.Matrix4();
  let hover = -1,
    previous = -1,
    drawing = false;
  function rebuild() {
    let n = 0;
    levels.forEach((height, i) => {
      for (let j = 0; j < height + (hover === i ? 1 : 0); j++) {
        blocks.setMatrixAt(
          n,
          matrix.makeTranslation(
            ((i % 9) - 4) * 0.2,
            0.48 +
              j * 0.116 +
              (j >= (drops.get(i)?.start ?? 12) ? drops.get(i)!.height : 0),
            (Math.floor(i / 9) - 4) * 0.2,
          ),
        );
        blocks.setColorAt(
          n++,
          new T.Color(
            j === height
              ? 0xffffff
              : j === height - 1
                ? 0xc2ff86
                : j % 2
                  ? 0x386c4b
                  : 0x183629,
          ),
        );
      }
    });
    blocks.count = n;
    blocks.instanceMatrix.needsUpdate = true;
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
  }
  rebuild();
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), -0.42);
  function paint(e: PointerEvent) {
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      camera,
    );
    const local = ray.ray
      .applyMatrix4(new T.Matrix4().copy(board.matrixWorld).invert())
      .intersectPlane(plane, new T.Vector3());
    if (!local) return;
    const x = Math.round(local.x * 5),
      z = Math.round(local.z * 5);
    const index =
      Math.abs(x) <= 4 && Math.abs(z) <= 4 ? x + 4 + (z + 4) * 9 : -1;
    if (drawing && index >= 0 && previous !== index) {
      drops.set(index, { height: 1.25, speed: 0, start: levels[index] });
      levels[index] = (levels[index] + 3) % 12;
      previous = index;
    } else if (hover === index) return;
    hover = index;
    rebuild();
    update();
  }
  area.addEventListener("pointerdown", (e) => {
    area.setPointerCapture(e.pointerId);
    previous = -1;
    drawing = true;
    paint(e);
  });
  area.addEventListener("pointermove", paint);
  for (const name of ["pointercancel", "pointerleave", "pointerup"])
    area.addEventListener(name, () => {
      drawing = false;
      hover = -1;
      rebuild();
      update();
    });
}
