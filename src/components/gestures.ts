// A two-pixel sprite with its fingertip at the target. It never catches input.
const glove = [
  "    ###",
  "   #www#",
  "   #www#",
  "   #www#",
  "   #www####",
  "   #www#ww####",
  "   #www#ww#ww###",
  "   #wwwwww#ww#w#",
  "####wwwwwwwwwww#",
  "#ww#wwwwwwwwwww#",
  "#wwwwwwwwwwwwww#",
  " #wwwwwwwwwwwws#",
  "  #wwwwwwwwwwss#",
  "   #wwwwwwwwss#",
  "    ##########",
  "    #gggggggg#",
  "    ##########",
];
const ink: Record<string, string> = {
  "#": "#091710",
  w: "#faffee",
  g: "#beff78",
  s: "#78a977",
};
const pixels = glove
  .flatMap((row, y) =>
    Array.from(row, (cell, x) =>
      cell === " " ? null : `${(x - 5) * 2}px ${y * 2}px ${ink[cell]}`,
    ),
  )
  .filter(Boolean)
  .join(",");

export function guide(
  el: HTMLElement,
  kind: "tap" | "hold" | "drag" | "switch",
  x: number,
  y: number,
) {
  const cue = document.createElement("span");
  cue.className = "gesture " + kind;
  cue.setAttribute("aria-hidden", "true");
  cue.style.left = x + "%";
  cue.style.top = y + "%";
  cue.style.boxShadow = pixels;
  el.append(cue);
  const retire = () => cue.remove();
  el.addEventListener("pointerdown", retire, { once: true });

  return cue;
}

export function sceneGuides() {
  guide(document.querySelector(".train-track")!, "drag", 67, 50);
  guide(document.querySelector(".silicon")!, "tap", 50, 51);
  guide(document.querySelector(".portrait-area")!, "drag", 66, 72);
  // Coordinates on the same 200 x 112 grid as the artwork.
  const marks: Record<
    string,
    ["tap" | "hold" | "drag" | "switch", number, number]
  > = {
    opsta: ["tap", 100, 65],
    fullstack: ["drag", 150, 42],
    infra: ["hold", 106, 62],
    comcamp36: ["hold", 111, 45],
    edumotion: ["drag", 125, 33],
    quevo: ["switch", 26, 45],
  };
  const observer = new ResizeObserver((entries) => {
    for (const {
      target,
      contentRect: { width, height },
    } of entries) {
      const cue = target.querySelector<HTMLElement>(".gesture");
      if (!cue) {
        observer.unobserve(target);
        continue;
      }
      const [, x, y] = marks[target.parentElement!.id];
      const scale = Math.min(width / 200, height / 112);
      cue.style.left = width / 2 + (x - 100) * scale + "px";
      cue.style.top = height / 2 + (y - 56) * scale + "px";
    }
  });
  document.querySelectorAll<HTMLElement>(".stage").forEach((el) => {
    const mark = marks[el.parentElement!.id];
    if (!mark) return;
    guide(el, mark[0], 50, 50);
    observer.observe(el);
  });
}
