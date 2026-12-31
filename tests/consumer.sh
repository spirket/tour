#!/bin/sh
set -eu
root=$(pwd)
d=$(mktemp -d)
archive=spirket-tour-$(node -p 'require("./package.json").version').tgz
cp "site-dist/$archive" "$d/"
cd "$d"
echo '{"type":"module","private":true}' >package.json
npm install --ignore-scripts --no-audit --no-fund "./$archive"
node --input-type=module -e 'import {createTour} from "@spirket/tour"; if(createTour({steps:[]}).active) throw Error()'
npm install --ignore-scripts --no-audit --no-fund react@19 vue@3.5 @types/react@19
cat > check.ts <<'EOF_TS'
import {createTour, type TourOptions} from '@spirket/tour'
import {useTour as reactTour} from '@spirket/tour/react'
import {useTour as vueTour} from '@spirket/tour/vue'
const options:TourOptions={steps:[{title:'start',target:'#start'}]}
const tour=createTour(options)
const adapters: Array<(o:TourOptions)=>typeof tour>=[reactTour,vueTour]
EOF_TS
$root/node_modules/.bin/tsc --strict --module nodenext --target es2022 --noEmit check.ts
node --input-type=module -e 'import {useTour as a} from "@spirket/tour/react"; import {useTour as b} from "@spirket/tour/vue";import {existsSync} from "node:fs";if(!a||!b||!existsSync(new URL(import.meta.resolve("@spirket/tour/style.css")))) throw Error()'
echo "Isolated package consumer passed"
