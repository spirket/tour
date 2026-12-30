"use client";
import { useEffect, useState } from "react";
import { createTour, type TourOptions } from "./index.js";
export * from "./index.js";
/** Options are captured once per mount. Use target callbacks for changing refs. */
export function useTour(options: TourOptions) {
  const [tour] = useState(() => createTour(options));
  useEffect(() => tour.destroy, [tour]);
  return tour;
}
