const $ = (id) => document.getElementById(id)
const calm = matchMedia('(prefers-reduced-motion: reduce)')

// The picture follows the visitor's clock, as the app's window does. Nothing is sent anywhere.
const hourOf = (d) => { const h = d.getHours() + d.getMinutes() / 60; return h >= 6 && h < 11.5 ? 'morning' : h >= 11.5 && h < 17 ? 'afternoon' : h >= 17 && h < 20 ? 'dusk' : 'night' }
const SCENE = {
  morning: 'The app’s scene in the morning: blue sky and a green branch outside the window beside the record player.',
  afternoon: 'The app’s scene in the afternoon: sunlight through the window falls on the table beside the record player.',
  dusk: 'The app’s scene at dusk: a pink sky behind the window, and the lamp lit beside the record player.',
  night: 'The app’s scene at night: stars outside the window, and the lamp lit beside the record player.',
}
const SAY = { morning: 'in the morning', afternoon: 'in the afternoon', dusk: 'at dusk', night: 'at night' }
const room = $('room'), back = $('room-back')
let shown = 'night', wanted = 'night'
async function setRoom(name) {
  wanted = name
  if (name === shown) return
  const next = new Image()
  next.src = `img/hero-${name}.webp`
  try { await next.decode() } catch { return }
  if (wanted !== name) return
  back.src = room.src; back.hidden = false
  room.src = next.src; room.alt = SCENE[name]; shown = name
  room.classList.remove('fading'); void room.offsetWidth; room.classList.add('fading')
}
const now = new Date(), start = hourOf(now)
$('now').textContent = `It is ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} where you are, so here is the room ${SAY[start]}.`
$('times').hidden = false
$('times').querySelector(`[value="${start}"]`).checked = true
void setRoom(start)
$('times').addEventListener('change', (e) => setRoom(e.target.value))

// Records
const NAMES = ['Evening Light on clear orange vinyl', 'Tides on green marbled vinyl', 'Rain on Tuesday on smoky blue vinyl', 'Dune Path on sand vinyl with dark splatter', 'Night Bus on vinyl that is half violet, half orange', 'Back Garden on moss green vinyl', 'Heartbeat on red vinyl', 'First Ice on white vinyl']
const rec = $('rec'), records = $('records'), crate = $('crate')
let pick = '1'
async function setRecord(v) {
  pick = v
  const next = new Image()
  next.src = `img/rec-${v}.webp`
  try { await next.decode() } catch { return }
  if (pick !== v) return
  rec.src = next.src; rec.alt = v === 'black' ? 'An album on plain black vinyl' : `The album ${NAMES[v]}`
  records.dataset.rec = v
}
crate.addEventListener('change', (e) => setRecord(e.target.value))
// A reloaded page may keep an earlier choice.
const kept = crate.querySelector(':checked')?.value
if (kept && kept !== pick) void setRecord(kept)

// Film: plays while in view, and always has a pause button.
const film = $('film'), button = $('film-btn')
let paused = calm.matches
button.hidden = false
const label = () => { button.textContent = film.paused ? 'Play' : 'Pause' }
film.addEventListener('play', label); film.addEventListener('pause', label)
button.addEventListener('click', () => { paused = !film.paused; if (film.paused) void film.play(); else film.pause() })
new IntersectionObserver(([e]) => { if (e.isIntersecting && !paused) film.play().catch(() => {}); else film.pause() }, { threshold: 0.35 }).observe(film)
