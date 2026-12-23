/**
 * Guided demo: a panel that walks the presenter through the app step by step and highlights
 * on screen what is being shown, for someone presenting without having memorized the demo.
 *
 * The component knows nothing about the demo. Each step says which page it lives on and which
 * elements to highlight, through the `data-tour` attribute (the first visible one wins).
 * The state lives in the URL (`?roteiro=1&passo=N`), so a link opens straight on a step.
 *
 * Keyboard: ← and → change step, Esc exits. The panel moves away from the highlight on its
 * own and can be dragged; double-click the handle to put it back in the automatic place.
 */
import { ChevronLeft, ChevronRight, Clock, Eye, GripHorizontal, MousePointerClick, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useT, type Bi } from '../i18n'

export type Step = {
  page: string
  /** `read`: just look and talk. `write`: the presenter clicks something. */
  kind: 'read' | 'write'
  /** Values of `data-tour`, in order of preference. */
  targets: string[]
  time: Bi
  title: Bi
  /** What to say, shown in quotes on the panel. */
  say: Bi
  /** The expected click, on write steps. */
  action?: Bi
}

const HIGHLIGHT_MARGIN = 8
const PANEL_MARGIN = 20
const SCREEN_EDGE = 12

type Box = { top: number; left: number; width: number; height: number }
type Point = { left: number; top: number }

/** Reads `?roteiro=1&passo=N`: whether the guided demo is on, and on which step. */
export function readTourFromUrl(total: number): { active: boolean; step: number } {
  const q = new URLSearchParams(location.search)
  return { active: q.get('roteiro') === '1', step: Math.min(total, Math.max(1, Number(q.get('passo')) || 1)) }
}

/** Keeps `page`, `roteiro` and `passo` in the URL without piling up history entries. */
export function writeTourToUrl(page: string, active: boolean, step: number) {
  const q = new URLSearchParams(location.search)
  q.set('page', page)
  if (active) { q.set('roteiro', '1'); q.set('passo', String(step)) } else { q.delete('roteiro'); q.delete('passo') }
  const next = `${location.pathname}?${q}${location.hash}`
  if (next !== `${location.pathname}${location.search}${location.hash}`) history.replaceState(null, '', next)
}

function insideScreen(p: Point, w: number, h: number): Point {
  const maxLeft = Math.max(SCREEN_EDGE, window.innerWidth - w - SCREEN_EDGE)
  const maxTop = Math.max(SCREEN_EDGE, window.innerHeight - h - SCREEN_EDGE)
  return { left: Math.min(Math.max(p.left, SCREEN_EDGE), maxLeft), top: Math.min(Math.max(p.top, SCREEN_EDGE), maxTop) }
}

function overlaps(c: Box, p: Point, w: number, h: number) {
  return c.left < p.left + w && c.left + c.width > p.left && c.top < p.top + h && c.top + c.height > p.top
}

/** Bottom left; if it covers the highlight, bottom right; otherwise top right. */
function automaticSpot(highlight: Box | null, w: number, h: number): Point {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const left = { left: PANEL_MARGIN, top: vh - h - PANEL_MARGIN }
  if (!highlight || !overlaps(highlight, left, w, h)) return left
  const right = { left: vw - w - PANEL_MARGIN, top: vh - h - PANEL_MARGIN }
  return overlaps(highlight, right, w, h) ? { left: vw - w - PANEL_MARGIN, top: PANEL_MARGIN } : right
}

function isControl(el: EventTarget | null) {
  return !!(el as HTMLElement | null)?.closest?.('button, a, input, select, textarea, [role="button"]')
}

function findTarget(targets: string[]): HTMLElement | null {
  for (const name of targets) {
    const el = document.querySelector<HTMLElement>(`[data-tour="${name}"]`)
    if (el?.isConnected) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) return el
    }
  }
  return null
}

