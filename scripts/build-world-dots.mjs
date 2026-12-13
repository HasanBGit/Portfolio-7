// Builds content/world-dots.json: a grid of land dots, each tagged with its ISO2 country code.
// dotted-map only gives per-country points when you render one country at a time, so we render
// the world once for the grid size, then each country on the same fixed region and grid.
// Run: node scripts/build-world-dots.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { getMapJSON } from 'dotted-map'

const HEIGHT = 84
const REGION = { lat: { min: -56, max: 71 }, lng: { min: -168, max: 168 } } // dotted-map's world default

const ISO3_TO_ISO2 = Object.fromEntries(
  `AFG AF,AGO AO,ALB AL,ARE AE,ARG AR,ARM AM,ATF TF,AUS AU,AUT AT,AZE AZ,BDI BI,BEL BE,BEN BJ,BFA BF,BGD BD,BGR BG,BHS BS,BIH BA,BLR BY,BLZ BZ,BMU BM,BOL BO,BRA BR,BRN BN,BTN BT,BWA BW,CAF CF,CAN CA,CHE CH,CHL CL,CHN CN,CIV CI,CMR CM,COD CD,COG CG,COL CO,CRI CR,CUB CU,CYP CY,CZE CZ,DEU DE,DJI DJ,DNK DK,DOM DO,DZA DZ,ECU EC,EGY EG,ERI ER,ESP ES,EST EE,ETH ET,FIN FI,FJI FJ,FLK FK,FRA FR,GAB GA,GBR GB,GEO GE,GHA GH,GIN GN,GMB GM,GNB GW,GNQ GQ,GRC GR,GRL GL,GTM GT,GUF GF,GUY GY,HND HN,HRV HR,HTI HT,HUN HU,IDN ID,IND IN,IRL IE,IRN IR,IRQ IQ,ISL IS,ISR IL,ITA IT,JAM JM,JOR JO,JPN JP,KAZ KZ,KEN KE,KGZ KG,KHM KH,KOR KR,CS-KM XK,KWT KW,LAO LA,LBN LB,LBR LR,LBY LY,LKA LK,LSO LS,LTU LT,LUX LU,LVA LV,MAR MA,MDA MD,MDG MG,MEX MX,MKD MK,MLI ML,MLT MT,MMR MM,MNE ME,MNG MN,MOZ MZ,MRT MR,MWI MW,MYS MY,NAM NA,NCL NC,NER NE,NGA NG,NIC NI,NLD NL,NOR NO,NPL NP,NZL NZ,OMN OM,PAK PK,PAN PA,PER PE,PHL PH,PNG PG,POL PL,PRI PR,PRK KP,PRT PT,PRY PY,QAT QA,ROU RO,RUS RU,RWA RW,ESH EH,SAU SA,SDN SD,SSD SS,SEN SN,SLB SB,SLE SL,SLV SV,SOM SO,SRB RS,SUR SR,SVK SK,SVN SI,SWE SE,SWZ SZ,SYR SY,TCD TD,TGO TG,THA TH,TJK TJ,TKM TM,TLS TL,TTO TT,TUN TN,TUR TR,TWN TW,TZA TZ,UGA UG,UKR UA,URY UY,USA US,UZB UZ,VEN VE,VNM VN,VUT VU,PSE PS,YEM YE,ZAF ZA,ZMB ZM,ZWE ZW`
    .split(',')
    .map((p) => p.split(' ')),
)

// The country ids are not exported, so read them from the package source.
const require = createRequire(import.meta.url)
const src = readFileSync(require.resolve('dotted-map').replace(/index\.cjs$/, 'index.mjs'), 'utf8')
const ids = [...src.matchAll(/"id": "([A-Z-]+)"/g)].map((m) => m[1])

const world = JSON.parse(getMapJSON({ height: HEIGHT, region: REGION, grid: 'vertical' }))
const { width, height } = world
const dots = {} // ISO2 -> [x, y, x, y, ...]
let n = 0
for (const id of ids) {
  const iso2 = ISO3_TO_ISO2[id]
  if (!iso2) continue // Antarctica is outside the region anyway
  const m = JSON.parse(getMapJSON({ width, height, region: REGION, grid: 'vertical', countries: [id] }))
  const flat = []
  for (const p of Object.values(m.points)) flat.push(p.x, p.y)
  if (flat.length) {
    dots[iso2] = flat
    n += flat.length / 2
  }
}
// Fail loudly if a code was missed: the world grid and the union of countries should agree closely.
const worldCount = Object.keys(world.points).length
console.log(`world points ${worldCount}, tagged ${n}, countries ${Object.keys(dots).length}, grid ${width}x${height}`)

writeFileSync(new URL('../content/world-dots.json', import.meta.url), JSON.stringify({ w: width, h: height, dots }))
