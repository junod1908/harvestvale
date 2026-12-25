// Procedural sound graph, adaptive plucked score and varied one-shot cues.
const sound = {
  volume: 65,
  muted: false,
  beat: 0,
  next: 0,
  ambient: 0,
  motor: 0,
  start() {
    if (this.ctx) {
      this.ctx.resume()
      return
    }
    if (!window.AudioContext) return
    let a = (this.ctx = new AudioContext())
    let comp = a.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 6
    comp.connect(a.destination)
    for (let name of ['Master', 'Music', 'SFX', 'Ambience', 'Duck']) {
      let node = (this[name] = a.createGain())
      node.connect(name === 'Master' ? comp : name === 'Duck' ? this.Music : this.Master)
    }
    this.adjust(0)
    let b = (this.noise = a.createBuffer(1, a.sampleRate * 2, a.sampleRate))
    for (let i = 0, t = b.getChannelData(0); i < t.length; i++) t[i] = Math.random() * 2 - 1
  },
  toggle() {
    this.muted = !this.muted
    this.adjust(0)
  },
  adjust(n) {
    this.volume = Math.max(0, Math.min(100, this.volume + n))
    this.Master?.gain.setTargetAtTime(
      this.muted ? 0 : (this.volume / 100) ** 2,
      this.ctx.currentTime,
      0.03,
    )
    notice(this.muted ? 'Muted' : 'Volume ' + this.volume + '%')
  },
  note(f, d, v, type = 'sine', bus = 'SFX', delay = 0, end = f) {
    let a = this.ctx
    if (!a) return
    let t = a.currentTime + delay,
      e = a.createGain(),
      o
    if (type === 'noise') {
      o = a.createBufferSource()
      o.buffer = this.noise
      let filter = a.createBiquadFilter()
      filter.frequency.value = f
      o.connect(filter).connect(e)
    } else {
      o = a.createOscillator()
      o.type = type
      o.frequency.setValueAtTime(f, t)
      o.frequency.exponentialRampToValueAtTime(end, t + d)
      o.connect(e)
    }
    e.gain.setValueAtTime(0, t)
    e.gain.linearRampToValueAtTime(v, t + 0.012)
    e.gain.exponentialRampToValueAtTime(0.0001, t + d)
    e.connect(this[bus])
    o.start(t)
    o.stop(t + d)
  },
  cue(kind) {
    if (!this.ctx) return
    let r = 0.94 + Math.random() * 0.12
    if (kind === 'build' || kind === 'storm' || kind === 'tier') {
      let a = this.Duck.gain,
        t = this.ctx.currentTime
      a.setTargetAtTime(0.22, t, 0.025)
      a.setTargetAtTime(1, t + 0.4, 0.16)
    }
    if (['plant', 'water', 'harvest', 'storm'].includes(kind))
      this.note(
        kind === 'storm' ? 190 : kind === 'water' ? 2400 : 1300,
        kind === 'storm' ? 1.9 : 0.38,
        kind === 'storm' ? 1 : 0.35,
        'noise',
      )
    if (kind === 'build')
      for (let i = 0; i < 3; i++) this.note(155 * r, 0.19, 0.32, 'triangle', 'SFX', i * 0.18, 40)
    if (kind === 'animal') this.note(315 * r, 0.4, 0.19, 'triangle', 'SFX', 0, 138)
    if (['build', 'coin', 'tier', 'task', 'harvest'].includes(kind)) {
      let base = kind === 'coin' ? 890 : kind === 'task' ? 600 : 442
      ;[1, 1.25, 1.5, 2]
        .slice(0, kind === 'harvest' ? 2 : 4)
        .forEach((k, i) =>
          this.note(
            base * r * k,
            0.43,
            0.11,
            'sine',
            'SFX',
            i * 0.075 + (kind === 'build' ? 0.46 : 0),
          ),
        )
    }
  },
  tick() {
    if (!this.ctx || this.muted) return
    let t = this.ctx.currentTime,
      night = g.phase === 'night',
      rain = ['Rain', 'Storm'].includes(g.weather)
    if (t > this.next) {
      let k = this.beat++ % 16
      let f =
        [196, 220, 175, 165][g.seasonIndex] *
        [1, 1.5, 2, 1.875, 1.5, 1.25, 1.5, 1.125, 1, 1.25, 1.5, 2.25, 2, 1.5, 1.125, 1][k]
      if (!night || k % 2 === 0)
        this.note(f * 2, night ? 1.7 : 0.59, 0.085, night ? 'sine' : 'triangle', 'Duck')
      if (k % 4 === 0) this.note(f / 2, 1.6, 0.095, 'sine', 'Duck')
      this.next = t + (night ? 0.48 : 0.315)
    }
    if (t > this.ambient) {
      let stream = Math.abs(g.player.x - river(g.player.y)) < widthAt(g.player.y) + 120
      this.note(rain ? 4400 : stream ? 1100 : 450, 1.96, rain ? 0.14 : 0.085, 'noise', 'Ambience')
      if (!night && !rain && Math.random() < 0.23)
        this.note(1860, 0.34, 0.04, 'sine', 'Ambience', 0.2, 3200)
      this.ambient = t + 0.67
    }
    if (t > this.motor && !g.screen && Math.hypot(g.player.vx, g.player.vy) > 45) {
      if (g.vehicle === 1) this.note(83, 0.16, 0.19, 'triangle', 'SFX', 0, 41)
      if (g.vehicle === 4) this.note(1900, 0.41, 0.11, 'noise')
      this.motor = t + (g.vehicle === 1 ? 0.11 : 0.38)
    }
  },
}
