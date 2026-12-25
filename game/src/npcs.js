// Villagers walk to work and find shelter in bad weather.
function population() {
  return npcs.map((n, i) => ({
    ...n,
    i,
    x: villages[n.v].x + [230, -213, -150, 163, 295, -324][i % 6],
    y: villages[n.v].y + 22 + hash(i + 60) * 90,
  }))
}
function routine(dt) {
  for (let n of g.people) {
    let phase = g.weather === 'Storm' ? 'night' : g.weather === 'Rain' ? 'dusk' : g.phase
    let dest = landmarks[n.routine[phase]],
      x = dest.x + Math.cos(n.i * 5) * 100,
      y = dest.y + 80 + Math.sin(n.i * 5) * 65
    let step = Math.min(1, (dt * 105) / (Math.hypot(x - n.x, y - n.y) || 1))
    n.x += (x - n.x) * step
    n.y += (y - n.y) * step
  }
}
function talk(n) {
  g.speaker = n
  openPanel('talk')
  if (!g.friends.includes(n.name)) {
    g.friends.push(n.name)
    g.energy = 100
    g.gold += 5
  }
}
