// Seeded atlas, inhabitants and economic definitions. Coordinates in valley metres.
const home = { x: 3600, y: 2700 }
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const hash = (n) => {
  let v = Math.sin(n * 78.233 + 19) * 43758.545
  return v - Math.floor(v)
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const river = (y) => 4800 + 130 * Math.sin(y / 410)
const widthAt = (y) => 115 + 360 * Math.exp(-(((y - 1250) / 480) ** 2))
const water = (p) => Math.abs(p.x - river(p.y)) < widthAt(p.y)
const districts = [
  'Fir Heights',
  'Snowcap Pass',
  'Mirror Lake',
  'Sunrise Ridge',
  'Cedar Forest',
  'Heartland',
  'Wheat Plains',
  'Amber Bluffs',
  'Hidden Grove',
  'Clover Downs',
  'Reed Delta',
  'Saffron Hills',
].map((name, i) => ({ name, x: 1200 + (i % 4) * 2400, y: 900 + Math.floor(i / 4) * 1800, i }))
const hubs = [5, 4, 1, 6, 11, 9]
const crops = 'Wheat Corn Carrot Tomato Potato Pumpkin Berry Rye Beet Melon Pea Kale'
  .split(' ')
  .map((name, i) => ({
    name,
    base: 12 + i * 2,
    seed: i * 2,
    seconds: 21 + i * 3,
    season: i % 4,
    color: [
      '#ffce47',
      '#ffe975',
      '#ff8939',
      '#eb4530',
      '#dbc47e',
      '#ff9622',
      '#ab4876',
      '#ffd37f',
      '#ac4051',
      '#95bc47',
      '#75d955',
      '#3a8951',
    ][i],
  }))
const livestock = 'Hen Cow Sheep Duck Goat Alpaca Goose Buffalo'.split(' ').map((name, i) => ({
  name,
  product: ['Egg', 'Milk', 'Wool'][i % 3],
  cost: 50 + 25 * i,
  seconds: 23 + i,
  amount: 2 + Math.floor(i / 2),
}))
const goods = [...crops.map((c) => c.name), 'Egg', 'Milk', 'Wool', 'Cheese', 'Preserves', 'Flour']
const villages = 'Honeyford Pinewick Highfell Goldmere Sunport Mossbank'
  .split(' ')
  .map((name, i) => ({
    name,
    i,
    ...{ x: districts[hubs[i]].x, y: districts[hubs[i]].y - 520 },
    prices: goods.map(
      (_, j) =>
        (crops[j]?.base || [23, 29, 32, 86, 125, 39][j - 12]) * (1 + ((i * 5 + j * 3) % 7) * 0.11),
    ),
  }))
const landmarks = districts.flatMap((d, i) =>
  [
    [0, -520],
    [720, -580],
    [820, 40],
    [620, 640],
    [-70, 590],
    [-740, 550],
    [-800, -130],
    [-610, -640],
  ].map(([x, y], j) => {
    let v = villages.find((v) => hubs[v.i] === i)
    // Keep the central market and field approaches fixed, bend outlying trails.
    let key = i * 8 + j
    if (j || !v) {
      x += (hash(451 + key) - 0.5) * 390
      y += (hash(580 + key) - 0.5) * 285
      if (i === 5 && j === 4) x = -160
    }
    let py = d.y + y,
      px = d.x + x,
      margin = widthAt(py) + 115
    if (Math.abs(px - river(py)) < margin) px = river(py) + Math.sign(d.x - 4800) * margin
    return {
      id: key,
      x: px,
      y: py,
      name:
        !j && v
          ? v.name
          : d.name.split(' ')[0] +
            ' ' +
            ['Lookout', 'Mill', 'Orchard', 'Chapel', 'Well', 'Lodge', 'Beacon', 'Ruins'][j],
      kind:
        !j && v
          ? 'Market'
          : ['Tower', 'Mill', 'Tree', 'Hall', 'Well', 'House', 'Tower', 'Stone'][j],
      v: !j ? v : null,
    }
  }),
)
const routes = []
function edge(a, b) {
  routes.push({ a: landmarks[a], b: landmarks[b] })
}
for (let i = 0; i < 96; i += 8) {
  for (let j = 0; j < 8; j++) edge(i + j, i + ((j + 1) % 8))
  if (i % 32 < 24) edge(i + 2, i + 14)
  if (i < 64) edge(i + 4, i + 32)
  if (i < 56) edge(i, i + 4)
}
const npcs =
  'Ada Kit Ivy Bram Rue Nell Otto Pia Sam Jo Finn Mira Ash Tom Bea Ben May Tess Will Lin Gus Bo Mae Ty Una Eli Dot Leo Elsie Pip Gale Ren Oona Jack Fay Ned'
    .split(' ')
    .map((name, i) => {
      const v = Math.floor(i / 6),
        j = i % 6,
        k = hubs[v] * 8
      return {
        name,
        v,
        job: ['Baker', 'Miller', 'Gardener', 'Weaver', 'Courier', 'Carpenter'][j],
        routine: { dawn: k + 4, day: k + [0, 1, 2, 5, 3, 7][j], dusk: k, night: k + 5 },
        line: [
          'I save the crust for the crows.',
          'I count the sails when I worry.',
          'Every sprout deserves a name.',
          'I weave the colors of home.',
          'No hill has beaten me yet.',
          'I trust good oak and old friends.',
        ][j],
      }
    })
const buildings = [
  'Red Barn',
  'Farm Stall',
  'Windmill',
  'Dairy',
  'Jam Kitchen',
  'Bunkhouse',
  'Irrigation',
  'Smithy',
  'Coach House',
  'Orchard',
  'Warehouse',
  'Bakery',
  'Guild Hall',
  'Greenhouse',
  'Lighthouse',
  'Granary',
].map((name, i) => ({
  name,
  cost: [60, 100, 140, 130, 160, 180, 210, 200, 250, 240, 290, 320, 350, 400, 420, 450][i],
  effect: [
    'Raise livestock',
    'Farm sales +20%',
    'Mill wheat',
    'Make cheese',
    'Cook preserves',
    'Hire helpers',
    'Auto water',
    'Double yields',
    'Faster vehicles',
    'Berry bonus',
    'Cargo +20',
    'Flour +60%',
    'Export +20%',
    'Ignore frost',
    'Boat turbo',
    'Growth +40%',
  ][i],
  x: 3600 + [-310, 310, -495, 485, -635, 620, -165, 155][i % 8],
  y: i < 8 ? 2440 : 2260,
  kind: ['Barn', 'Market', 'Mill'][i] || 'House',
}))
const vehicles = ['Foot', 'Tractor', 'Horse Cart', 'Caravan', 'River Boat'].map((name, i) => ({
  name,
  speed: [210, 285, 385, 235, 545][i],
  capacity: [12, 35, 60, 160, 95][i],
  cost: [0, 135, 75, 260, 120][i],
}))
const tiers = ['Homestead', 'Farm', 'Village', 'Market Town', 'Harvest Empire'].map((name, i) => ({
  name,
  worth: [0, 150, 600, 1600, 3500][i],
  built: [0, 1, 3, 5, 8][i],
}))
const endings = ['Cooperative village', 'Merchant empire', 'Wild valley returned to nature']
const tasks = ['plant', 'harvest', 'deliver', 'trade', 'build', 'festival'].flatMap((type, k) =>
  seq(48, (i) => ({
    type,
    id: k * 48 + i,
    item: type === 'trade' ? ((i % 8) + Math.floor(i / 8)) % 12 : i % 12,
    count:
      type === 'build'
        ? 1
        : type === 'plant'
          ? 1 + Math.floor(i / 12)
          : 2 + 2 * Math.floor(i / 12),
    v: type === 'trade' ? Math.floor(i / 8) : (i + Math.floor(i / 12)) % 6,
    deadline: type === 'festival' ? 1 + (i >> 2) : 12,
    reward: 8 + k * 4 + Math.floor(i / 12) * 5,
  })),
)
if (typeof module !== 'undefined')
  module.exports = {
    districts,
    landmarks,
    routes,
    villages,
    npcs,
    tasks,
    crops,
    livestock,
    buildings,
    vehicles,
    tiers,
    endings,
    goods,
    hash,
  }
