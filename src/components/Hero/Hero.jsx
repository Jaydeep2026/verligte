import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import HeroBlocks from '../HeroBlocks/HeroBlocks'
import './Hero.css'

const LINES = [
  'We create thoughtful',
  'digital experiences',
  'through design,',
  'technology',
  'and purpose.',
  'Rooted in Mumbai.',
  'Creating for the world.',
]
const TEXT = LINES.join(' ')

const START_DELAY = 0.2
const TYPE_DURATION = 1.75
const FADE_DURATION = 0.25
const CARET_IDLE = 1.2

export default function Hero({ revealed }) {
  const root = useRef(null)
  const typing = useRef(null)
  const [blocksDone, setBlocksDone] = useState(false)

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return undefined

    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray(root.current.querySelectorAll('.hero__char'))
      const ease = gsap.parseEase('sine.inOut')
      const clearCaret = () => chars.forEach(char => char.classList.remove('is-cursor', 'is-idle'))
      const tl = gsap.timeline({ paused: true, delay: START_DELAY })
      let previous = null

      gsap.set(chars, { autoAlpha: 0 })

      chars.forEach((char, i) => {
        const time = TYPE_DURATION * ease(i / (chars.length - 1))

        tl.to(char, { autoAlpha: 1, duration: FADE_DURATION, ease: 'none' }, time)
        tl.call(
          () => {
            previous?.classList.remove('is-cursor')
            char.classList.add('is-cursor')
            previous = char
          },
          null,
          time
        )
      })

      tl.call(() => chars[chars.length - 1].classList.add('is-idle'), null, TYPE_DURATION + FADE_DURATION)
      tl.call(clearCaret, null, TYPE_DURATION + FADE_DURATION + CARET_IDLE)

      typing.current = tl
    }, root)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (blocksDone) typing.current?.play()
  }, [blocksDone])

  return (
    <section ref={root} className={`hero ${revealed ? 'is-in' : ''}`} id="top">
      <div className="hero__bg">
        <div className="hero__haze" />
      </div>

      <h1 className="hero__intro" aria-label={TEXT}>
        {LINES.map(line => (
          <span key={line} className="hero__line" aria-hidden="true">
            {line.split(' ').map((word, w, words) => (
              <span key={w}>
                <span className="hero__word">
                  {[...word].map((char, c) => (
                    <span key={c} className="hero__char">
                      {char}
                    </span>
                  ))}
                </span>
                {w < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </span>
        ))}
      </h1>

      <div className="hero__art">
        <HeroBlocks revealed={revealed} onDone={() => setBlocksDone(true)} />
      </div>

      <span className="hero__badge mono"># Web design &amp; development</span>
    </section>
  )
}