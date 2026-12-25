// Construction, facilities and the hired farm crew.
function build(i) {
  let b = buildings[i]
  if (owns(i)) return facility(i)
  if (dist(g.player, home) > 870) return notice('Return home to build   •   R')
  if (!pay(b.cost)) return
  g.capital += b.cost
  g.built.push(i)
  g.buildingsBuilt++
  g.rise[i] = g.time
  g.screen = ''
  record('build', i, 1)
  burst('build', b, b.name)
  notice(b.name + ' raised   •   ' + b.effect)
}
function facility(i) {
  if (i === 0) openPanel('animals')
  else if (i === 5) openPanel('crew')
  else if (i === 1) openPanel('market')
  else if (i === 2) enter({ kind: 'Mill' })
  else if (i === 3 || i === 4) craft(i + 12)
  else notice(buildings[i].effect + '   •   Active')
}
function hire() {
  if (g.workers.length >= 4) return notice('Crew full')
  if (!pay(90)) return
  g.workers.push({ x: 3600, y: 2500, next: 0 })
  notice('Helper hired   •   Collect crops at bunkhouse')
}
function work(dt) {
  g.workers.forEach((w, i) => {
    if (!w.plot || (w.plot.crop >= 0 && w.plot.wet && w.plot.growth < 1))
      w.plot = g.plots
        .slice(0, g.fields * 12)
        .find((p, j) => j % 4 === i && (p.crop < 0 || !p.wet || p.growth >= 1))
    if (!w.plot) return
    let d = dist(w, w.plot)
    if (d > 6) {
      w.x += ((w.plot.x - w.x) * dt * 100) / d
      w.y += ((w.plot.y - w.y) * dt * 100) / d
    } else if (g.time > w.next) {
      tend(w.plot, true)
      w.next = g.time + 3
      w.plot = null
    }
  })
}
function withdraw() {
  if (dist(home, g.player) > 800) return notice('Collect at home')
  g.store.forEach((n, i) => {
    let k = Math.min(n, capacity() - load())
    g.store[i] -= k
    g.bag[i] += k
  })
}
