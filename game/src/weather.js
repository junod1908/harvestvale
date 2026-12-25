// Twelve days, three per season. Local time starts at 8 AM.
function clockTick(dt) {
  let before = g.day
  g.elapsed += dt
  g.day = 1 + Math.floor(g.elapsed / 150)
  if (g.day > 12) {
    openPanel('loss')
    return
  }
  g.hour = (8 + ((g.elapsed % 150) * 24) / 150) % 24
  g.seasonIndex = Math.floor((g.day - 1) / 3)
  g.season = ['Spring', 'Summer', 'Autumn', 'Winter'][g.seasonIndex]
  g.phase =
    g.hour < 5 || g.hour >= 21 ? 'night' : g.hour < 9 ? 'dawn' : g.hour < 18 ? 'day' : 'dusk'
  g.weather = [
    'Sun',
    'Rain',
    'Sun',
    'Sun',
    'Storm',
    'Sun',
    'Rain',
    'Sun',
    'Storm',
    'Frost',
    'Sun',
    'Frost',
  ][g.day - 1]
  if (before !== g.day) {
    g.energy = 100
    g.gold -= 5 + g.workers.length * 4
    notice(g.season + '   •   ' + g.weather + '   •   New market prices')
  }
  if (g.weather === 'Storm' && g.time > g.thunder) {
    g.thunder = g.time + 9
    burst('storm', g.player, '')
  }
}
