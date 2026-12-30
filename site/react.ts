import { createRoot } from "react-dom/client";
import { createElement, useEffect } from "react";
import { useTour, type TourOptions } from "../dist/react.js";
export function launch(options: TourOptions) {
  const root = createRoot(document.querySelector("#adapter")!);
  function Demo() {
    const tour = useTour(options);
    useEffect(() => {
      void tour.start();
    }, [tour]);
    return null;
  }
  root.render(createElement(Demo));
  return () => root.unmount();
}
