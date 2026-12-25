// HUD, action prompts and paginated keyboard/mouse menus.
function button(x, y, w, h, title, action, bright = false, focused = false) {
  let b = { x, y, w, h, action }
  buttons.push(b)
  let on = hit() === b || focused
  if (bright) box(x, y + 6, w, h, '#8a4723', h / 2)
  if (focused) box(x - 3, y - 3, w + 6, h + 6, gold, 12)
  box(x, y, w, h, on ? '#ffdf7b' : bright ? gold : '#2c5d4e', bright ? h / 2 : 10)
  label(
    title,
    x + w / 2,
    y + h / 2 + 1,
    bright ? 25 : 18,
    on || bright ? ink : cream,
    'center',
    'Arial',
    w - 18,
  )
}
function hud() {
  let goalNow = goal(),
    p = g.target || goalNow.pos
  box(24, 22, 394, 82, ink, 16)
  label(
    g.season +
      '  •  Day ' +
      g.day +
      '/12    ' +
      String(Math.floor(g.hour)).padStart(2, '0') +
      ':' +
      String(Math.floor((g.hour % 1) * 60)).padStart(2, '0') +
      '   ' +
      g.weather,
    45,
    48,
    21,
  )
  label(g.tier, 45, 80, 20, gold, 'left', 'Arial', 165)
  box(226, 74, 163, 11, '#0c2b29', 5)
  box(226, 74, 1.62 * g.energy, 11, '#aada67', 5)
  box(872, 22, 384, 82, ink, 16)
  label(g.gold + ' gold', 894, 48, 22, gold)
  label(vehicles[g.vehicle].name + '   ' + load() + '/' + capacity(), 1232, 48, 20, cream, 'right')
  label('Q   ' + crops[g.seed].name + ' seed   ' + crops[g.seed].seed + 'g', 894, 80, 18)
  label('I   Cargo', 1232, 80, 18, cream, 'right')
  let d = dist(g.player, p)
  let waypoint = directions(p)[0]
  let bearing = Math.atan2(waypoint.y - g.player.y, waypoint.x - g.player.x)
  if (d > 120)
    at(
      640 + Math.cos(bearing) * 470,
      365 + Math.sin(bearing) * 196,
      1,
      () => {
        poly(ink, 22, 0, -15, -18, -10, 0, -15, 18)
        poly(gold, 15, 0, -10, -12, -6, 0, -10, 12)
      },
      bearing,
    )
  if (dist(g.player, home) > 760) {
    label(districts[districtIndex()].name, 640, 49, 27, cream, 'center', 'Georgia', 374, 6)
    label(g.visited.length + ' / 96 found', 640, 81, 18, gold, 'center', 'Arial', 300, 5)
  }
  box(236, 597, 808, 102, ink, 20)
  label(
    g.target
      ? p.name + '   ' + Math.round(d) + ' m' + (waypoint !== p ? '   •   via bridge' : '')
      : goalNow.name,
    640,
    621,
    21,
    gold,
    'center',
  )
  button(252, 646, 278, 40, 'E   ' + context().text, () => command('e'))
  for (let [i, t] of ['B Build', 'T Trade', 'M Map', 'J Jobs', 'H Help'].entries())
    button(542 + i * 98, 646, 92, 40, t, () => command(t[0].toLowerCase()))
}
function listRows() {
  switch (g.screen) {
    case 'build':
      return buildings.map((b, i) => [
        b.name + '   •   ' + b.effect,
        owns(i) ? 'Use' : b.cost + 'g',
        () => build(i),
      ])
    case 'animals':
      return livestock.map((a, i) => [
        a.name + '   •   ' + a.amount + ' ' + a.product,
        a.cost + 'g',
        () => buyAnimal(i),
      ])
    case 'crew':
      return [
        ['Hire helper   ' + g.workers.length + '/4', '90g', hire],
        ['Collect stored wheat', g.store.reduce((a, b) => a + b, 0) + ' goods', withdraw],
      ]
    case 'mill':
      return [['Mill 2 Wheat', 'Flour', () => craft(17)]]
    case 'cargo':
      return goods.map((name, j) => [
        name + '   × ' + g.bag[j],
        crops[j] ? 'Select seed' : 'Inspect',
        () => {
          if (crops[j]) g.seed = j
          notice(name + '   •   ' + g.bag[j] + ' units')
        },
      ])
    case 'jobs':
      return tasks
        .filter(
          (t) =>
            active(t) &&
            (g.localJobs == null ||
              (t.v === g.localJobs && ['trade', 'deliver', 'festival'].includes(t.type))),
        )
        .sort((a, b) => (a.id % 48) - (b.id % 48) || b.id - a.id)
        .map((t) => [
          describe(t),
          '+' + t.reward + 'g',
          () => {
            g.pin = t.id
            g.target = null
            openPanel('')
          },
        ])
    case 'choice':
      return endings.map((e, i) => [
        e,
        ['Share', 'Expand', 'Rewild'][i],
        () => {
          g.choice = i
          if (!i) hireFree()
          if (i === 1) g.gold += 100
          if (i === 2) g.fields = 3
          openPanel(g.rank === 4 ? 'win' : '')
        },
      ])
    case 'talk':
      return [
        [
          'Show local contracts',
          'Jobs',
          () => {
            g.localJobs = g.speaker.v
            openPanel('jobs')
          },
        ],
        ['Goodbye', 'Leave', () => openPanel('')],
      ]
    case 'pause':
      return [
        ['Return to the valley', 'Resume', () => openPanel('')],
        ['Controls & calendar', 'Help', () => openPanel('help')],
        ['Sound   [V]', sound.muted ? 'Off' : 'On', () => sound.toggle()],
        ['Volume   [− / +]', sound.volume + '%', () => sound.adjust(10)],
        ['Reduced motion', g.reduce ? 'On' : 'Off', () => (g.reduce = !g.reduce)],
        ['Sleep to next day', 'N', sleep],
      ]
    case 'win':
    case 'loss':
      return [['Start a fresh year', 'Restart', () => reset('')]]
    default:
      return []
  }
}
function hireFree() {
  if (!owns(5)) {
    g.built.push(5)
    g.buildingsBuilt++
    g.rise[5] = g.time
  }
  if (g.workers.length < 4) g.workers.push({ x: 3600, y: 2600, next: 0 })
  else g.gold += 90
}
function marketRows() {
  let v = localMarket()
  return goods.map((name, j) => [
    name,
    j,
    () => {
      if (v && g.bag[j]) sell(v, j)
      else {
        g.target = villages.reduce((a, b) => (rate(a, j) > rate(b, j) ? a : b))
        openPanel('')
      }
    },
  ])
}
function rows() {
  return g.screen === 'market' ? marketRows() : listRows()
}
function panel() {
  let s = g.screen,
    market = s === 'market',
    w = market ? 736 : 600,
    x = 42
  let name = {
    market: 'Market Exchange',
    build: 'Village Works',
    crew: 'Bunkhouse',
    mill: 'Stone Mill',
    animals: 'Barnyard',
    cargo: 'Inventory',
    jobs: 'Valley Orders',
    talk: g.speaker?.name,
    choice: 'A Charter for the Vale',
    pause: 'Paused',
    help: 'Field Guide',
    win: 'Harvest Empire',
    loss: g.gold <= 0 ? 'Bankrupt' : 'Year’s End',
  }[s]
  box(0, 0, 1280, 720, '#132a3338')
  box(x, 42, w, 636, '#123c35fa', 24)
  label(name, 72, 93, 36, cream, 'left', 'Georgia', w - 150)
  if (!['choice', 'loss', 'win'].includes(s))
    button(x + w - 88, 70, 60, 43, 'Esc', () => openPanel(''))
  let sub = {
    build: g.gold + ' gold   •   ' + g.built.length + '/16 raised   •   Choose to build or use',
    animals: 'Feed for 3g after collecting each yield',
    crew: 'Helpers farm wheat for 4g per day each',
    mill: 'Stone ground flour sells at village markets',
    cargo: load() + '/' + capacity() + ' carried   •   Select a seed to plant',
    jobs: g.tasksDone + '/288 done   •   Pin an order   •   Festivals count sales',
    market:
      (localMarket()?.name || 'Travel to a market') +
      '   •   ' +
      g.gold +
      ' gold   •   Best bids in gold',
    pause: g.season + '   •   Day ' + g.day + '   •   Worth ' + g.worth + 'g',
    talk: g.speaker?.job + '   •   ' + villages[g.speaker?.v]?.name,
    choice: 'How will the village use its first surplus?',
    win: endings[g.choice],
    loss: 'Reach 3,500g worth and raise 8 buildings in 12 days.',
  }
  label(sub[s] || 'Every harvest builds the village', 72, 146, 19, gold, 'left', 'Arial', w - 60)
  let top = 185
  if (s === 'help') {
    ;[
      'WASD / arrows   Move     Shift   Sprint     E   Act',
      'Q   Change seed    I   Cargo    B   Build & use',
      'T   Sell near home or a market    F   Enter shop / mill',
      'M   Pin a landmark    R   Navigate home    J   Orders',
      '1   Tractor 135g     2   Horse cart 75g',
      '3   Caravan 260g     4   Boat at shore 120g',
      'Tab   Cycle owned rides    Same number   Dismount',
      'Harvest with E, then plant and water with E.',
      'Deliver with E at a market. Sell for festival orders.',
      '3 days per season. Rain waters, frost slows growth.',
      'Reach 3,500g worth with 8 buildings by day 12.',
      'N   Sleep    Esc   Pause    V   Mute    − / +   Volume',
    ].forEach((t, i) => label(t, 72, top + i * 38, 18))
    return
  }
  if (['win', 'loss', 'talk', 'choice'].includes(s)) {
    label(
      s === 'talk'
        ? g.speaker.line
        : s === 'choice'
          ? 'Gain a helper, 100g or access to every field.'
          : s === 'loss'
            ? 'Your lease has expired.'
            : [
                'The workers now own the fields together.',
                'Your wagons carry the valley’s seal overseas.',
                'The orchards become a sanctuary for wild birds.',
              ][g.choice],
      72,
      218,
      22,
      cream,
      'left',
      'Georgia',
      w - 56,
    )
    if (s === 'win' || s === 'loss')
      label(
        g.cropsHarvested +
          ' harvested   •   ' +
          g.goodsSold +
          ' sold   •   ' +
          g.tasksDone +
          ' orders',
        72,
        267,
        19,
      )
    top = 318
  }
  if (market) {
    label('Cargo', 72, 194, 17)
    villages.forEach((v, i) => label(v.name, 265 + i * 82, 194, 16, cream, 'center', 'Arial', 78))
    top = 216
  }
  let list = rows(),
    page = Math.floor(g.cursor / 8),
    size = market ? 42 : 49
  list.slice(page * 8, page * 8 + 8).forEach(([t, r, action], i) => {
    let y = top + i * size,
      b = { x: 65, y, w: w - 46, h: size - 4, action }
    buttons.push(b)
    let focus = g.cursor === i + 8 * page
    box(65, y, w - 46, size - 4, focus ? '#487461' : hit() === b ? '#386857' : '#204d42', 8)
    if (focus) box(65, y, 5, size - 4, gold, 3)
    let cy = y + size / 2 - 2
    label(
      t + (market ? ' ×' + g.bag[r] : ''),
      81,
      cy,
      18,
      cream,
      'left',
      'Arial',
      market ? 138 : w - 195,
    )
    if (market) {
      let rates = villages.map((v) => rate(v, r))
      rates.forEach((a, j) =>
        label(a, 265 + j * 82, cy, 19, a === Math.max(...rates) ? gold : cream, 'center'),
      )
    } else label(r, x + w - 42, cy, 18, gold, 'right')
  })
  if (list.length > 8) {
    button(69, 594, 56, 45, '‹', () => cycle(-8))
    label(page + 1 + ' / ' + Math.ceil(list.length / 8), 176, 617, 18, cream, 'center')
    button(225, 594, 56, 45, '›', () => cycle(8))
  }
  if (market) {
    label('Select a row to sell or track the best buyer', 72, 570, 17)
    button(
      365,
      590,
      383,
      54,
      'E   Sell All   •   ' +
        g.bag.reduce((a, n, j) => a + n * (localMarket() ? rate(localMarket(), j) : 0), 0) +
        'g',
      sellAll,
      true,
    )
  } else if (list.length > 1)
    label('↑ ↓   Select     Enter   Confirm', x + w - 30, 618, 17, cream, 'right')
}
