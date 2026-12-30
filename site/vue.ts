import { createApp, onMounted } from "vue";
import { useTour, type TourOptions } from "../dist/vue.js";
export function launch(options: TourOptions) {
  const app = createApp({
    setup() {
      const tour = useTour(options);
      onMounted(() => {
        void tour.start();
      });
      return () => null;
    },
  });
  app.mount("#adapter");
  return () => app.unmount();
}
