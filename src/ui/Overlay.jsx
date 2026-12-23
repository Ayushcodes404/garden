import { useValley } from '../store'
import { setAmbience } from '../audio/ambience'
import { live } from '../store'
import { useEffect, useRef, useState } from 'react'

const Icon = {
  soundOn: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" /></svg>,
  soundOff: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" /></svg>,
  full: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" /></svg>,
}

export default function Overlay() {
  const { started, scrolled, focus, sound, set } = useValley()
  const toggleSound = () => { setAmbience(!sound); set({ sound: !sound }) }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())
  const stick = useRef(null)
  const [axis, setAxis] = useState({ x: 0, y: 0 })
  const [moment, setMoment] = useState(0)
  const [letterOpen, setLetterOpen] = useState(false)
  useEffect(() => {
    const id = window.setInterval(() => setMoment(live.gardenMoment), 50)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => {
    if (!letterOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setLetterOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [letterOpen])
  const moveStick = (e) => {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId)
    if (e.type === 'pointerup' || e.type === 'pointercancel' || e.type === 'lostpointercapture') {
      setAxis({ x: 0, y: 0 }); live.joystick = { x: 0, y: 0 }; return
    }
    if (!stick.current) return
    const r = stick.current.getBoundingClientRect()
    const x = (e.clientX - (r.left + r.width / 2)) / (r.width * 0.35)
    const y = (e.clientY - (r.top + r.height / 2)) / (r.height * 0.35)
    const d = Math.hypot(x, y), k = d > 1 ? 1 / d : 1
    const next = { x: x * k, y: y * k }
    setAxis(next); live.joystick = next
  }

  return (
    <div className="ui">
      <img className="reading-moment" src="/garden/reading-under-tree.png" alt="" aria-hidden="true" style={{ opacity: moment }} />
      {moment > 0.12 && <button className="letter-hotspot" style={{ opacity: moment }} onClick={() => setLetterOpen(true)} aria-label="Open the letter in her hands" title="Open letter">
        <span>Open letter</span>
      </button>}
      <header className="bar">
        <span className="brand">Where flowers dream<small>Step into a world that blooms with life</small></span>
        <nav>
          <button className="pill" onClick={toggleSound} aria-pressed={sound} title="Nature sounds">
            {sound ? Icon.soundOn : Icon.soundOff}<span>{sound ? 'Sound on' : 'Sound off'}</span>
          </button>
          <button className="pill icon" onClick={toggleFull} aria-label="Fullscreen" title="Fullscreen">{Icon.full}</button>
        </nav>
      </header>

      <div className={`scroll-hint ${started && scrolled < 0.02 && !focus ? 'on' : ''}`}>
        <span className="track"><span className="dot" /></span>
        <span>Scroll to wander · tap a flower</span>
      </div>

      <div className="journey" aria-hidden="true"><span style={{ transform: `scaleY(${scrolled})` }} /></div>

      <div className="joystick-wrap">
        <span className="joystick-label">WANDER</span>
        <div className="joystick" ref={stick} role="application" aria-label="Garden navigation joystick"
          onPointerDown={moveStick} onPointerMove={(e) => { if (e.buttons) moveStick(e) }}
          onPointerUp={moveStick} onPointerCancel={moveStick} onLostPointerCapture={moveStick}>
          <span className="joystick-ring" />
          <span className="joystick-knob" style={{ transform: `translate(${axis.x * 26}px, ${axis.y * 26}px)` }} />
        </div>
      </div>

      <div className={`focus-card ${focus ? 'on' : ''}`}>
        {focus && (
          <>
            <strong>{focus.name}</strong>
            <em>{focus.latin}</em>
            <button className="pill" onClick={() => set({ focus: null })}>Return to the path</button>
          </>
        )}
      </div>
      {letterOpen && <div className="letter-backdrop" onPointerDown={(e) => { if (e.target === e.currentTarget) setLetterOpen(false) }}>
        <article className="wish-letter" role="dialog" aria-modal="true" aria-labelledby="wish-title">
          <button className="letter-close" onClick={() => setLetterOpen(false)} aria-label="Close letter">×</button>
          <p className="letter-kicker">A little wish for you</p>
          <h2 id="wish-title">Hey yo,</h2>
          <div className="letter-copy">
            <p>your my rhythm if i am the flow</p>
            <p>you are the care if i am the where</p>
            <p>your the lion if i am the den</p>
            <p>you when ? when world asks who is gwen (Ben 10) ?</p>
            <p>i would pen , this just for you my friend</p>
            <p>happy belated birthday Akansha</p>
          </div>
          <p className="letter-signoff">with regards,<br /><span>Ayush</span></p>
        </article>
      </div>}
    </div>
  )
}
