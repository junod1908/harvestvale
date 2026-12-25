// Daily exchange rates, inventory transfers and capital milestones.
function price(v, j, day, season, weather) {
  const demand = 0.84 + (0.36 * ((day * 13 + v.i * 7 + j * 9) % 17)) / 16
  return Math.max(
    1,
    Math.round(
      v.prices[j] *
        demand *
        (1 + season * 0.05) *
        (1 + ['Sun', 'Rain', 'Storm', 'Frost'].indexOf(weather) * 0.09),
    ),
  )
}
const owns = (i) => g.built.includes(i)
const load = () => g.bag.reduce((a, b) => a + b, 0)
const capacity = (i = g.vehicle) => vehicles[i].capacity + (owns(10) ? 20 : 0)
function pay(n) {
  if (n && g.gold < n) {
    notice('Need ' + (n - g.gold) + ' more gold')
    return false
  }
  g.gold -= n
  return true
}
function rate(v, j) {
  return Math.round(
    price(v, j, g.day, g.seasonIndex, g.weather) *
      (owns(11) && j === 17 ? 1.6 : 1) *
      (owns(12) && v.i ? 1.2 : 1) *
      (owns(1) && !v.i ? 1.2 : 1),
  )
}
function sell(v, item = -1) {
  let total = 0
  g.bag.forEach((n, j) => {
    if (!n || (item >= 0 && j !== item)) return
    total += rate(v, j) * n
    g.goodsSold += n
    record('trade', j, n, v.i)
    record('festival', j, n, v.i)
    g.bag[j] = 0
  })
  if (!total) return notice('Load produce first')
  g.gold += total
  // Later shipments qualify existing buildings for additional commissions.
  for (let id of g.built) record('build', id, 1)
  g.screen = ''
  burst('coin', g.player, '+' + total + ' gold')
  notice('Sold to ' + v.name + '   +' + total + ' gold')
}
function progress() {
  g.worth = g.gold + g.capital
  let t = tiers.findLastIndex((t) => g.worth >= t.worth && g.built.length >= t.built)
  if (t > g.rank) {
    g.rank = t
    g.tier = tiers[t].name
    g.glow = g.time + 3
    burst('tier', g.player, g.tier)
    if (t === 4) openPanel(g.choice === null ? 'choice' : 'win')
    else if (t >= 2 && g.choice === null) openPanel('choice')
  }
}
if (typeof module !== 'undefined') module.exports = { price }
