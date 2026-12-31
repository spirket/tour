# Spirket Tour — Guided product tours for React, Vue and JavaScript

Build an interactive onboarding walkthrough with TypeScript. Spirket Tour waits for elements that load asynchronously and keeps the spotlight on the right element while the page scrolls or resizes. It has no runtime dependencies. [راهنمای فارسی](https://github.com/spirket/tour/blob/main/README.fa.md)

[Website](https://spirket.github.io/tour/) · [npm](https://www.npmjs.com/package/@spirket/tour) · [Playground](https://spirket.github.io/tour/#play) · [Documentation](https://spirket.github.io/tour/docs/) · [Source](https://github.com/spirket/tour) · [Changelog](https://github.com/spirket/tour/blob/main/CHANGELOG.md) · [Issues](https://github.com/spirket/tour/issues)

[![Tests](https://github.com/spirket/tour/actions/workflows/ci.yml/badge.svg)](https://github.com/spirket/tour/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-14694b)](https://github.com/spirket/tour/blob/main/LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-included-2256ad)
[![npm version](https://img.shields.io/npm/v/@spirket/tour)](https://www.npmjs.com/package/@spirket/tour)

[![Interactive map tour advancing through Route and Save](https://raw.githubusercontent.com/spirket/tour/main/site/tour.gif)](https://spirket.github.io/tour/#play)

## Install

Choose one package manager.

```sh
npm install @spirket/tour
pnpm add @spirket/tour
yarn add @spirket/tour
bun add @spirket/tour
```

All examples use the same tour definition. Import the stylesheet once in the application.

```ts
// guide.ts
import type { TourOptions } from '@spirket/tour'
import '@spirket/tour/style.css'

export const guide: TourOptions = {
  storageKey: 'onboarding-v1',
  steps: [
    { title: 'Welcome', body: 'Let’s save your first place.' },
    { target: '#save', title: 'Save a place', advanceOnClick: true, side: 'top' }
  ]
}
```

### React 18 and 19

```tsx
'use client'
import { useTour } from '@spirket/tour/react'
import { guide } from './guide'

export function Guide() {
  const tour = useTour(guide)
  return <>
    <button onClick={() => tour.start()}>Start tour</button>
    <button id="save">Save</button>
  </>
}
```

### Vue 3.5+

```vue
<script setup lang="ts">
import { useTour } from '@spirket/tour/vue'
import { guide } from './guide'
const tour = useTour(guide)
</script>
<template>
  <button @click="tour.start()">Start tour</button>
  <button id="save">Save</button>
</template>
```

### Plain JavaScript

```js
import { createTour } from '@spirket/tour'
import { guide } from './guide'
const tour = createTour(guide)
document.querySelector('#help').onclick = () => tour.start()
// Call tour.destroy() before disposing of the view.
```

## Options

| Option | Behavior |
|---|---|
| steps | Ordered array. Each step has title and optional body, target, side and before. Strings are plain text. |
| advanceOnClick (step) | Set true to advance when the target is activated. Defaults to false. |
| target (step) | CSS selector, DOM Element or callback returning an element. Omit for a centered message. |
| side (step) | Prefer top, bottom, left or right. Falls back when there is too little space. A very large target may overlap the guide on small screens. |
| before (step) | Function receiving an AbortSignal. May return a promise. It runs on every visit, including Back. Respect cancellation when loading data. |
| when (step) | Function returning a boolean. When it returns false, Next, Back, start() and the step counter skip the step. It runs at each move, so it can follow the current user or an earlier step. |
| waitMs | Time to wait for a target after before resolves. Default 2000 ms. Missing targets end the tour. |
| padding | Gap around the highlighted element in CSS pixels. Default 6. |
| storageKey | Optional localStorage key for the current origin. Use a distinct key per flow and version. Skip and dismissal retain the step. Finish stores done. |
| theme | CSS values for accent, background, color, radius and overlay. Pick a dark accent for white button text. |
| dir | ltr or rtl. Left and right arrow shortcuts reverse with text direction. |
| labels | Override back, next, finish, skip, close, interact and progress(step, total). Progress starts at one. |
| onShow | Receives zero-based index and step after opening. |
| onEnd | Receives reason and last shown index, or -1 before display. Reasons are finish, dismiss, skip, missing, destroy and error. |

```ts
const translated: TourOptions = {
  ...guide,
  dir: 'rtl',
  labels: { next: 'بعدی', back: 'قبلی', skip: 'رد کردن', finish: 'پایان', close: 'بستن', interact: 'برای ادامه روی بخش مشخص‌شده بزن.' },
  theme: { accent: '#214f62', radius: '12px', overlay: 'rgb(9 20 40 / 60%)' },
  steps: [
    {
      title: 'تنظیمات تیم',
      target: () => document.querySelector('#members'),
      before: async (signal) => { await loadMembers(signal) }
    }
  ]
}
```

## Lifecycle and access

Call start(index = 0), goTo(index), next(), back() or resume(). Each returns a Promise of a boolean. Invalid indexes, missing targets and cancelled transitions return false. A rejected before callback ends the tour with error and rejects the programmatic call. Use onEnd to observe failures from the built-in navigation. resume() returns false after completion. start() always permits a replay.

Read active and index directly. Use callbacks to synchronize reactive state. stop() dismisses the guide. destroy() also cleans up on unmount. Only one tour is active per module instance. Each adapter captures the initial options object and destroys the tour on unmount. Use callbacks for dynamic targets. SSR imports are safe. Start on the client after mounting.

### Interactive steps

Set `advanceOnClick: true` on any step with a target. Use an enabled button or link so keyboard users can activate it. The target receives its real click, including taps and clicks on nested icons. The tour advances once after the event or finishes on the last step. Next and the arrow shortcuts are unavailable on that step. Code can still call `next()`. Use `labels.interact` for the hint. A missing target ends the tour with `missing`.

Other steps use a native modal dialog and focus Next or Finish. Escape or an outside click dismisses the tour and restores focus. The spotlight and the card glide from step to step and fade out at the end. A reduced-motion preference turns these animations off. Screen readers hear the title and body of each new step. Use modern browsers with HTMLDialogElement and inert support. For links that load a new document, use storageKey and resume on the destination page with explicit step routing.

## Next.js

Use the tour in a client component. When its steps are on several pages, put that component in the root layout, so that the tour stays while the page changes. `before` opens the page of a step, and the tour then waits for the target.

```tsx
// app/guide.tsx
'use client'

import { useRouter } from 'next/navigation'
import { useTour } from '@spirket/tour/react'
import '@spirket/tour/style.css'

export function Guide() {
  const router = useRouter()
  const tour = useTour({
    waitMs: 8000,
    steps: [
      { target: '#new-project', title: 'Create a project', before: () => router.push('/') },
      { target: '#members', title: 'Invite your team', before: () => router.push('/settings') },
    ],
  })
  return <button onClick={() => tour.start()}>Start tour</button>
}
```

```tsx
// app/layout.tsx
import type { ReactNode } from 'react'
import { Guide } from './guide'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Guide />
        {children}
      </body>
    </html>
  )
}
```

`before` also runs on Back, so each step names its own page. `waitMs` is the longest wait for a page to load. To start the tour by itself, call `tour.start()` in `useEffect`.

## Nuxt

Add the stylesheet to the Nuxt config. When the steps are on several pages, call `useTour` in `app.vue` or a layout, so that the tour stays while the page changes. It needs no `<ClientOnly>` and no plugin.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@spirket/tour/style.css'],
})
```

```vue
<!-- app/app.vue -->
<script setup lang="ts">
import { useTour } from '@spirket/tour/vue'

const tour = useTour({
  waitMs: 8000,
  steps: [
    { target: '#new-project', title: 'Create a project', before: async () => { await navigateTo('/') } },
    { target: '#members', title: 'Invite your team', before: async () => { await navigateTo('/settings') } },
  ],
})
</script>

<template>
  <button @click="tour.start()">Start tour</button>
  <NuxtPage />
</template>
```

`before` opens the page of a step, and the tour then waits for the target, at most `waitMs`. To start the tour by itself, call `tour.start()` in `onMounted`.

## Migrating from another tour library

You can move from `driver.js` or `react-joyride` one tour at a time. The steps keep their selectors and texts, and only some names change.

### From driver.js

```ts
// Before
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

const tour = driver({
  steps: [
    { element: '#save', popover: { title: 'Save a place', description: 'It stays in your list.', side: 'top' } },
  ],
  onDestroyed: () => console.log('closed'),
})
tour.drive()
```

```ts
// After
import { createTour } from '@spirket/tour'
import '@spirket/tour/style.css'

const tour = createTour({
  steps: [
    { target: '#save', title: 'Save a place', body: 'It stays in your list.', side: 'top' },
  ],
  onEnd: reason => console.log(reason),
})
tour.start()
```

### From react-joyride

```tsx
// Before
import { useJoyride } from 'react-joyride'

const steps = [{ target: '#save', title: 'Save a place', content: 'It stays in your list.', placement: 'top' }]

export function Guide() {
  const { controls, Tour } = useJoyride({ steps })
  return <><button onClick={() => controls.start()}>Start tour</button>{Tour}</>
}
```

```tsx
// After
import { useTour } from '@spirket/tour/react'
import '@spirket/tour/style.css'

const steps = [{ target: '#save', title: 'Save a place', body: 'It stays in your list.', side: 'top' as const }]

export function Guide() {
  const tour = useTour({ steps })
  return <button onClick={() => tour.start()}>Start tour</button>
}
```

### Names of the options

- **Element:** `element` in driver.js is `target` here, as in react-joyride.
- **Text:** `popover.description` or `content` is `body`. It is always plain text, and doesn't take HTML or React elements, so move them out of the step.
- **Side:** `popover.side` or `placement` is `side`, with `top`, `bottom`, `left` or `right`.
- **Click to go on:** `advanceOn: 'click'` in driver.js is `advanceOnClick: true`.
- **Waiting for an element:** `waitForElement` or `targetWaitTimeout` is `waitMs`, one time for the whole tour.
- **Before a step:** `before` in react-joyride has the same name, and gets an `AbortSignal`.
- **Buttons:** `nextBtnText`, `prevBtnText` and `doneBtnText`, or `locale`, are `labels.next`, `labels.back` and `labels.finish`.
- **Look:** `stagePadding` or `spotlightPadding` is `padding`. `overlayColor` is `theme.overlay` and `primaryColor` is `theme.accent`.
- **The end:** `onDestroyed` or `onEvent` is `onEnd`, with the reason, such as `finish` or `skip`.
- **Control:** `drive()` is `start()`, `moveNext()` is `next()`, `movePrevious()` is `back()` and `moveTo(2)` is `goTo(2)`.

Tour doesn't have a highlight without a tour, hints, or your own component for the card. If you need one of these, keep the old library for it. Its extra feature is `storageKey`, which remembers the last step in the browser, so `resume()` goes on from there.

## Development

Use Node 24.

```sh
npm ci
npx playwright install --with-deps chromium
npm test
npm run preview
```

The preview serves on port 4176. The site build writes the installable archive to site-dist. The size test minifies each entry and measures gzip without React, Vue or CSS. CSS is measured separately. The documentation site is built from this file and README.fa.md.

`compose.yaml` runs the same commands in a container. It joins an existing Docker network named `datewheel_default`, so create that first with `docker network create datewheel_default`.
