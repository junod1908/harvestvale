// Vector painting kit. All sprites use a ground-centre pivot.
const canvas = document.querySelector('canvas'),
  c = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
const ink = '#153f39',
  cream = '#fff4d4',
  gold = '#ffca46',
  red = '#ce4331',
  brown = '#673f2f'
function grad(y, h, ...colors) {
  let a = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((v, i) => a.addColorStop(i / (colors.length - 1), v))
  return a
}
function box(x, y, w, h, f, r = 0) {
  c.fillStyle = f
  if (!r) c.fillRect(x, y, w, h)
  else {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
}
function oval(x, y, w, h, f, a = 0) {
  c.beginPath()
  c.ellipse(x, y, w, h, a, 0, 7)
  c.fillStyle = f
  c.fill()
}
function poly(f, ...p) {
  c.beginPath()
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  c.closePath()
  c.fillStyle = f
  c.fill()
}
function line(f, w, ...p) {
  c.beginPath()
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  c.lineJoin = c.lineCap = 'round'
  c.strokeStyle = f
  c.lineWidth = w
  c.stroke()
}
function path(f, d) {
  c.fillStyle = f
  c.fill(new Path2D(d))
}
function at(x, y, s, fn, a = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(s, s)
  fn()
  c.restore()
}
function label(
  t,
  x,
  y,
  size = 20,
  f = cream,
  align = 'left',
  font = 'Arial',
  max = 1250,
  stroke = 0,
) {
  c.font = 'bold ' + size + 'px ' + font
  c.textAlign = align
  c.textBaseline = 'middle'
  if (stroke) {
    c.strokeStyle = ink
    c.lineWidth = stroke
    c.lineJoin = 'round'
    c.strokeText(t, x, y, max)
  }
  c.fillStyle = f
  c.fillText(t, x, y, max)
}
function shadow(w) {
  oval(12, 0, w, w * 0.18, '#2a392e47')
}
function ear(x, y, s, a = 0) {
  at(
    x,
    y,
    s,
    () => {
      line('#c37717', 3, 0, 6, 0, -55)
      for (let j = 0; j < 5; j++)
        for (let side of [-1, 1]) {
          let h = -10 - j * 10
          line('#ffdc67', 1.4, side * 6, h, side * 11, h - 21)
          oval(side * 5, h, 4.4, 9, side < 0 ? '#fff09a' : '#ffba21', side * 0.59)
        }
      oval(0, -59, 4, 10, '#ffdc55')
    },
    a,
  )
}
function farmer(shirt = red, walk = 0) {
  shadow(26)
  for (let side of [-1, 1]) {
    box(side * 8 - 6, -26 + side * walk, 12, 23, '#244254', 4)
    box(side * 8 - 7, -10 + side * walk, 16, 10, brown, 4)
    oval(side * 17, -32 + side * walk, 6, 9, '#f4aa66')
  }
  box(-20, -55, 40, 24, shirt, 9)
  box(-15, -46, 30, 27, '#346580', 6)
  for (let i of [-10, 10]) {
    box(i - 2, -54, 5, 16, '#346580')
    oval(i, -40, 2, 2, gold)
  }
  oval(0, -65, 24, 20, brown)
  oval(-2, -63, 20, 15, '#ffbc79')
  for (let i of [-11, 4]) oval(i, -64, 2.4, 4, '#342925')
  line(brown, 2, -7, -56, -4, -55, -1, -56)
  oval(0, -80, 19, 14, '#e99a27')
  box(-20, -83, 40, 7, shirt)
  oval(0, -76, 32, 7, gold)
}
function wheel(x, y, r) {
  at(x, y, r / 40, () => {
    oval(0, 0, 40, 40, '#202e32')
    for (let j = 0; j < 16; j++)
      at(0, 0, 1, () => box(-6, -42, 12, 7, '#344346', 2), (j * Math.PI) / 8)
    oval(0, 0, 31, 31, '#13202a')
    oval(0, 0, 25, 25, cream)
    oval(0, 0, 20, 20, red)
    for (let j = 0; j < 6; j++)
      oval(13 * Math.cos(j * 1.047), 13 * Math.sin(j * 1.047), 2, 2, cream)
    oval(0, 0, 8, 8, '#8c3029')
  })
}
function tractor(driver = true) {
  shadow(114)
  box(-93, -47, 170, 30, '#283739', 6)
  box(-62, -118, 9, 67, '#243c42', 2)
  box(-65, -120, 15, 7, '#526568', 2)
  box(19, -79, 56, 15, brown, 4)
  line(ink, 6, 8, -57, -4, -95)
  line(ink, 6, -18, -92, 10, -100)
  if (driver) at(43, -51, 1, () => farmer())
  box(-107, -86, 110, 56, '#942c24', 10)
  box(-106, -86, 105, 43, grad(-86, 45, '#ff8850', '#e63623', '#bb2823'), 9)
  box(-103, -78, 26, 39, '#263f45', 5)
  for (let j = 0; j < 5; j++) box(-100, -74 + j * 7, 20, 2, '#a7b4aa')
  box(-74, -74, 69, 5, cream)
  oval(-66, -62, 8, 8, gold)
  oval(-66, -62, 5, 5, cream)
  box(-114, -40, 38, 10, '#48555b', 2)
  box(4, -91, 99, 16, red, 6)
  box(5, -91, 97, 4, '#ff8752')
  wheel(54, -46, 46)
  wheel(-77, -27, 27)
}
function house(kind, i = 0) {
  shadow(100)
  if (kind === 'Mill') {
    poly('#fff0c5', -55, 0, -32, -165, 32, -165, 55, 0)
    poly('#ce9a65', 12, 0, 18, -163, 32, -163, 55, 0)
    poly(red, -47, -150, 0, -204, 47, -150)
    box(-12, -40, 24, 40, brown, 8)
    at(
      0,
      -136,
      1,
      () => {
        for (let k = 0; k < 4; k++)
          at(
            0,
            0,
            1,
            () => {
              box(-3, 0, 6, 106, brown)
              box(3, 27, 20, 78, cream)
              for (let j = 0; j < 5; j++) box(3, 30 + 15 * j, 20, 2, '#c59564')
            },
            (k * Math.PI) / 2,
          )
        oval(0, 0, 12, 12, brown)
        oval(0, 0, 7, 7, gold)
      },
      0.52 + g.anim * 0.29,
    )
    return
  }
  if (kind === 'Market' || kind === 'Well') {
    for (let j of [-57, 51]) box(j, -85, 7, 85, brown)
    box(-65, -36, 130, 36, '#a75328')
    for (let j = 0; j < 9; j++) {
      let x = j * 16 - 72,
        f = j % 2 ? cream : red
      poly(f, x, -74, x + 16, -74, x * 0.8 + 13, -109, x * 0.8, -109)
      box(x, -77, 16, 16, f, 6)
      oval(x + 8, -38, 8, 8, [gold, red, '#88b238'][j % 3])
    }
    return
  }
  let barn = kind === 'Barn',
    roof = barn ? '#374850' : [red, '#b73c29', '#376367'][i % 3]
  box(-76, -89, 150, 89, barn ? red : '#e0aa72')
  box(-76, -85, 95, 85, barn ? '#ec5331' : cream)
  box(39, -148, 19, 61, brown)
  poly(barn ? red : cream, -77, -85, -28, -148, 22, -85)
  poly(roof, -28, -148, 36, -148, 87, -79, 16, -79)
  line('#863f2e', 10, -85, -80, -28, -148, 22, -80)
  line('#ffcf8f', 4, -85, -85, -28, -152, 34, -152)
  box(-49, -59, 43, 59, brown, 3)
  line(cream, 4, -47, -55, -9, -4)
  line(cream, 4, -9, -55, -47, -4)
  oval(-28, -96, 11, 11, ink)
  box(36, -60, 25, 31, ink)
  box(39, -57, 19, 24, g.phase === 'night' ? gold : '#75a9ab')
  box(47, -57, 3, 24, cream)
}
function tree(i) {
  let pine = i % 3 === 0
  box(-7, -95, 14, 95, brown)
  if (pine) {
    for (let j = 0; j < 3; j++)
      poly(
        ['#174d43', '#25634b', '#3d8055'][j],
        -52 + j * 8,
        -32 - j * 35,
        0,
        -135 - j * 25,
        52 - j * 8,
        -32 - j * 35,
      )
  } else
    for (let j = 0; j < 8; j++) {
      let x = Math.sin(j * 8) * 31,
        y = -77 - j * 7
      oval(
        x,
        y,
        38,
        35,
        j < 3 ? '#255d40' : j < 6 ? '#528539' : g.season === 'Autumn' ? '#e88828' : '#92af36',
      )
    }
}
function animalArt(i) {
  shadow(30)
  let coat = ['#fff2c7', cream, '#fff5dc', '#7d9f76', '#d0a36b', '#deb995', '#e9eeec', '#777474'][
    i
  ]
  let bird = i % 3 === 0
  let head = i === 6 || i === 5 ? -64 : -43
  for (let x of [-17, 14]) box(x, -24, 6, 24, bird ? gold : brown)
  if (i === 2 || i === 5)
    for (let j = 0; j < 11; j++)
      oval(22 * Math.sin(j * 1.7), -30 + 12 * Math.cos(j * 1.7), 12, 11, coat)
  oval(0, -27, 29, 19, coat)
  line(coat, 17, -14, -26, -23, head)
  if (bird) {
    oval(9, -26, 16, 9, i === 0 ? '#eb9c3c' : '#bdcbbc')
    poly(gold, -30, head, -52, head + 5, -26, head + 9)
    if (!i) oval(-26, head - 11, 10, 8, red)
  } else if (i % 3 === 1) {
    oval(10, -30, 11, 13, brown)
    line('#bd8659', 5, -36, head - 20, -29, head - 8, -15, head - 8, -10, head - 22)
  } else oval(-11, head - 9, 6, 10, brown, 0.45)
  oval(-23, head, 14, 13, bird ? coat : brown)
  if (!bird) oval(-30, head + 7, 10, 6, '#f7a987')
  oval(-28, head - 3, 3, 3, ink)
}