export function Roteiro({ steps, step, onStep, onExit }: {
  steps: Step[]
  step: number
  onStep: (n: number) => void
  onExit: () => void
}) {
  const t = useT()
  const current = steps[step - 1]
  const total = steps.length
  const [highlight, setHighlight] = useState<Box | null>(null)
  const [activeTarget, setActiveTarget] = useState<string | null>(null)
  const targetRef = useRef<HTMLElement | null>(null)
  const scrolledTo = useRef<HTMLElement | null>(null)
  const lastBox = useRef('')
  const panel = useRef<HTMLElement>(null)
  const [manual, setManual] = useState<Point | null>(null)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [, redraw] = useState(0)

  useEffect(() => {
    const el = panel.current
    if (!el) return
    const measure = () => setSize((s) => (s && s.w === el.offsetWidth && s.h === el.offsetHeight ? s : { w: el.offsetWidth, h: el.offsetHeight }))
    measure()
    const obs = new ResizeObserver(measure)
    obs.observe(el)
    const onResize = () => redraw((n) => n + 1)
    window.addEventListener('resize', onResize)
    return () => { obs.disconnect(); window.removeEventListener('resize', onResize) }
  }, [])

  // The target may take a moment to exist (the page loads its data): look again every 300 ms.
  useEffect(() => {
    targetRef.current = null
    scrolledTo.current = null
    // A step that highlights the same element as the previous one: without this the box "did not change" and never comes back.
    lastBox.current = ''
    setHighlight(null)
    setActiveTarget(null)
    const search = () => {
      const el = findTarget(current.targets)
      if (el !== targetRef.current) { targetRef.current = el; setActiveTarget(el?.dataset.tour ?? null) }
      if (el && scrolledTo.current !== el) {
        scrolledTo.current = el
        const r = el.getBoundingClientRect()
        if (r.top < 0 || r.bottom > window.innerHeight) {
          el.scrollIntoView({ behavior: 'smooth', block: r.height > window.innerHeight * 0.8 ? 'start' : 'center' })
        }
      }
    }
    search()
    const timer = setInterval(search, 300)
    return () => clearInterval(timer)
  }, [step, current.targets])

  // The highlight follows the target frame by frame (scrolling, animations, layout changes).
  useEffect(() => {
    let frame = 0
    const follow = () => {
      const el = targetRef.current
      if (el?.isConnected) {
        const r = el.getBoundingClientRect()
        const c = { top: r.top - HIGHLIGHT_MARGIN, left: r.left - HIGHLIGHT_MARGIN, width: r.width + 2 * HIGHLIGHT_MARGIN, height: r.height + 2 * HIGHLIGHT_MARGIN }
        const key = [c.top, c.left, c.width, c.height].map(Math.round).join('|')
        if (key !== lastBox.current) { lastBox.current = key; setHighlight(c) }
      } else if (lastBox.current) { lastBox.current = ''; setHighlight(null) }
      frame = requestAnimationFrame(follow)
    }
    frame = requestAnimationFrame(follow)
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onExit(); return }
      const tag = (e.target as HTMLElement | null)?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if (typing || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowRight' && step < total) { e.preventDefault(); onStep(step + 1) }
      if (e.key === 'ArrowLeft' && step > 1) { e.preventDefault(); onStep(step - 1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step, total, onStep, onExit])

  const grab = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || isControl(e.target) || !panel.current) return
    const r = panel.current.getBoundingClientRect()
    drag.current = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top }
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    e.preventDefault()
  }
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = panel.current
    if (d && d.id === e.pointerId && el) setManual(insideScreen({ left: e.clientX - d.dx, top: e.clientY - d.dy }, el.offsetWidth, el.offsetHeight))
  }
  const release = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return
    drag.current = null
    setDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const write = current.kind === 'write'
  const spot = size ? insideScreen(manual ?? automaticSpot(highlight, size.w, size.h), size.w, size.h) : null

  return (
    <>
      {highlight && (
        <div className={`rot-spot ${write ? 'escrita' : ''}`} data-alvo={activeTarget ?? ''} aria-hidden
          style={{ top: highlight.top, left: highlight.left, width: highlight.width, height: highlight.height }} />
      )}
      <aside ref={panel} className={`rot-painel ${dragging ? 'arrastando' : ''} ${manual ? 'manual' : ''}`} role="dialog" aria-label={t({ en: 'Guided demo', pt: 'Demo guiada' })}
        data-passo={step} style={spot ? { left: spot.left, top: spot.top, bottom: 'auto' } : undefined}>
        <div className="rot-arraste" title={t({ en: 'Drag to move', pt: 'Arraste para mover' })} onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
          onDoubleClick={(e) => { if (!isControl(e.target)) setManual(null) }}>
          <div className="rot-alca" aria-hidden><GripHorizontal size={14} /></div>
          <div className="rot-topo">
            <span className="rot-num">{step}<small>/{total}</small></span>
            <span className={`rot-tipo ${write ? 'escrita' : ''}`}>
              {write ? <><MousePointerClick size={12} /> {t({ en: 'Action · you click', pt: 'Ação · você clica' })}</> : <><Eye size={12} /> {t({ en: 'Read', pt: 'Leitura' })}</>}
            </span>
            <span className="rot-tempo"><Clock size={12} /> {t(current.time)}</span>
            <button className="rot-fechar" onClick={onExit} title={t({ en: 'Exit the guided demo (Esc)', pt: 'Sair da demo guiada (Esc)' })}><X size={15} /></button>
          </div>
          <h4>{t(current.title)}</h4>
        </div>
        <p className="rot-fala">“{t(current.say)}”</p>
        {current.action && <p className="rot-acao">{t(current.action)}</p>}
        {!highlight && <p className="rot-busca">{t({ en: 'Looking for the element on screen…', pt: 'Procurando o elemento na tela…' })}</p>}
        <div className="rot-pontos">
          {steps.map((s, i) => (
            <button key={i} className={`${i + 1 === step ? 'sel' : ''} ${s.kind === 'write' ? 'escrita' : ''}`} title={`${i + 1}. ${t(s.title)}`} onClick={() => onStep(i + 1)} />
          ))}
        </div>
        <div className="rot-botoes">
          <button className="btn-fantasma" disabled={step <= 1} onClick={() => onStep(step - 1)}><ChevronLeft size={15} /> {t({ en: 'Back', pt: 'Anterior' })}</button>
          <span className="rot-dica">← → · Esc</span>
          {step < total
            ? <button className="rot-proximo" onClick={() => onStep(step + 1)}>{t({ en: 'Next', pt: 'Próximo' })} <ChevronRight size={15} /></button>
            : <button className="rot-proximo" onClick={onExit}>{t({ en: 'Finish', pt: 'Concluir' })}</button>}
        </div>
      </aside>
    </>
  )
}
