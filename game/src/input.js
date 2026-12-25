// Edge-triggered commands and continuous steering, mapped to the letterboxed canvas.
const held = new Set(),
  pointer = { x: -1, y: -1 }
let buttons = []
function point(e) {
  const r = canvas.getBoundingClientRect()
  pointer.x = ((e.clientX - r.left) * 1280) / r.width
  pointer.y = ((e.clientY - r.top) * 720) / r.height
}
function hit() {
  return buttons.findLast(
    (b) => pointer.x >= b.x && pointer.x < b.x + b.w && pointer.y >= b.y && pointer.y < b.y + b.h,
  )
}
canvas.onpointermove = (e) => {
  point(e)
  canvas.style.cursor = hit() ? 'pointer' : 'default'
}
canvas.onclick = (e) => {
  sound.start()
  point(e)
  let b = hit()
  if (b) b.action()
  else if (!g.screen) command('e')
}
window.onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  e.preventDefault()
  if (e.repeat) return
  sound.start()
  let key = e.key.toLowerCase()
  held.add(key)
  command(key)
}
window.onkeyup = (e) => held.delete(e.key.toLowerCase())
window.onblur = () => {
  held.clear()
  if (!g.screen) openPanel('pause')
}
