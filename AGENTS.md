# Spirket Tour

Product tours for React, Vue and plain JavaScript, in one npm package: `@spirket/tour`. This file is for changing the package. To use it, read `README.md`.

## Layout

| Path | Has |
| --- | --- |
| `src/index.ts` | The tour: steps, focus, storage and events |
| `src/place.ts` | Where the card goes around the target |
| `src/react.ts`, `src/vue.ts` | The two adapters. They only create and destroy a tour |
| `src/style.css` | The only stylesheet |
| `site/` | The playground, and `docs.ts`, which builds the documentation from `README.md` and `README.fa.md` |
| `tests/` | The core, the browser, the size and a new project that installs the package |

## Checks

```sh
npm ci
npx playwright install --with-deps chromium
npm test
npm run consumer
```

## Rules

- No runtime dependencies. `tests/size.ts` has the size limits.
- A change in the core works the same in React, Vue and plain JavaScript.
- Text from the application is always plain text, never HTML.
- Write each change of the guide in `README.md` and `README.fa.md`, with the same code blocks in the same order, because `site/docs.ts` finds them by order.
- The site is published from `public/tour/` of [spirket.github.io](https://github.com/spirket/spirket.github.io). After a change, run `npm run site` and copy `site-dist/` there without the `.tgz`.
- Don't publish, tag, or change a version without the maintainer.
