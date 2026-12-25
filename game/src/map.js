// Atlas projection uses the same route endpoints, shores and sites as movement.
function atlas() {
  box(32, 24, 1216, 672, ink, 26)
  label('Valley Atlas', 67, 74, 37, cream, 'left', 'Georgia')
  label(
    g.visited.length + ' / 96 discovered    •    Click a site or use arrows + Enter',
    370,
    75,
    19,
  )
  button(1110, 47, 105, 46, 'Close', () => openPanel(''))
  const X = (x) => 74 + x * 0.118,
    Y = (y) => 120 + y * 0.092
  for (let d of districts) {
    let x = X(d.x - 1200),
      y = Y(d.y - 900)
    box(
      x,
      y,
      283,
      165,
      [
        '#8eac8d',
        '#b4c4ad',
        '#92b891',
        '#aec18a',
        '#709660',
        '#bbcc78',
        '#e0b959',
        '#ce995c',
        '#81a656',
        '#abc568',
        '#92b688',
        '#dcb869',
      ][d.i],
    )
  }
  for (let y = 0; y < 5400; y += 30)
    box(X(river(y) - widthAt(y)), Y(y), widthAt(y) * 0.236, 4, '#318caa')
  for (let { a, b } of routes) line('#fff3c2', 3, X(a.x), Y(a.y), X(b.x), Y(b.y))
  let target = landmarks[g.mapIndex] || g.target || goal().pos
  let points = [g.player, ...directions(target)]
  c.setLineDash([7, 6])
  for (let j = 1; j < points.length; j++)
    line(ink, 3, X(points[j - 1].x), Y(points[j - 1].y), X(points[j].x), Y(points[j].y))
  c.setLineDash([])
  for (let d of districts) {
    let x = X(d.x),
      y = Y(d.y) + (Math.abs(d.x - g.player.x) < 430 && Math.abs(d.y - g.player.y) < 175 ? 32 : 0)
    let w = d.name.length * 8.6 + 16
    box(x - w / 2, y - 11, w, 22, '#fff4d4df', 9)
    label(d.name, x, y, 15, ink, 'center')
  }
  for (let l of landmarks) {
    let x = X(l.x),
      y = Y(l.y)
    oval(x, y, 7, 7, cream)
    oval(x, y, 5, 5, g.visited.includes(l.id) ? '#428147' : ink)
    if (l.v) {
      box(x - 60, y - 12, 120, 25, red, 9)
      label(l.name, x, y, 16, cream, 'center')
    }
    let w = l.v ? 115 : 22
    buttons.push({
      x: x - w / 2,
      y: y - 12,
      w,
      h: 24,
      action: () => {
        g.target = l
        openPanel('')
      },
      name: l.name,
    })
  }
  for (let i of g.built) box(X(buildings[i].x), Y(buildings[i].y), 7, 7, brown)
  let x = X(target.x),
    y = Y(target.y)
  poly(ink, x, y - 3, x - 15, y - 31, x + 15, y - 31)
  poly(gold, x, y - 9, x - 10, y - 28, x + 10, y - 28)
  oval(X(g.player.x), Y(g.player.y), 10, 10, cream)
  oval(X(g.player.x), Y(g.player.y), 7, 7, '#1654ae')
  label('●  You      ▼  Destination      ●  Landmark', 74, 654, 18, cream)
  label(hit()?.name || target.name || 'Home farm', 1198, 654, 22, gold, 'right')
}
function mapKey(key) {
  let offset = { arrowleft: -1, arrowright: 1, arrowdown: 8, arrowup: -8 }[key]
  if (offset) g.mapIndex = ((g.mapIndex ?? 40) + offset + 96) % 96
  if (key === 'enter' || key === 'e') {
    g.target = landmarks[g.mapIndex] || goal().pos
    openPanel('')
  }
}
