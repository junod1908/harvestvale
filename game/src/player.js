// Vehicle purchase, shoreline transitions, road bonuses and inertial follow camera.
function road(p) {
  return routes.some(({ a, b }) => {
    let x = b.x - a.x,
      y = b.y - a.y
    let t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y)))
    return Math.hypot(p.x - a.x - t * x, p.y - a.y - t * y) < 52
  })
}
function mount(i) {
  const p = g.player
  if (i === g.vehicle) i = 0
  if (load() > capacity(i)) return notice('Sell cargo before switching')
  let bank = river(p.y) + Math.sign(p.x - river(p.y) || 1) * widthAt(p.y)
  if ((i === 4 || g.vehicle === 4) && Math.abs(p.x - bank) > 100)
    return notice('Move within 100 m of a riverbank')
  if (!g.garage.includes(i)) {
    if (!pay(vehicles[i].cost)) return
    g.capital += vehicles[i].cost
    g.garage.push(i)
  }
  if (i === 4 || g.vehicle === 4) p.x = bank + (i === 4 ? -12 : 12) * Math.sign(bank - river(p.y))
  g.vehicle = i
  notice(vehicles[i].name + '   •   Holds ' + capacity())
}
function move(dt) {
  const p = g.player,
    v = g.vehicle
  let dx = +(held.has('d') || held.has('arrowright')) - +(held.has('a') || held.has('arrowleft'))
  let dy = +(held.has('s') || held.has('arrowdown')) - +(held.has('w') || held.has('arrowup'))
  let r = Math.max(1, Math.hypot(dx, dy))
  let speed =
    vehicles[v].speed *
    (road(p) || (v === 1 && nearPlot(90)) ? (v === 1 ? 1.65 : 1.18) : 1) *
    (v && owns(8) ? 1.25 : 1) *
    (v === 4 && owns(14) ? 1.6 : 1)
  if (!v && held.has('shift') && g.energy > 5) {
    speed *= 1.6
    g.energy -= dt * 6
  } else g.energy = Math.min(100, g.energy + dt * (dx || dy ? 2 : 6))
  if (dx) p.face = Math.sign(dx)
  for (let k of ['x', 'y']) {
    let vk = 'v' + k
    p[vk] += (((k === 'x' ? dx : dy) * speed) / r - p[vk]) * (1 - Math.exp(-dt * (v ? 6 : 11)))
    let q = { ...p, [k]: p[k] + p[vk] * dt }
    if (
      q.x > 40 &&
      q.x < 9560 &&
      q.y > 40 &&
      q.y < 5360 &&
      (v === 4 ? water(q) : !water(q) || road(q))
    )
      p[k] = q[k]
    else p[vk] = 0
    g.cam[k] += (p[k] + p[vk] * (g.reduce ? 0 : 0.22) - g.cam[k]) * (1 - Math.exp(-dt * 5))
  }
}
// Keep navigation on a usable crossing when a destination lies across the river.
function directions(goal) {
  let p = g.player
  let side = (o) => Math.sign(o.x - river(o.y))
  if (g.vehicle === 4 || (side(p) === side(goal) && !water(p))) return [goal]
  let best = Infinity,
    route = [goal]
  for (let { a, b } of routes) {
    if (side(a) === side(b)) continue
    if (side(b) !== side(goal)) [a, b] = [b, a]
    let cost = dist(p, a) + dist(a, b) + dist(b, goal)
    if (cost < best) {
      best = cost
      let along = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / dist(a, b) ** 2
      route =
        along > 0 &&
        along < 1 &&
        Math.abs((p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x)) / dist(a, b) < 48
          ? [b, goal]
          : [a, b, goal]
    }
  }
  return route
}
