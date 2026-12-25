// Plot growth and the harvest cycle. A plot is one strip of rows.
function fields() {
  return seq(36, (i) => ({
    x: 3600 + ((i % 6) - 2.5) * 112,
    y: 2700 + Math.floor(i / 6) * 120,
    i,
    crop: i < 12 ? 0 : -1,
    growth: 1,
    wet: false,
  }))
}
function nearPlot(range = 82) {
  return g.plots
    .filter((p) => dist(p, g.player) < range)
    .sort((a, b) => dist(a, g.player) - dist(b, g.player))[0]
}
function grow(dt) {
  for (let p of g.plots.slice(0, g.fields * 12)) {
    if (p.crop < 0) continue
    if (g.weather === 'Rain' || g.weather === 'Storm' || owns(6)) p.wet = true
    let c = crops[p.crop]
    p.growth = Math.min(
      1,
      p.growth +
        (dt / c.seconds) *
          (p.wet ? 1 : 0.22) *
          (g.weather === 'Frost' && !owns(13) ? 0.3 : 1) *
          (c.season === g.seasonIndex ? 1.45 : 1) *
          (owns(15) ? 1.4 : 1),
    )
  }
}
function tend(p, worker = false) {
  if (!worker && g.energy < 4) return notice('Rest for a moment')
  if (p.i >= g.fields * 12) {
    if (pay(110)) {
      g.fields++
      g.capital += 110
      burst('build', p, 'New field')
    }
    return
  }
  if (p.crop < 0) {
    let c = worker ? 0 : g.seed
    if (!pay(crops[c].seed)) return
    p.crop = c
    p.growth = 0
    p.wet = false
    record('plant', c, 1)
    burst('plant', p, crops[c].name)
  } else if (p.growth < 1) {
    if (p.wet) return notice('Growing   ' + Math.floor(p.growth * 100) + '%')
    p.wet = true
    burst('water', p, 'Watered')
  } else {
    const n = (owns(7) ? 6 : 3) + (owns(9) && p.crop === 6 ? 4 : 0)
    if (worker) g.store[p.crop] += n
    else if (load() + n > capacity()) return notice('Cargo full   •   T to sell')
    else g.bag[p.crop] += n
    record('harvest', p.crop, n)
    g.cropsHarvested += n
    burst('harvest', p, '+' + n + ' ' + goods[p.crop])
    p.crop = -1
  }
  if (!worker) g.energy -= 4
}
function craft(j) {
  let src = [13, 6, 0][j - 15],
    n = j === 16 ? 3 : 2
  if (g.bag[src] < n) return notice('Need ' + n + ' ' + goods[src])
  g.bag[src] -= n
  g.bag[j]++
  burst('task', g.player, '+1 ' + goods[j])
  notice(goods[j] + ' ready')
}
