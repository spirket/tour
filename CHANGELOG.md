# Changelog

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
