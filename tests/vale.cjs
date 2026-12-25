// Offline data, connectivity and economy regression checks.
const assert = require('node:assert/strict')
const data = require('../game/src/world-data.js')
const { price } = require('../game/src/economy.js')
let counts = {
  districts: 12,
  landmarks: 96,
  tasks: 288,
  routes: 120,
  villages: 6,
  npcs: 36,
  crops: 12,
  livestock: 8,
  buildings: 16,
  vehicles: 5,
  tiers: 5,
  endings: 3,
}
for (let [name, count] of Object.entries(counts)) assert.equal(data[name].length, count, name)
const { tasks, villages, landmarks, buildings, routes, tiers, npcs } = data
assert.equal(new Set(landmarks.map((l) => l.name)).size, 96)
assert.equal(new Set(npcs.map((n) => n.name)).size, 36)
for (let n of npcs) {
  assert(n.job && n.line)
  for (let k of ['dawn', 'day', 'dusk', 'night']) assert(landmarks[n.routine[k]])
}
assert.equal(new Set(routes.map(({ a, b }) => [a.id, b.id].sort().join('-'))).size, 120)
let reachable = new Set([landmarks[0]])
for (let l of reachable)
  for (let { a, b } of routes) {
    if (l === a) reachable.add(b)
    if (l === b) reachable.add(a)
  }
assert.equal(reachable.size, 96)
for (let l of landmarks) assert(l.x > 0 && l.y > 0 && l.x < 9600 && l.y < 5400)
for (let type of ['plant', 'harvest', 'deliver', 'trade', 'build', 'festival']) {
  let group = tasks.filter((t) => t.type === type)
  assert.equal(group.length, 48)
  assert(group.every((t) => t.reward > 0 && t.count > 0 && villages[t.v]))
}
for (let i = 0; i < 12; i++) {
  let today = villages.map((v) => price(v, i, 1, 0, 'Sun'))
  assert(new Set(today).size >= 3)
  assert(villages.some((v, j) => price(v, i, 2, 0, 'Sun') !== today[j]))
  assert(villages.some((v, j) => price(v, i, 1, 2, 'Rain') !== today[j]))
  assert(today.every((n) => n > 0 && Number.isInteger(n)))
}
assert(buildings.every((b) => b.cost > 0 && Number.isFinite(b.x + b.y)))
assert(35 + price(villages[0], 0, 1, 0, 'Sun') * 3 >= buildings[0].cost)
assert(
  tiers.every((t, i) => i === 0 || (t.worth > tiers[i - 1].worth && t.built > tiers[i - 1].built)),
)
assert.equal(tiers.at(-1).name, 'Harvest Empire')
console.log(
  'PASS',
  Object.entries(counts)
    .map(([k, n]) => n + ' ' + k)
    .join(', '),
)
