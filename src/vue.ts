import { onUnmounted } from "vue";
import { createTour, type TourOptions } from "./index.js";
export * from "./index.js";
export function useTour(options: TourOptions) {
  const tour = createTour(options);
  onUnmounted(tour.destroy);
  return tour;
}
