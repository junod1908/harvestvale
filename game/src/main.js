// Simulation coordinator, interaction priority, scene transitions and feedback events.
let g
function reset(shot) {
  g = window.__game = {
    player: { ...home, vx: 0, vy: 0, face: -1 },
    cam: { ...home },
    gold: 35,
    energy: 100,
    rank: 0,
    tier: tiers[0].name,
    capital: 0,
    worth: 35,
    built: [],
    rise: {},
    buildingsBuilt: 0,
    cropsHarvested: 0,
    goodsSold: 0,
    day: 1,
    elapsed: 0,
    time: 0,
    anim: 0,
    vehicle: 0,
    garage: [0],
    tasksDone: 0,
    done: [],
    log: tasks.map(() => 0),
    fields: 1,
    plots: fields(),
    herd: [],
    people: population(),
    friends: [],
    workers: [],
    seed: 0,
    bag: goods.map(() => 0),
    store: goods.map(() => 0),
    visited: [],
    picked: {},
    pin: null,
    choice: null,
    shake: 0,
    thunder: 0,
    bursts: [],
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  }
  clockTick(0)
  if (shot === 'vehicle' || shot === 'market') {
    g.built = [0, 1, 2, 3, 4, 5]
    g.buildingsBuilt = 6
    g.rank = 2
    g.tier = tiers[2].name
    g.capital = 840
    g.gold = 460
    g.worth = 1300
    g.choice = 1
    g.garage = [0, 1, 2]
    g.vehicle = 1
    g.bag[0] = 12
    g.cropsHarvested = 32
    g.goodsSold = 20
    g.fields = 3
    g.plots.forEach((p) => (p.crop = 0))
    g.player.y = g.cam.y = shot === 'market' ? 2275 : 2890
    if (shot === 'market') {
      g.cam.x = 3140
      g.vehicle = 0
      g.player.y = 2320
      g.cam.y = 2300
    }
  }
  if (shot === 'map') g.pin = 243
  openPanel(['cover', 'market', 'map'].includes(shot) ? shot : '')
}
function openPanel(s) {
  g.inside = null
  g.screen = s
  if (s === 'map') g.mapIndex = null
  g.cursor = 0
  buttons = []
  g.message = ''
}
function notice(t) {
  g.message = t
  g.until = performance.now() + 2400
  document.querySelector('output').textContent = t
}
function burst(kind, p, text) {
  // Merge simultaneous order payouts and stack nearby text above the action.
  if (kind === 'task' && text.startsWith('Order')) {
    let previous = g.bursts.find((b) => b.born === g.time && b.kind === 'task')
    if (previous) {
      previous.text = 'Orders +' + (+previous.text.split('+')[1] + Number(text.split('+')[1]))
      return
    }
  }
  let lane = 0
  for (let b of g.bursts)
    if (g.time - b.born < 0.9 && dist(b, p) < 160) lane = Math.max(lane, b.lane + 1)
  g.bursts.push({ ...p, kind, text, born: g.time, lane: lane % 4 })
  sound.cue(kind)
  if (['build', 'storm', 'tier'].includes(kind)) g.shake = 1
}
function effects() {
  g.bursts = g.bursts.filter((b) => g.time - b.born < 1.25)
  for (let b of g.bursts) {
    let t = g.time - b.born,
      p = project(b.x, b.y)
    c.globalAlpha = Math.min(1, (1.25 - t) * 3)
    if (!g.reduce && b.kind !== 'storm')
      for (let i = 0; i < 18; i++) {
        let x = p.x + (hash(i + 5) - 0.5) * 190 * t,
          y = p.y - 45 - t * (85 + hash(i + 8) * 153) + 205 * t * t
        if (b.kind === 'harvest' && i % 4 === 0) ear(x, y, 0.35, i + t * 3)
        else
          oval(
            x,
            y,
            3 + hash(i) * 4,
            6,
            b.kind === 'water' ? '#68d2ff' : b.kind === 'build' ? cream : gold,
          )
      }
    label(
      b.text,
      p.x,
      p.y - 120 - b.lane * 32 - t * 42,
      24 + 6 * Math.sin(Math.min(1, t * 4) * Math.PI),
      gold,
      'center',
      'Arial',
      420,
      6,
    )
  }
  c.globalAlpha = 1
}
function localMarket() {
  return (
    villages.find((v) => dist(v, g.player) < 210) ||
    (dist(home, g.player) < 560 ? villages[0] : null)
  )
}
function sellAll() {
  let v = localMarket()
  if (v) sell(v)
  else notice('Travel to a village or home to sell')
}
function context() {
  let l = landmarks.find((l) => dist(l, g.player) < 100)
  let n = g.people.find((n) => dist(n, g.player) < 49)
  let a = g.herd
    .filter((a) => dist(a, g.player) < 70)
    .sort((a, b) => dist(g.player, a) - dist(g.player, b))[0]
  let i = g.built.find((i) => dist(buildings[i], g.player) < 75)
  let p = nearPlot()
  if (l?.v) {
    let t = tasks.find(
      (t) => active(t) && t.type === 'deliver' && t.v === l.v.i && g.bag[t.item] >= t.count,
    )
    if (t)
      return {
        text: 'Deliver ' + t.count + ' ' + goods[t.item],
        run: () => {
          g.bag[t.item] -= t.count
          g.gold += t.count * rate(l.v, t.item)
          g.goodsSold += t.count
          burst('coin', g.player, '+' + t.count * rate(l.v, t.item) + ' gold')
          record('deliver', t.item, t.count, l.v.i)
        },
      }
  }
  if (n) return { text: 'Talk to ' + n.name, run: () => talk(n) }
  if (a)
    return { text: (a.ready ? 'Collect ' : 'Feed ') + livestock[a.i].name, run: () => collect(a) }
  if (i !== undefined) return { text: buildings[i].name, run: () => facility(i) }
  if (l?.kind === 'Tree')
    return {
      text: 'Pick wild berries',
      run: () => {
        if (g.picked[l.id] === g.day) return notice('Come back tomorrow')
        if (load() + 3 > capacity()) return notice('Make room for 3 berries')
        g.picked[l.id] = g.day
        g.bag[6] += 3
        burst('harvest', l, '+3 Berry')
      },
    }
  if (l?.kind === 'Well')
    return {
      text: 'Drink from well',
      run: () => {
        g.energy = 100
        burst('water', g.player, 'Restored')
      },
    }
  if (l?.v || l?.kind === 'Mill') return { text: 'Enter ' + l.kind, run: () => enter(l) }
  if (p)
    return {
      text:
        p.i >= g.fields * 12
          ? 'Buy field   110g'
          : p.crop < 0
            ? 'Plant ' + goods[g.seed]
            : p.growth >= 1
              ? 'Harvest ' + goods[p.crop]
              : p.wet
                ? 'Check growth'
                : 'Water ' + goods[p.crop],
      run: () => {
        if (g.vehicle === 1 && p.crop >= 0 && p.growth >= 1)
          g.plots
            .filter((q) => q.crop >= 0 && q.growth >= 1 && dist(q, g.player) < 178)
            .forEach((q) => tend(q))
        else tend(p)
      },
    }
  if (localMarket() && load()) return { text: 'Sell cargo', run: sellAll }
  return { text: 'Valley orders', run: () => command('j') }
}
function enter(l) {
  openPanel(l.v ? 'market' : 'mill')
  g.inside = g.screen
}
function sleep() {
  openPanel('')
  let dt = 150 - (g.elapsed % 150)
  grow(dt)
  g.time += dt
  clockTick(dt)
}
function cycle(d) {
  let n = rows().length
  if (n) g.cursor = Math.min(n - 1, (g.cursor + d + n) % n)
}
function command(k) {
  if (k === 'v') return sound.toggle()
  if (['-', '=', '+'].includes(k)) return sound.adjust(k === '-' ? -10 : 10)
  if (g.screen === 'cover') {
    if (['enter', ' ', 'e'].includes(k)) openPanel('')
    return
  }
  if (g.screen) {
    if (
      !['choice', 'win', 'loss'].includes(g.screen) &&
      ['escape', 'b', 't', 'j', 'h', 'm', 'i', 'p'].includes(k)
    ) {
      openPanel('')
      g.inside = null
      return
    }
    if (g.screen === 'map' && k === 'r') {
      openPanel('')
      command('r')
      return
    }
    if (g.screen === 'map') return mapKey(k)
    if (g.screen === 'market' && k === 'e') return sellAll()
    if (k === 'arrowdown' || k === 's') cycle(1)
    if (k === 'arrowup' || k === 'w') cycle(-1)
    if (k === 'arrowright' || k === 'd') cycle(8)
    if (k === 'arrowleft' || k === 'a') cycle(-8)
    if (['enter', 'e', ' '].includes(k)) rows()[g.cursor]?.[2]()
    return
  }
  let menu = {
    b: 'build',
    t: 'market',
    m: 'map',
    j: 'jobs',
    i: 'cargo',
    escape: 'pause',
    p: 'pause',
    h: 'help',
  }[k]
  if (menu) {
    g.localJobs = null
    return openPanel(menu)
  }
  if (k === 'e') context().run()
  if (k === 'q') {
    g.seed = (g.seed + 1) % 12
    notice(crops[g.seed].name + '   •   ' + crops[g.seed].seed + 'g per strip')
  }
  if (k === 'n') sleep()
  if (k === 'r') {
    g.pin = null
    g.target = { ...home, name: 'Home farm' }
    notice('Home marked')
  }
  if (k === 'f') {
    let l = landmarks.find((l) => (l.v || l.kind === 'Mill') && dist(l, g.player) < 160)
    if (l) enter(l)
    else notice('Approach a village stall or windmill')
  }
  if ('1234'.includes(k)) mount(+k)
  if (k === 'tab') mount(g.garage[(g.garage.indexOf(g.vehicle) + 1) % g.garage.length])
}
function interior() {
  box(0, 0, 1280, 720, '#743c27')
  for (let i = 0; i < 23; i++) box(i * 60, 0, 57, 720, '#a45f36')
  box(850, 60, 306, 310, cream, 15)
  box(864, 74, 278, 280, '#8dd4e7')
  oval(1090, 151, 50, 50, '#fff6b8')
  at(1004, 352, 1, () => house('Mill'))
  box(990, 64, 16, 300, brown)
  box(850, 196, 306, 16, brown)
  at(995, 564, 2.6, () => farmer('#639441'))
  box(0, 505, 1280, 215, brown)
  box(0, 505, 1280, 24, '#edac57')
  for (let i = 0; i < 9; i++) ear(815 + i * 51, 553, 1.15, 0.4)
}
let last = performance.now()
function frame(now) {
  let dt = Math.max(0, Math.min(0.06, (now - last) / 1000))
  last = now
  buttons = []
  if (!g.reduce) g.anim += dt
  if (!g.screen) {
    g.time += dt
    g.shake = Math.max(0, g.shake - dt * 2)
    move(dt)
    grow(dt)
    graze()
    work(dt)
    routine(dt)
    discover()
    progress()
    if (!g.screen) clockTick(dt)
    if (g.target && dist(g.target, g.player) < 80) g.target = null
    if (
      !g.target &&
      g.pin === null &&
      g.time > 15 &&
      Math.floor(g.time / 20) !== Math.floor((g.time - dt) / 20)
    ) {
      let j = g.bag.findIndex((n) => n > 0)
      if (j < 0) j = g.seed
      let best = villages.reduce((a, b) => (rate(a, j) > rate(b, j) ? a : b))
      notice(best.name + ' bids ' + rate(best, j) + 'g for ' + goods[j])
    }
  }
  sound.tick()
  if (g.screen === 'cover') cover()
  else {
    if (g.inside && g.screen === g.inside) interior()
    else drawWorld()
    if (g.screen === 'map') atlas()
    else if (g.screen) panel()
    else hud()
    if (g.message && now < g.until) {
      box(414, 112, 452, 42, ink, 21)
      label(g.message, 640, 133, 19, gold, 'center', 'Arial', 424)
    }
  }
  requestAnimationFrame(frame)
}
reset(location.hash.split('=')[1] || 'cover')
frame(performance.now())
