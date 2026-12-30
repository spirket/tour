export type Side = "top" | "bottom" | "left" | "right";
export type Rect = { left: number; top: number; width: number; height: number };
export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

export function place(
  box: Rect,
  card: Pick<Rect, "width" | "height">,
  w: number,
  h: number,
  prefer?: Side,
) {
  const gap = 15,
    edge = 12;
  const { width, height } = card;
  const cx = box.left + box.width / 2,
    cy = box.top + box.height / 2;
  const room = {
    top: box.top - height,
    bottom: h - box.top - box.height - height,
    left: box.left - width,
    right: w - box.left - box.width - width,
  };
  const order: Side[] = ["bottom", "top", "right", "left"];
  if (prefer) order.unshift(prefer);
  const side = order.find((s) => room[s] >= gap + edge);
  const x =
    side === "left"
      ? box.left - width - gap
      : side === "right"
        ? box.left + box.width + gap
        : cx - width / 2;
  const y =
    side === "top"
      ? box.top - height - gap
      : side === "bottom"
        ? box.top + box.height + gap
        : side
          ? cy - height / 2
          : cy < h / 2
            ? h - height - edge
            : edge;
  const left = clamp(x, edge, w - width - edge),
    top = clamp(y, edge, h - height - edge);
  const vertical = side === "top" || side === "bottom";
  return {
    left,
    top,
    side,
    arrow: vertical
      ? clamp(cx - left, 22, width - 22)
      : clamp(cy - top, 22, height - 22),
  };
}
