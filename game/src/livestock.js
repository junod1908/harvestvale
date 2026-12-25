// Grazing, feeding and timed produce.
function buyAnimal(i) {
  let a = livestock[i]
  if (!pay(a.cost)) return
  g.herd.push({ i, x: 3270, y: 2520, ready: g.time + a.seconds })
  g.capital += a.cost
  g.screen = ''
  burst('animal', g.herd.at(-1), a.name)
}
function graze() {
  g.herd.forEach((a, i) => {
    a.x = 3240 + 115 * Math.sin(g.time * 0.21 + i * 4)
    a.y = 2530 + 60 * Math.cos(g.time * 0.35 + i * 7)
  })
}
function collect(a) {
  const t = livestock[a.i]
  if (!a.ready) {
    if (!pay(3)) return
    a.ready = g.time + t.seconds
    burst('animal', a, 'Fed')
  } else if (a.ready > g.time) notice('Ready in ' + Math.ceil(a.ready - g.time) + 's')
  else {
    if (load() + t.amount > capacity()) return notice('Sell cargo first')
    g.bag[goods.indexOf(t.product)] += t.amount
    a.ready = 0
    burst('animal', a, '+' + t.amount + ' ' + t.product)
  }
}
