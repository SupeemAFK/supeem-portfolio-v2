import * as T from "three";
import { random } from "./landscape";

// Sample the same typeface and letter spacing as the selectable HTML heading.
export function titleCloud(heading: HTMLElement, aspect: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const style = getComputedStyle(heading),
    size = parseFloat(style.fontSize);
  canvas.width = innerWidth;
  canvas.height = Math.ceil(size * 1.4);
  ctx.translate(innerWidth / 2, canvas.height / 2);

  ctx.font = "700 " + size + 'px "Pixelify Sans"';
  ctx.letterSpacing = style.letterSpacing;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SUPEEM", 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const points = [],
    ends = [],
    rand = random(196);
  const step = Math.max(2, Math.round(innerWidth / 460));
  for (let y = 0; y < canvas.height; y += step)
    for (let x = 0; x < canvas.width; x += step) {
      if (pixels[(x + y * canvas.width) * 4 + 3] < 128) continue;
      const u = (x / canvas.width - 0.5) * 10 * aspect;
      points.push(u, 1.9 + ((canvas.height / 2 - y) * 10) / innerHeight, 8);
      ends.push(u * 1.5 + (rand() - 0.5) * 3, rand() * 4 - 4, rand() * 12 - 6);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.morphAttributes.position = [new T.Float32BufferAttribute(ends, 3)];
  const cloud = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0x183326,
      transparent: true,
      size: step,
      depthTest: false,
    }),
  );
  cloud.renderOrder = 30;
  return cloud;
}
