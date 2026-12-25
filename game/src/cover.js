// Illustrated title panorama and close portrait, painted entirely with canvas paths.
function sky(h, offset) {
  box(0, 0, 1280, h + 20, grad(0, h, '#65c6e3', '#bde9ea', '#fff2ba'))
  oval(795, h * 0.46, h * 0.31, h * 0.31, '#fffbd377')
  oval(795, h * 0.46, h * 0.26, h * 0.26, '#fff9cf')
  for (let j = 0; j < 9; j++) {
    let x = ((j * 411 + g.anim * 6 - offset * 0.03 + 2600) % 1600) - 150,
      y = h * (0.12 + hash(j + 7) * 0.51)
    at(x, y, h / 420, () => {
      for (let k = 0; k < 6; k++) oval(k * 28, 0, 36, 10 + 30 * hash(j * 21 + k), '#fff9e2')
      box(-48, 0, 250, 8, '#fff9e2', 4)
    })
  }
  for (let i = 0; i < 14; i++) {
    let x = i * 150 - 170 - ((offset * 0.1) % 150),
      y = h * (0.52 + 0.31 * hash(i + 3))
    poly('#6ea5ae', x - 200, h, x, y, x + 198, h)
    poly('#97c2bb', x - 200, h, x, y, x - 25, y + 60, x - 85, h)
    poly(
      '#fff6dc',
      x - 54,
      y + (h - y) * 0.27,
      x,
      y,
      x + 54,
      y + (h - y) * 0.27,
      x + 11,
      y + (h - y) * 0.16,
      x + 3,
      y + (h - y) * 0.26,
      x - 9,
      y + (h - y) * 0.15,
    )
  }
  for (let i = 0; i < 18; i++)
    oval(
      i * 110 - 240 - ((offset * 0.23) % 110),
      h + 8,
      176,
      h * (0.1 + 0.11 * hash(i + 8)),
      i % 2 ? '#428478' : '#589578',
    )
  for (let i = 0; i < 6; i++) {
    let x = 620 + hash(i + 39) * 210 + 18 * Math.sin(g.anim * 0.4 + i),
      y = h * (0.08 + 0.25 * hash(i + 21))
    let flap = Math.sin(i + 4 * g.anim) * 4
    line(ink, 2, x - 9, y - 3 - flap, x, y + 2, x + 8, y - 3 - flap)
  }
}
function portrait() {
  const skin = grad(-90, 230, '#de743a', '#ffb263', '#ffcd83'),
    hair = '#572c25',
    denim = '#225172'
  path('#ffe4a2', 'M-60 130 Q-220 145 -235 421 L330 440 Q305 135 88 119Z')
  path('#f9b749', 'M45 146 Q260 116 314 425 H146Z')
  path('#d67932', 'M130 200 L157 356 222 280 176 428 90 412Z')
  path(
    denim,
    'M-139 165 L-91 147 -71 270 60 254 101 132 154 149 121 287 181 429 -169 429 -124 280Z',
  )
  path(
    '#3479a0',
    'M-128 162 L-108 157 -87 278 74 266 119 142 139 147 104 288 123 432 -144 430 -114 278Z',
  )
  path(denim, 'M-85 318 L58 307 63 391 -1 421 -80 400Z')
  line('#79b7be', 4, -76, 329, 48, 320)
  for (let x of [-100, 91]) {
    oval(x, 281, 14, 14, ink)
    oval(x, 278, 12, 12, gold)
    oval(x - 3, 274, 5, 4, cream)
  }
  path('#a72c26', 'M-80 113 Q-55 185 -25 239 Q99 209 127 112Z')
  path('#ef4427', 'M-100 97 Q-113 163 -28 211 Q78 178 130 110 L100 63Z')
  path('#c82c22', 'M82 134 Q177 107 255 180 L196 184 212 211Z')
  at(
    0,
    0,
    1,
    () => {
      oval(2, -12, 154, 146, hair)
      for (let j = 0; j < 9; j++)
        oval(108 + Math.cos(j * 7) * 38, -36 + j * 14, 36, 45, j % 2 ? hair : '#713525')
      oval(-19, 0, 128, 143, skin)
      oval(109, 36, 36, 39, '#ffac64')
      oval(111, 40, 18, 21, '#de7546')
      path(
        '#713524',
        'M-157 -7 Q-201 -199 62 -145 L130 -91 91 29 55 -67 Q17 -25 -37 -42 L-13 -76 Q-68 -25 -131 -35Z',
      )
      for (let x of [-100, 10]) {
        oval(x + 1, 41, 27, 14, '#f88852')
        oval(x, 10, 12, 21, '#38232a')
        oval(x - 3, 2, 4, 6, cream)
        line(hair, 8, x - 15, -22, x, -27, x + 14, -25)
        for (let j = 0; j < 3; j++) oval(x - 12 + j * 10, 40 + (j % 2) * 6, 2.8, 2.8, '#b85e38')
      }
      path('#e98044', 'M-55 18 Q-90 50 -45 44Z')
      path(hair, 'M-81 69 Q-37 79 9 55 Q-22 133 -81 69Z')
      path(cream, 'M-77 70 Q-37 78 5 58 Q-20 89 -66 79Z')
      oval(-3, -100, 256, 60, '#a65426')
      oval(-7, -110, 259, 59, '#ffbf37')
      oval(-4, -110, 246, 42, '#d78022')
      path(
        grad(-242, 154, '#fff09a', '#ffbe32', '#db781c'),
        'M-163 -104 Q-143 -261 -53 -245 Q131 -282 149 -104 Q-4 -63 -163 -104Z',
      )
      path(red, 'M-153 -146 Q-20 -123 139 -154 L149 -106 Q-2 -68 -164 -105Z')
      path('#ffdb59', 'M-262 -121 Q-44 -85 249 -127 Q217 -45 -50 -63 Q-227 -67 -262 -121Z')
      for (let i = 0; i < 22; i++)
        line(
          '#e89b2b',
          3,
          -125 + i * 11,
          -170 + 7 * Math.sin(i * 0.15),
          -120 + i * 11,
          -179 + 7 * Math.sin(i * 0.15),
        )
      ear(113, -102, 1.35, 0.68)
    },
    -0.105,
  )
  for (let i = 0; i < 17; i++) {
    let a = (i - 8) * 0.059
    at(
      -221,
      256,
      1,
      () => {
        let length = 140 + hash(i + 5) * 102
        line(i % 2 ? '#c68018' : '#ffda50', 8, 0, 153, 0, -length)
        ear(0, -length, 1.55, a * 0.38)
      },
      a - 0.22,
    )
  }
  line(red, 24, -255, 213, -191, 204)
  oval(-195, 269, 61, 48, '#dd7034', -0.4)
  for (let i = 0; i < 4; i++) oval(-227 + i * 20, 262 - i * 3, 16, 34, '#ffb86e', -0.31)
}
function cover() {
  sky(400, 0)
  box(0, 394, 1280, 350, grad(394, 320, '#b8c344', '#628b35', '#1c5638'))
  for (let i = 0; i < 30; i++) at(i * 44, 399 + hash(i) * 27, 0.22 + hash(i) * 0.21, () => tree(i))
  for (let i = 0; i < 8; i++)
    at(260 + i * 61, 426 + (i % 3) * 9, 0.46 + hash(i) * 0.25, () =>
      house(i === 1 ? 'Barn' : 'House', i),
    )
  at(137, 432, 1.05, () => house('Mill'))
  path(
    '#59bfc9',
    'M610 425 Q935 461 510 510 Q242 570 999 646 L900 682 Q-120 559 486 501 Q890 452 610 425',
  )
  for (let j = 0; j < 25; j++)
    box(522 + hash(j) * 160, 446 + hash(j + 8) * 42, 34, 3, '#fff6b6', 2)
  poly('#eba52a', 0, 438, 471, 457, 1280, 720, 0, 720)
  for (let j = -12; j < 12; j++)
    poly(
      j % 2 ? '#ffdc53' : '#c7791d',
      276 + j * 18,
      448,
      302 + j * 18,
      451,
      510 + j * 125,
      720,
      410 + j * 125,
      720,
    )
  for (let i = 0; i < 220; i++)
    ear(hash(i) * 516, 468 + hash(i + 200) * 182, 0.26 + hash(i + 300) * 0.4, 0.24)
  at(387, 659, 1.87, () => tractor(false))
  for (let i = 0; i < 100; i++)
    ear(hash(i) * 718, 740 + hash(i + 1) * 49, 1 + hash(i + 2) * 0.68, 0.36)
  at(1020, 308, 1.04, portrait)
  c.save()
  c.shadowColor = '#fffad6'
  c.shadowBlur = 13
  c.font = '900 100px Georgia,serif'
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.lineJoin = 'round'
  c.lineWidth = 14
  c.strokeStyle = cream
  c.strokeText('HARVESTVALE', 389, 116, 714)
  c.shadowBlur = 0
  c.fillStyle = ink
  c.fillText('HARVESTVALE', 389, 116, 714)
  c.restore()
  box(170, 172, 436, 47, ink, 24)
  label('Every harvest builds the village', 388, 195, 25, cream, 'center', 'Georgia')
  button(246, 250, 285, 64, 'Start Farming   ›', () => openPanel(''), true)
  box(181, 332, 415, 37, '#143f39f5', 18)
  label('12 districts     •     96 landmarks     •     288 tasks', 389, 351, 17, cream, 'center')
}
