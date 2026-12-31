<div dir="rtl">

# Spirket Tour

با این پکیج کاربر را قدم‌به‌قدم با برنامه‌ی خود آشنا می‌کنید. تور در React، Vue و جاوااسکریپت خالص کار می‌کند، با TypeScript نوشته شده است و هنگام اجرا به پکیج دیگری نیاز ندارد. نور راهنما با اسکرول، تغییر اندازه‌ی پنجره و جابه‌جایی صفحه، همراه المان حرکت می‌کند. مجوز پکیج MIT است. [English](README.md)

[مستندات](https://spirket.github.io/tour/fa/docs/) · [آزمایشگاه](https://spirket.github.io/tour/fa/#play) · [npm](https://www.npmjs.com/package/@spirket/tour) · [تغییرات](CHANGELOG.md) · [ثبت issue](https://github.com/spirket/tour/issues) · [همه‌ی پکیج‌ها](https://spirket.github.io/fa/packages/)

</div>

[![تور تعاملی روی نقشه، از انتخاب مسیر تا ذخیره‌ی مقصد](https://raw.githubusercontent.com/spirket/tour/main/site/tour.gif)](https://spirket.github.io/tour/fa/#play)

<div dir="rtl">

## نصب

یکی از این دستورها را اجرا کنید:

</div>

```sh
npm install @spirket/tour
pnpm add @spirket/tour
yarn add @spirket/tour
bun add @spirket/tour
```

<div dir="rtl">

همه‌ی مثال‌ها از همین تعریف استفاده می‌کنند. فایل استایل را یک بار در برنامه وارد کنید.

</div>

```ts
// guide.ts
import type { TourOptions } from '@spirket/tour'
import '@spirket/tour/style.css'

export const guide: TourOptions = {
  dir: 'rtl',
  storageKey: 'onboarding-v1',
  labels: { next: 'بعدی', back: 'قبلی', skip: 'رد کردن', finish: 'پایان', close: 'بستن', interact: 'برای ادامه، بخش مشخص‌شده را بزنید.' },
  steps: [
    { title: 'خوش آمدید', body: 'اولین مکان خود را ذخیره کنید.' },
    { target: '#save', title: 'ذخیره‌ی مکان', advanceOnClick: true, side: 'top' }
  ]
}
```

<div dir="rtl">

### React 18 و 19

</div>

```tsx
'use client'
import { useTour } from '@spirket/tour/react'
import { guide } from './guide'

export function Guide() {
  const tour = useTour(guide)
  return <>
    <button onClick={() => tour.start()}>شروع راهنما</button>
    <button id="save">ذخیره</button>
  </>
}
```

<div dir="rtl">

### Vue 3.5 به بعد

</div>

```vue
<script setup lang="ts">
import { useTour } from '@spirket/tour/vue'
import { guide } from './guide'
const tour = useTour(guide)
</script>
<template>
  <button @click="tour.start()">شروع راهنما</button>
  <button id="save">ذخیره</button>
</template>
```

<div dir="rtl">

### جاوااسکریپت خالص

</div>

```js
import { createTour } from '@spirket/tour'
import { guide } from './guide'
const tour = createTour(guide)
document.querySelector('#help').onclick = () => tour.start()
// پیش از حذف صفحه tour.destroy() را صدا بزنید.
```

<div dir="rtl">

## گزینه‌ها

| گزینه | کاربرد |
|---|---|
| steps | آرایه‌ی مرتب قدم‌ها. هر قدم title دارد و می‌تواند body، target، side و before هم داشته باشد. متن‌ها بدون تفسیر HTML نمایش داده می‌شوند. |
| advanceOnClick (در هر قدم) | با مقدار true، تور وقتی جلو می‌رود که کاربر خود المان را بزند. پیش‌فرض false است. |
| target (در هر قدم) | سلکتور CSS، یک المان DOM یا تابعی که المان را برمی‌گرداند. بدون آن، پیام در وسط صفحه نمایش داده می‌شود. |
| side (در هر قدم) | سمت دلخواه کارت: top، bottom، left یا right. اگر جا کم باشد، سمت دیگری انتخاب می‌شود. در صفحه‌ی کوچک، کارت ممکن است روی المان‌های خیلی بزرگ قرار بگیرد. |
| before (در هر قدم) | تابعی که یک AbortSignal می‌گیرد و می‌تواند Promise برگرداند. در هر بار ورود به قدم اجرا می‌شود، حتی هنگام برگشت. هنگام بارگذاری داده، لغو شدن را هم در نظر بگیرید. |
| when (قدم) | تابعی که true یا false برمی‌گرداند. با false، «بعدی»، «قبلی»، start() و شمارنده از این قدم رد می‌شوند. تابع در هر جابه‌جایی اجرا می‌شود، پس می‌تواند به کاربر فعلی یا نتیجه‌ی قدم قبلی بستگی داشته باشد. |
| waitMs | زمان انتظار برای پیدا شدن المان، بعد از پایان before. پیش‌فرض ۲۰۰۰ میلی‌ثانیه است. اگر المان پیدا نشود، تور تمام می‌شود. |
| padding | فاصله‌ی دور المان مشخص‌شده، بر حسب پیکسل CSS. پیش‌فرض ۶ است. |
| storageKey | کلید اختیاری localStorage برای همین دامنه. برای هر تور و هر نسخه کلید جدا بگذارید. با رد کردن یا بستن تور، قدم فعلی می‌ماند و با پایان تور مقدار done ذخیره می‌شود. |
| theme | مقدارهای CSS برای accent، background، color، radius و overlay. متن دکمه سفید است، پس برای accent رنگ تیره انتخاب کنید. |
| dir | مقدار ltr یا rtl. کلیدهای چپ و راست با جهت متن عوض می‌شوند. |
| labels | متن‌های back، next، finish، skip، close، interact و تابع progress(step, total). شمارش progress از یک شروع می‌شود. |
| onShow | بعد از باز شدن هر قدم اجرا می‌شود و شماره‌ی قدم (از صفر) و خود قدم را می‌گیرد. |
| onEnd | دلیل پایان و شماره‌ی آخرین قدم را می‌گیرد. اگر هنوز قدمی نمایش داده نشده باشد، شماره ‎-1 است. دلیل یکی از finish، dismiss، skip، missing، destroy و error است. |

</div>

```ts
const translated: TourOptions = {
  ...guide,
  dir: 'rtl',
  labels: { next: 'بعدی', back: 'قبلی', skip: 'رد کردن', finish: 'پایان', close: 'بستن', interact: 'برای ادامه، بخش مشخص‌شده را بزنید.' },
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

<div dir="rtl">

## چرخه‌ی اجرا و دسترس‌پذیری

برای کنترل تور، متدهای `start(index = 0)`، `goTo(index)`، `next()`، `back()` و `resume()` را صدا بزنید. هر کدام یک Promise با مقدار boolean برمی‌گرداند. شماره‌ی نامعتبر، پیدا نشدن المان و لغو شدن جابه‌جایی مقدار `false` می‌دهند. اگر `before` خطا بدهد، تور با دلیل `error` تمام می‌شود و همان فراخوانی هم خطا می‌دهد. خطاهای دکمه‌های خود تور را با `onEnd` دریافت کنید. بعد از کامل شدن تور، `resume()` مقدار `false` برمی‌گرداند، ولی `start()` همیشه تور را از نو نمایش می‌دهد.

وضعیت فعلی را مستقیم از `active` و `index` بخوانید و برای هماهنگ کردن state برنامه از callbackها استفاده کنید. متد `stop()` تور را می‌بندد. متد `destroy()` علاوه بر آن، هنگام unmount پاک‌سازی می‌کند. در هر لحظه فقط یک تور فعال است. آداپتور React و Vue گزینه‌ها را یک بار در شروع می‌خوانند و هنگام unmount تور را پاک می‌کنند، پس برای المان‌های متغیر از تابع استفاده کنید. وارد کردن پکیج در SSR مشکلی ندارد، ولی تور را بعد از mount و در مرورگر شروع کنید.

### قدم‌های تعاملی

برای هر قدمی که `target` دارد می‌توانید `advanceOnClick: true` بگذارید. المان باید یک دکمه یا لینک فعال باشد تا با صفحه‌کلید هم کار کند. کلیک واقعی به خود المان می‌رسد، حتی اگر کاربر آیکون داخل آن را بزند. تور بعد از کلیک یک قدم جلو می‌رود یا در قدم آخر تمام می‌شود. در این قدم، دکمه‌ی «بعدی» و کلیدهای جهت‌دار در دسترس نیستند، ولی کد شما همچنان می‌تواند `next()` را صدا بزند. متن راهنما را با `labels.interact` تغییر دهید. اگر المان پیدا نشود، تور با دلیل `missing` تمام می‌شود.

قدم‌های دیگر یک پنجره‌ی modal مرورگر هستند و فوکوس روی «بعدی» یا «پایان» قرار می‌گیرد. کلید Escape یا کلیک بیرون از کارت تور را می‌بندد و فوکوس به جای قبلی برمی‌گردد. نور و کارت بین قدم‌ها نرم جابه‌جا می‌شوند و در پایان محو می‌شوند. اگر کاربر در سیستم خود حرکت را کم کرده باشد، این انیمیشن‌ها خاموش‌اند. صفحه‌خوان عنوان و متن هر قدم جدید را می‌خواند. مرورگر باید از HTMLDialogElement و inert پشتیبانی کند. اگر لینکی صفحه‌ی جدیدی باز می‌کند، `storageKey` بگذارید و در صفحه‌ی مقصد `resume()` را صدا بزنید.

## Next.js

تور را در یک client component بسازید. اگر قدم‌ها در چند صفحه هستند، آن کامپوننت را در layout اصلی بگذارید تا با عوض شدن صفحه، تور باز بماند. تابع `before` صفحه‌ی هر قدم را باز می‌کند و بعد تور منتظر المان می‌ماند.

</div>

```tsx
// app/guide.tsx
'use client'

import { useRouter } from 'next/navigation'
import { useTour } from '@spirket/tour/react'
import '@spirket/tour/style.css'

export function Guide() {
  const router = useRouter()
  const tour = useTour({
    dir: 'rtl',
    labels: { next: 'بعدی', back: 'قبلی', skip: 'رد کردن', finish: 'پایان', close: 'بستن' },
    waitMs: 8000,
    steps: [
      { target: '#new-project', title: 'یک پروژه بسازید', before: () => router.push('/') },
      { target: '#members', title: 'اعضای تیم را دعوت کنید', before: () => router.push('/settings') },
    ],
  })
  return <button onClick={() => tour.start()}>شروع راهنما</button>
}
```

```tsx
// app/layout.tsx
import type { ReactNode } from 'react'
import { Guide } from './guide'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <Guide />
        {children}
      </body>
    </html>
  )
}
```

<div dir="rtl">

تابع `before` با دکمه‌ی «قبلی» هم اجرا می‌شود، پس هر قدم صفحه‌ی خودش را مشخص می‌کند. گزینه‌ی `waitMs` بیشترین زمان انتظار برای بارگذاری صفحه است. برای شروع خودکار، `tour.start()` را در `useEffect` صدا بزنید.

## Nuxt

فایل استایل را به تنظیمات Nuxt اضافه کنید. اگر قدم‌ها در چند صفحه هستند، `useTour` را در `app.vue` یا یک layout صدا بزنید تا با عوض شدن صفحه، تور باز بماند. به `<ClientOnly>` یا پلاگین نیازی نیست.

</div>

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
  dir: 'rtl',
  labels: { next: 'بعدی', back: 'قبلی', skip: 'رد کردن', finish: 'پایان', close: 'بستن' },
  waitMs: 8000,
  steps: [
    { target: '#new-project', title: 'یک پروژه بسازید', before: async () => { await navigateTo('/') } },
    { target: '#members', title: 'اعضای تیم را دعوت کنید', before: async () => { await navigateTo('/settings') } },
  ],
})
</script>

<template>
  <button @click="tour.start()">شروع راهنما</button>
  <NuxtPage />
</template>
```

<div dir="rtl">

تابع `before` صفحه‌ی هر قدم را باز می‌کند و بعد تور، حداکثر به اندازه‌ی `waitMs`، منتظر المان می‌ماند. برای شروع خودکار، `tour.start()` را در `onMounted` صدا بزنید.

## مهاجرت از کتابخانه‌ی دیگر

می‌توانید تورها را یکی‌یکی از `driver.js` یا `react-joyride` منتقل کنید. سلکتورها و متن قدم‌ها همان می‌مانند و فقط بعضی نام‌ها تغییر می‌کنند.

### از driver.js

</div>

```ts
// قبل
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

const tour = driver({
  steps: [
    { element: '#save', popover: { title: 'ذخیره‌ی مکان', description: 'در فهرست شما می‌ماند.', side: 'top' } },
  ],
  onDestroyed: () => console.log('closed'),
})
tour.drive()
```

```ts
// بعد
import { createTour } from '@spirket/tour'
import '@spirket/tour/style.css'

const tour = createTour({
  dir: 'rtl',
  steps: [
    { target: '#save', title: 'ذخیره‌ی مکان', body: 'در فهرست شما می‌ماند.', side: 'top' },
  ],
  onEnd: reason => console.log(reason),
})
tour.start()
```

<div dir="rtl">

### از react-joyride

</div>

```tsx
// قبل
import { useJoyride } from 'react-joyride'

const steps = [{ target: '#save', title: 'ذخیره‌ی مکان', content: 'در فهرست شما می‌ماند.', placement: 'top' }]

export function Guide() {
  const { controls, Tour } = useJoyride({ steps })
  return <><button onClick={() => controls.start()}>شروع راهنما</button>{Tour}</>
}
```

```tsx
// بعد
import { useTour } from '@spirket/tour/react'
import '@spirket/tour/style.css'

const steps = [{ target: '#save', title: 'ذخیره‌ی مکان', body: 'در فهرست شما می‌ماند.', side: 'top' as const }]

export function Guide() {
  const tour = useTour({ dir: 'rtl', steps })
  return <button onClick={() => tour.start()}>شروع راهنما</button>
}
```

<div dir="rtl">

### نام گزینه‌ها

- **المان:** گزینه‌ی `element` در driver.js این‌جا `target` است، مانند react-joyride.
- **متن:** به جای `popover.description` یا `content` از `body` استفاده کنید. این مقدار همیشه متن ساده است و HTML یا المان React نمی‌پذیرد، پس آن‌ها را از قدم بیرون ببرید.
- **سمت کارت:** به جای `popover.side` یا `placement` از `side` با مقدار `top`، `bottom`، `left` یا `right` استفاده کنید.
- **ادامه با کلیک:** مقدار `advanceOn: 'click'` در driver.js این‌جا `advanceOnClick: true` است.
- **انتظار برای المان:** به جای `waitForElement` یا `targetWaitTimeout` از `waitMs` استفاده کنید که یک زمان برای کل تور است.
- **پیش از قدم:** نام `before` در react-joyride همان است و این‌جا یک `AbortSignal` می‌گیرد.
- **دکمه‌ها:** به جای `nextBtnText`، `prevBtnText` و `doneBtnText` یا `locale` از `labels.next`، `labels.back` و `labels.finish` استفاده کنید.
- **ظاهر:** به جای `stagePadding` یا `spotlightPadding` از `padding`، به جای `overlayColor` از `theme.overlay` و به جای `primaryColor` از `theme.accent` استفاده کنید.
- **پایان:** به جای `onDestroyed` یا `onEvent` از `onEnd` استفاده کنید که دلیل پایان، مانند `finish` یا `skip`، را می‌گیرد.
- **کنترل:** متد `drive()` این‌جا `start()` است، `moveNext()` همان `next()`، `movePrevious()` همان `back()` و `moveTo(2)` همان `goTo(2)` است.

پکیج Tour مشخص کردن یک المان بدون تور، hint و کامپوننت دلخواه برای کارت را ندارد. اگر به یکی از این‌ها نیاز دارید، برای همان بخش کتابخانه‌ی قبلی را نگه دارید. امکان اضافه‌ی آن `storageKey` است که آخرین قدم را در مرورگر نگه می‌دارد تا `resume()` از همان‌جا ادامه دهد.

## توسعه‌ی پکیج

با Node 24 این دستورها را اجرا کنید:

</div>

```sh
npm ci
npx playwright install --with-deps chromium
npm test
npm run preview
```

<div dir="rtl">

پیش‌نمایش روی پورت 4176 باز می‌شود. سایت از همین README و `README.md` ساخته می‌شود، پس هر تغییر مستندات را در هر دو فایل بنویسید.

</div>
