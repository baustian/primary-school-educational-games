import { useEffect, useState } from 'react'
import { makeTiles } from '../utils/syllables.js'
import { randomPraise, speak } from '../utils/speech.js'
import { useSyllableReader } from '../utils/useSyllableReader.js'
import { BigButton, Burst, ColoredWord, Machine, SmallButton, Txt } from './ui.jsx'

/**
 * Armar la palabra: se escucha la palabra y se tocan las sílabas en orden.
 * Una sílaba equivocada suena, tiembla y vuelve a la cinta; las correctas quedan.
 */
export default function BuildWord({ item, level, onAnswer }) {
  const { syllables } = item
  const word = syllables.join('')
  const [tiles] = useState(() => makeTiles(item, level))
  const [placed, setPlaced] = useState([]) // ids de las fichas ya ubicadas, en orden
  const [wrongId, setWrongId] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [hinted, setHinted] = useState(false)
  const [active, readSyllables] = useSyllableReader(syllables)
  const done = placed.length === syllables.length

  useEffect(() => {
    const t = setTimeout(() => speak(word), 350)
    return () => clearTimeout(t)
  }, [word])

  useEffect(() => {
    if (wrongId === null) return undefined
    const t = setTimeout(() => setWrongId(null), 700)
    return () => clearTimeout(t)
  }, [wrongId])

  const place = (tile) => {
    const next = [...placed, tile.id]
    setPlaced(next)
    if (next.length === syllables.length) readSyllables(randomPraise())
    else speak(tile.text)
  }

  const tap = (tile) => {
    if (done || wrongId !== null || placed.includes(tile.id)) return
    if (tile.text === syllables[placed.length]) {
      place(tile)
    } else {
      speak(tile.text)
      setMistakes((m) => m + 1)
      setWrongId(tile.id)
    }
  }

  const hint = () => {
    if (done || wrongId !== null) return
    const tile = tiles.find((t) => t.text === syllables[placed.length] && !placed.includes(t.id))
    if (!tile) return
    setHinted(true)
    place(tile)
  }

  const textOf = (id) => tiles.find((t) => t.id === id)?.text

  return (
    <div className="space-y-6">
      <Machine emoji={item.emoji} onListen={() => speak(word)} onSlow={() => readSyllables()} />

      {done ? (
        <div className="relative flex flex-col items-center gap-5 animate-pop">
          <Burst />
          <ColoredWord syllables={syllables} active={active} />
          <p className="text-5xl font-extrabold text-green-600 font-nunito tracking-wide">
            <Txt>{word}</Txt>
          </p>
          <BigButton color="from-green-500 to-emerald-600" onClick={() => onAnswer(mistakes === 0 && !hinted)}>
            Siguiente ➡️
          </BigButton>
        </div>
      ) : (
        <>
          {/* Moldes donde van las sílabas */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {syllables.map((_, i) => {
              const filled = i < placed.length
              const current = i === placed.length
              return (
                <div
                  key={i}
                  className={`min-w-20 sm:min-w-24 h-20 sm:h-24 px-2 rounded-2xl border-4 flex items-center justify-center text-3xl sm:text-4xl font-extrabold font-nunito transition-all ${
                    filled
                      ? 'border-green-500 bg-green-50 text-green-700 animate-pop'
                      : current
                        ? 'border-dashed border-red-400 bg-red-50 ring-4 ring-red-200'
                        : 'border-dashed border-gray-300 bg-gray-50'
                  }`}
                >
                  {filled && <Txt>{textOf(placed[i])}</Txt>}
                </div>
              )
            })}
          </div>

          {/* Cinta transportadora con las fichas */}
          <div className="rounded-3xl bg-slate-700 p-3 sm:p-4 shadow-inner">
            <div className="flex flex-wrap justify-center gap-3 rounded-2xl bg-[repeating-linear-gradient(90deg,#475569_0_18px,#334155_18px_36px)] p-3 sm:p-4">
              {tiles.map((tile) => {
                const used = placed.includes(tile.id)
                const wrong = wrongId === tile.id
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => tap(tile)}
                    disabled={used}
                    className={`min-w-20 sm:min-w-24 h-16 sm:h-20 px-3 rounded-2xl border-b-8 text-3xl sm:text-4xl font-extrabold font-nunito shadow-md transition-all ${
                      wrong
                        ? 'bg-red-400 border-red-700 text-white animate-shake'
                        : 'bg-yellow-300 border-yellow-600 text-gray-800 hover:scale-110 active:scale-95'
                    } disabled:opacity-0 disabled:pointer-events-none`}
                  >
                    <Txt>{tile.text}</Txt>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <SmallButton onClick={hint} className={mistakes >= 2 ? 'animate-pulse border-red-400' : ''}>
              💡 Pista
            </SmallButton>
            <p className="text-base text-gray-500 font-nunito text-center">
              Tocá las sílabas en orden. Si no sabés cuál sigue, tocá 🐢 para escucharla despacio.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
