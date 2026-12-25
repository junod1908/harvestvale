// Perspective ground plane with depth-sorted vector sprites and atmospheric light.
const scenery = seq(1540, (i) => {
  let d = districts[i % 12]
  return { x: d.x + hash(i + 10) * 2400 - 1200, y: d.y + hash(i + 472) * 1800 - 900, i }
}).filter(
  (p) =>
    !water(p) &&
    !road(p) &&
    dist(home, p) > 780 &&
    landmarks.every((l) => dist(p, l) > 155) &&
    (p.i % 12 === 4 || p.i % 12 === 8 || hash(p.i + 73) > 0.63),
)
function project(x, y) {
  let s = 670 / Math.max(90, 670 + g.cam.y - y)
  return { x: 640 + (x - g.cam.x) * s, y: 165 + 290 * s, s }
}
function ground(f, ...coords) {
  let out = []
  for (let j = 0; j < coords.length; j += 2) {
    let p = project(coords[j], coords[j + 1])
    out.push(p.x, p.y)
  }
  poly(f, ...out)
}
function strip(a, b, w, f) {
  let r = Math.atan2(b.y - a.y, b.x - a.x),
    x = w * Math.sin(r),
    y = -w * Math.cos(r)
  ground(f, a.x - x, a.y - y, a.x + x, a.y + y, b.x + x, b.y + y, b.x - x, b.y - y)
}
function terrain() {
  sky(217, g.cam.x)
  box(
    0,
    215,
    1280,
    510,
    grad(
      215,
      485,
      '#b6c855',
      g.season === 'Winter'
        ? '#d5e6cf'
        : g.season === 'Autumn'
          ? '#bd9937'
          : [
              '#688e68',
              '#aac5ad',
              '#9bbb72',
              '#c7b355',
              '#5c923a',
              '#82b63f',
              '#c3ae39',
              '#bf8847',
              '#467e42',
              '#96c149',
              '#77a65c',
              '#c6983f',
            ][districtIndex()],
      '#487e39',
    ),
  )
  let top = Math.floor((g.cam.y - 3300) / 80) * 80
  for (let i = top; i < g.cam.y + 400; i += 80) {
    let l = river(i),
      r = river(i + 80),
      a = widthAt(i),
      b = widthAt(i + 80)
    for (let j of [16, 0])
      ground(
        j ? '#e7c078' : i % 160 ? '#36aeb8' : '#40b7be',
        l - a - j,
        i,
        l + a + j,
        i,
        r + b + j,
        i + 80,
        r - b - j,
        i + 80,
      )
    let p = project(l + Math.sin(i + g.anim) * a * 0.7, i)
    box(p.x, p.y, p.s * 53, 2, '#fcffcc93')
  }
  for (let { a, b } of routes) {
    if (Math.min(a.y, b.y) > g.cam.y + 400 || Math.max(a.y, b.y) < top) continue
    let bridge = (a.x - 4800) * (b.x - 4800) < 0
    strip(a, b, 52, bridge ? brown : '#c7964b')
    strip(a, b, 45, bridge ? '#d98e47' : '#f3cb7a')
    if (bridge)
      for (let t = 0; t < 1; t += 0.02)
        strip(
          { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t },
          { x: a.x + (b.x - a.x) * (t + 0.003), y: a.y + (b.y - a.y) * (t + 0.003) },
          45,
          '#975430',
        )
  }
  for (let i = 0; i < 600; i++) {
    let x = hash(i + 23) * 1700,
      y = hash(i + 456) * 1450
    x += Math.floor((g.cam.x - x + 850) / 1700) * 1700
    y += Math.floor((g.cam.y - y + 310) / 1450) * 1450
    if (water({ x, y })) continue
    let p = project(x, y)
    box(p.x, p.y, 9 * p.s, 3 * p.s, i % 7 ? '#d1db534a' : cream)
  }
}
let sprites = []
function add(o, fn, scale = 1, crop = false) {
  let p = project(o.x, o.y)
  if (o.y - g.cam.y < 365 && o.y - g.cam.y > -3200 && p.x > -240 * p.s && p.x < 1280 + 240 * p.s)
    sprites.push({ ...p, fn, scale, crop })
}
function fieldArt(p) {
  let active = p.i < g.fields * 12
  ground(
    !active ? '#9bac47' : p.wet ? '#653c28' : '#99532e',
    p.x - 55,
    p.y - 58,
    p.x + 55,
    p.y - 58,
    p.x + 55,
    p.y + 58,
    p.x - 55,
    p.y + 58,
  )
  for (let j = 0; j < 5; j++) {
    let x = p.x - 48 + j * 22
    ground(
      !active ? '#aabd51' : p.crop < 0 ? '#c67e42' : p.growth < 1 ? '#51913c' : '#edac24',
      x,
      p.y - 58,
      x + 16,
      p.y - 58,
      x + 16,
      p.y + 58,
      x,
      p.y + 58,
    )
  }
  if (p.crop < 0 || !active) return
  for (let k = 0; k < 5; k++)
    add(
      { x: p.x, y: p.y - 42 + k * 23 },
      () => {
        let ripe = p.growth >= 1,
          wheat = p.crop === 0 || p.crop === 7
        for (let j = 0; j < 8; j++) {
          let x = -51 + j * 14 + hash(j + k) * 5,
            h = (18 + hash(k * 13 + j) * 20) * (0.4 + 0.6 * p.growth),
            dx = Math.sin(g.anim * 2 + j * 0.1) * 4
          poly(
            ripe && wheat ? '#ffd545' : '#98ca38',
            x,
            0,
            x - 8,
            -h * 0.69,
            x + dx,
            -h,
            x + 6,
            -h * 0.46,
            x + 5,
            0,
          )
          if (ripe && wheat) {
            oval(x + dx, -h, 4, 12, j % 2 ? '#fff08a' : '#ffbf21', 0.25)
            line('#ffee80', 1, x + dx, -h, x + dx + 5, -h - 17)
          } else if (ripe) oval(x, -h * 0.7, 7, 7, crops[p.crop].color)
        }
      },
      1,
      true,
    )
}
function ride() {
  const v = g.vehicle,
    step = Math.sin(g.anim * 13) * Math.min(4, Math.hypot(g.player.vx, g.player.vy) / 42)
  c.scale(-g.player.face, 1)
  if (!v) return farmer(red, step)
  if (v === 1) return tractor()
  if (v === 4) {
    farmer()
    poly('#804429', -109, -52, -62, -6, 65, -6, 95, -41)
    line(cream, 5, -98, -43, 92, -37)
    return
  }
  farmer()
  box(0, -58, 105, 42, '#ad5e2a')
  if (v === 3) box(14, -110, 100, 60, cream, 15)
  wheel(48, -25, 24)
  line(brown, 7, 20, -35, -82, -36)
  for (let j = 0; j < 4; j++)
    line(brown, 8, -100 + j * 14, -44, -100 + j * 14 + step * (j % 2 ? 2 : -2), -3)
  oval(-81, -53, 46, 22, brown)
  oval(-113, -72, 16, 34, brown, -0.4)
  oval(-130, -88, 23, 14, brown)
  oval(-126, -92, 3, 3, cream)
}
function drawLocation(l) {
  if (l.v) {
    for (let j of [-3, -2, -1, 1, 2, 3]) {
      let o = { x: l.x + j * 155, y: l.y - 120 - Math.abs(j % 2) * 120 }
      add(o, () => house(j === -2 ? 'Mill' : j === 2 ? 'Barn' : 'House', Math.abs(j)), 1.13)
    }
  }
  add(
    l,
    () => {
      if (l.kind === 'Tree') {
        tree(1)
        if (g.picked[l.id] !== g.day)
          for (let j = 0; j < 14; j++)
            oval(Math.sin(j * 6.7) * 39, -83 - 44 * hash(j + 5), 6, 7, red)
      } else if (l.kind === 'Stone') poly('#727676', -41, 0, -30, -82, 0, -112, 38, -71, 44, 0)
      else if (l.kind === 'Tower') {
        box(-33, -167, 66, 167, '#e9cc98')
        poly(red, -49, -158, 0, -235, 49, -158)
        box(-12, -136, 24, 42, ink)
      } else house(l.kind, l.id)
      if (dist(g.player, l) < 600 || (l.v && dist(g.player, l) < 1100)) {
        box(-104, 6, 208, 33, ink, 16)
        label(l.name, 0, 23, 22, cream, 'center', 'Arial', 190)
      }
    },
    l.v ? 1.4 : 1,
  )
}
function drawWorld() {
  c.save()
  let shake = g.reduce ? 0 : g.shake * g.shake
  c.translate(Math.sin(g.anim * 66) * shake * 5, Math.cos(g.anim * 57) * shake * 4)
  terrain()
  sprites = []
  for (let t of scenery) add(t, () => wilds(t), 0.72 + hash(t.i) * 0.64)
  for (let l of landmarks) drawLocation(l)
  for (let i = 0; i < Math.min(6, Math.floor(g.goodsSold / 12)); i++) {
    add({ x: 3600 + [-465, 465, 665, -665, 830, -830][i], y: 2080 }, () => house('House', i))
  }
  for (let i = 0; i < 100; i++) {
    let x = 5210 + (i % 10) * 112,
      y = 2250 + Math.floor(i / 10) * 120
    if (dist(g.cam, { x, y }) < 1400) fieldArt({ x, y, crop: 0, growth: 1, i: 0 })
  }
  for (let p of g.plots) if (dist(g.cam, p) < 1600) fieldArt(p)
  for (let i of g.built) {
    let b = buildings[i]
    add(b, () => {
      c.scale(1, 1 - Math.pow(Math.max(0, 1 - (g.time - g.rise[i])), 3))
      house(b.kind, i)
    })
  }
  for (let i = 0; i < Math.min(20, g.rank * 3 + Math.ceil(g.goodsSold / 5)); i++) {
    let x = 3140 + i * 48
    add({ x, y: 2595 }, () => {
      box(-22, -30, 44, 7, '#f2c77d')
      box(-24, -42, 8, 42, brown)
      if (i % 4 === 0) {
        box(-25, -85, 7, 75, brown)
        oval(-22, -86, 12, 15, gold)
        oval(-22, -86, 27, 28, '#ffcd4866')
      }
    })
  }
  if (!g.vehicle)
    add({ x: 3730, y: 2690 }, () => {
      line(brown, 6, -65, -26, 0, -24)
      box(-36, -50, 75, 35, '#b76227')
      wheel(0, -19, 18)
    })
  for (let n of [...g.people, ...g.workers])
    add(n, () => farmer(['#5f885b', '#765381', '#c76d29'][n.i % 3] || '#15848a'), 0.85)
  for (let a of g.herd)
    add(
      a,
      () => {
        animalArt(a.i)
        if (a.ready && a.ready < g.time) label('!', 0, -70, 28, gold, 'center', 'Arial', 50, 4)
      },
      a.i % 3 ? 1 : 0.7,
    )
  for (let p of sprites.sort((a, b) => a.y - b.y)) {
    c.globalAlpha = !p.crop && p.y > 470 && Math.abs(p.x - 640) < 116 * p.s ? 0.38 : 1
    at(p.x, p.y, p.s * p.scale, p.fn)
  }
  c.globalAlpha = 1
  box(0, 205, 1280, 97, grad(205, 97, '#ffeab93d', '#ffeab900'))
  let p = project(g.player.x, g.player.y)
  if (g.glow > g.time) box(p.x - 67, 0, 134, p.y, grad(0, p.y, '#ffec5100', '#ffeb68bf'))
  at(p.x, p.y, p.s * (g.vehicle ? 1.28 : 1.17), ride)
  if (g.phase === 'night') {
    let lantern = c.createRadialGradient(p.x, p.y - 50, 40, p.x, p.y - 50, 390)
    lantern.addColorStop(0, '#ffd34c1a')
    lantern.addColorStop(1, '#152456ae')
    box(0, 0, 1280, 720, lantern)
  }
  if (g.phase === 'dusk') box(0, 0, 1280, 720, grad(0, 720, '#e46a5759', '#66243d55'))
  if (g.weather !== 'Sun') {
    let snow = g.weather === 'Frost'
    box(0, 0, 1280, 720, snow ? '#c3e7ff48' : '#274c6744')
    for (let i = 0; i < 175; i++) {
      let x = hash(i) * 1280,
        y = (hash(i + 12) * 720 + g.anim * (snow ? 60 : 570)) % 720
      if (snow) oval(x, y, 2, 2, cream)
      else line('#ffffff85', 2, x, y, x - 6, y + 19)
    }
  }
  effects()
  c.restore()
}
// Local silhouettes distinguish mountain passes, dry mesas and wetland routes.
function districtIndex() {
  return Math.floor(g.player.x / 2400) + 4 * Math.floor(g.player.y / 1800)
}
function wilds(t) {
  let d = t.i % 12
  if (d === 1 || (d === 0 && t.i % 5 < 2)) {
    shadow(100)
    poly('#5f797a', -98, 0, -35, -165, 5, -239, 77, -102, 98, 0)
    poly('#96a39a', -98, 0, 5, -239, -18, 0)
    poly('#fffbe0', -44, -129, 5, -239, 42, -168, 16, -177, -5, -132, -19, -155)
  } else if (d === 7 || d === 11) {
    shadow(62)
    poly('#a95c32', -80, 0, -51, -60, -39, -130, 43, -130, 52, -59, 85, 0)
    poly('#d88b45', -80, 0, -51, -60, -39, -130, 5, -130, -15, -8)
    box(-45, -133, 97, 13, '#ffc16b')
  } else if (d === 10 || d === 2) {
    for (let k = 0; k < 8; k++) {
      let x = k * 7 - 25,
        y = -35 - 26 * hash(k + 46)
      line('#527146', 4, x, 0, x + 6, y)
      oval(x + 6, y, 4, 12, brown, 0.13)
    }
  } else if (d === 8) {
    tree(1)
    for (let j = 0; j < 9; j++) {
      let x = 60 * Math.sin(t.i * j),
        y = -140 * hash(j) + Math.sin(g.anim + j) * 14
      oval(x, y, 7, 7, '#fff49555')
      oval(x, y, 3, 3, '#fffda2')
    }
  } else tree(d === 0 ? 0 : t.i)
}
