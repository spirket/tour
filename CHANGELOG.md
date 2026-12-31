# Changelog

## 1.0.1

- `@spirket/tour/react` names its exports, because Next.js with webpack refuses `export *` in a client module that a Server Component imports.
- The guide has a page for Next.js and one for Nuxt, with a tour over several pages.

## 1.0.0

- The first stable version. The API is the same as in 0.3.0, and only a new major version can break it.

## 0.3.0

- `when` on a step skips the step when it returns false, such as a step only for administrators. Next, Back and the step counter leave it out.

## 0.2.1

- A drag that starts in the card and ends on the overlay, such as selecting text, no longer closes the tour.
- When the click on the last target moves the focus, such as into a form it opens, the tour leaves it there.
- A dialog that opens from an interactive step gets its focus.
- An interactive step for a target in a modal dialog shows its card above that dialog, so that it can be clicked.
- The card of an interactive tour with one step has no empty space at the bottom.

## 0.2.0

- The spotlight and the card glide from one step to the next, and the overlay fades in and out. Reduced motion turns this off.
- An open tour no longer measures the page in every frame. It follows the target while something moves, and otherwise checks ten times a second.
- Screen readers announce the title and body of each new step.
- Hiding the scrollbar no longer moves the page.
- Persian and Arabic titles keep their letters joined, and high-contrast mode outlines the target.

## 0.1.0

- First release: product tours for React 18 and 19, Vue 3.5 and plain JavaScript, from one step definition.
- Interactive steps that advance when the user clicks the highlighted target.
- Async targets with `before`, saved progress with `storageKey`, themes, labels and RTL.
