// Automatic contracts, pinned destinations and discovery rewards.
function active(t) {
  return !g.done.includes(t.id) && g.day <= t.deadline
}
function record(type, item, n, v) {
  for (let t of tasks) {
    if (!active(t) || t.type !== type) continue
    if (type === 'build') {
      if (t.id % 16 !== item) continue
      // Foundation, community and regional commissions.
      if (t.id % 48 >= 16 && g.goodsSold < (t.id % 48 >= 32 ? 60 : 15)) continue
    } else if (t.item !== item || (['deliver', 'festival', 'trade'].includes(type) && t.v !== v))
      continue
    g.log[t.id] += n
    if (g.log[t.id] >= t.count) {
      g.done.push(t.id)
      g.tasksDone++
      g.gold += t.reward
      burst('task', g.player, 'Order +' + t.reward)
      if (g.pin === t.id) g.pin = null
    }
  }
}
function describe(t) {
  if (t.type === 'build')
    return (
      'Own ' +
      buildings[t.id % 16].name +
      ' + ' +
      [0, 15, 60][Math.floor((t.id % 48) / 16)] +
      ' sales'
    )
  return (
    t.type.toUpperCase() +
    ' ' +
    g.log[t.id] +
    '/' +
    t.count +
    ' ' +
    goods[t.item] +
    (['trade', 'festival', 'deliver'].includes(t.type) ? ' • ' + villages[t.v].name : '') +
    (t.type === 'festival' ? ' by D' + t.deadline : '')
  )
}
function goal() {
  let t = tasks[g.pin]
  if (t && active(t))
    return {
      name: describe(t),
      pos: ['trade', 'festival', 'deliver'].includes(t.type) ? villages[t.v] : home,
    }
  if (!g.cropsHarvested) return { name: 'Harvest the golden wheat', pos: home }
  if (!g.goodsSold) return { name: 'Sell your load   [T]', pos: home }
  if (!g.built.length) return { name: 'Raise a barn   [B]', pos: home }
  let next = tiers[g.rank + 1] || tiers[4]
  return {
    name:
      next.name +
      '   ' +
      g.worth +
      '/' +
      next.worth +
      'g   •   ' +
      g.built.length +
      '/' +
      next.built +
      ' built',
    pos: home,
  }
}
function discover() {
  for (let l of landmarks)
    if (dist(g.player, l) < 106 && !g.visited.includes(l.id)) {
      g.visited.push(l.id)
      let n = l.id === 64 ? 200 : 9
      g.gold += n
      burst('task', l, l.name + ' +' + n)
      notice(l.name + '   •   ' + g.visited.length + '/96 discovered')
    }
}
