import { useCallback, useEffect, useRef, useState } from 'react'
import { speak } from './speech.js'

const STEP_MS = 750

/**
 * Lee una palabra sílaba por sílaba resaltando la sílaba que suena, y al final
 * dice la palabra entera (y un festejo, si se pasa).
 * Devuelve [sílaba activa (-1 si ninguna), función para leer].
 */
export function useSyllableReader(syllables) {
  const [active, setActive] = useState(-1)
  const timers = useRef([])

  const clear = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => clear, [])

  const read = useCallback(
    (extra) => {
      clear()
      speak([...syllables, syllables.join(''), extra], { rate: 0.75 })
      syllables.forEach((_, i) => {
        timers.current.push(setTimeout(() => setActive(i), i * STEP_MS))
      })
      timers.current.push(setTimeout(() => setActive(-1), syllables.length * STEP_MS))
    },
    [syllables],
  )

  return [active, read]
}
