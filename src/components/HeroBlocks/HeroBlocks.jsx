import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { VIEWBOX, BLOCKS } from './blocksData'
import './HeroBlocks.css'

const START_DELAY = 0.3
const BOX_GAP = 0.32
const BASE_DURATION = 0.55
const DRAW_SPEED = 4200
const DRAW_EASE = 'power2.inOut'
const FILL_DURATION = 0.9

const clamp = value => Math.min(1, Math.max(0, value))

function describe({ x, y, w, h, r }) {
  const k = Math.min(r, w / 2, h / 2)
  const right = x + w
  const bottom = y + h
  const arc = (Math.PI * k) / 2

  return {
    paths: [
      `M${x + k} ${y}H${right - k}A${k} ${k} 0 0 1 ${right} ${y + k}`,
      `M${right} ${y + k}V${bottom - k}A${k} ${k} 0 0 1 ${right - k} ${bottom}`,
      `M${right - k} ${bottom}H${x + k}A${k} ${k} 0 0 1 ${x} ${bottom - k}`,
      `M${x} ${bottom - k}V${y + k}A${k} ${k} 0 0 1 ${x + k} ${y}`,
    ],
    lengths: [w - 2 * k + arc, h - 2 * k + arc, w - 2 * k + arc, h - 2 * k + arc],
  }
}

const SHAPES = BLOCKS.map(block => ({ ...block, ...describe(block) }))

export default function HeroBlocks({ revealed, onDone }) {
  const root = useRef(null)
  const timeline = useRef(null)
  const finished = useRef(onDone)
  finished.current = onDone

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      root.current.classList.add('is-ready')
      return undefined
    }

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root)
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          root.current.classList.add('is-ready')
          finished.current?.()
        },
      })

      q('.blocks__box').forEach((box, index) => {
        const shape = SHAPES[index]
        const lines = box.querySelectorAll('.blocks__line')
        const fill = box.querySelector('.blocks__fill')
        const total = shape.lengths.reduce((sum, length) => sum + length, 0)
        const offsets = shape.lengths.map((_, n) => shape.lengths.slice(0, n).reduce((sum, length) => sum + length, 0))
        const duration = BASE_DURATION + total / DRAW_SPEED
        const start = START_DELAY + index * BOX_GAP
        const pen = { progress: 0 }

        const draw = () => {
          lines.forEach((line, n) => {
            const done = clamp((pen.progress * total - offsets[n]) / shape.lengths[n])
            line.setAttribute('stroke-dashoffset', String(1 - done))
          })
        }

        lines.forEach(line => {
          line.setAttribute('stroke-dasharray', '1')
          line.setAttribute('stroke-dashoffset', '1')
        })
        gsap.set(fill, { opacity: 0 })

        tl.to(
          pen,
          {
            progress: 1,
            duration,
            ease: DRAW_EASE,
            onUpdate: draw,
            onComplete: () => lines.forEach(line => line.removeAttribute('stroke-dasharray')),
          },
          start
        ).to(fill, { opacity: 1, duration: FILL_DURATION, ease: 'sine.out' }, start + duration * 0.7)
      })

      timeline.current = tl
    }, root)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (revealed) timeline.current?.play()
  }, [revealed])

  return (
    <svg
      ref={root}
      className="blocks"
      viewBox={`0 0 ${VIEWBOX.w} ${VIEWBOX.h}`}
      role="img"
      aria-label="Layout blocks drawn line by line"
    >
      {SHAPES.map(shape => (
        <g key={shape.id} className="blocks__box">
          <rect
            className="blocks__fill"
            x={shape.x}
            y={shape.y}
            width={shape.w}
            height={shape.h}
            rx={shape.r}
            fill={shape.fill}
          />
          {shape.paths.map((d, n) => (
            <path
              key={n}
              className="blocks__line"
              d={d}
              pathLength="1"
              fill="none"
              stroke={shape.stroke}
              strokeWidth={shape.sw}
            />
          ))}
        </g>
      ))}
    </svg>
  )
}