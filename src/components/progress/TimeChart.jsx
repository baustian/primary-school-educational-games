import { useId, useState } from 'react'

const W = 640
const H = 220
const PAD = { top: 14, right: 10, bottom: 30, left: 36 }
const COLOR = '#0d9488' // teal-600: one hue, one series per chart
const GRID = '#e5e7eb'
const AXIS_TEXT = '#6b7280'

function niceMax(value) {
  if (value <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(value))
  const n = value / pow
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10
  return nice * pow
}

// Bar with 4px rounded top corners anchored to the baseline.
function barPath(x, y, w, h) {
  const r = Math.min(4, w / 2, h)
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
}

/**
 * Single-series time chart (bar or line) with hover/focus tooltip and a table view.
 * data: [{ label, longLabel, [valueKey]: number|null }]
 */
export default function TimeChart({ title, data, valueKey, type = 'bar', maxValue, formatValue = String, unit = '' }) {
  const [active, setActive] = useState(null)
  const [showTable, setShowTable] = useState(false)
  const titleId = useId()

  const values = data.map((d) => d[valueKey])
  const yMax = maxValue ?? niceMax(Math.max(0, ...values.filter((v) => v != null)))
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const colW = innerW / Math.max(1, data.length)
  const x = (i) => PAD.left + colW * i + colW / 2
  const y = (v) => PAD.top + innerH - (v / yMax) * innerH
  const labelEvery = Math.ceil(data.length / 8)
  const ticks = [0, yMax / 2, yMax]
  const hasData = values.some((v) => v)

  const linePath = () => {
    let d = ''
    let open = false
    values.forEach((v, i) => {
      if (v == null) {
        open = false
        return
      }
      d += `${open ? 'L' : 'M'}${x(i)},${y(v)}`
      open = true
    })
    return d
  }

  const activeItem = active != null ? data[active] : null

  return (
    <figure className="bg-white rounded-2xl border-2 border-gray-200 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-2">
        <figcaption id={titleId} className="font-bold text-gray-800 font-nunito">
          {title}
        </figcaption>
        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          className="text-xs text-teal-700 hover:text-teal-900 underline font-nunito"
        >
          {showTable ? 'Ver gráfico' : 'Ver tabla'}
        </button>
      </div>

      {showTable ? (
        <div className="max-h-64 overflow-y-auto">
          <table className="w-full text-sm font-nunito">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-1 pr-2 font-semibold">Período</th>
                <th className="py-1 text-right font-semibold">{title}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.longLabel} className="border-b border-gray-100">
                  <td className="py-1 pr-2 text-gray-700">{d.longLabel}</td>
                  <td className="py-1 text-right text-gray-900 tabular-nums">
                    {d[valueKey] == null ? '—' : `${formatValue(d[valueKey])}${unit}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !hasData ? (
        <p className="text-sm text-gray-500 font-nunito py-10 text-center">Sin datos en este período.</p>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-labelledby={titleId}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth="1" />
                <text x={PAD.left - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill={AXIS_TEXT}>
                  {formatValue(Math.round(t))}
                </text>
              </g>
            ))}

            {type === 'line' && activeItem && (
              <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + innerH} stroke="#9ca3af" strokeWidth="1" strokeDasharray="3 3" />
            )}

            {type === 'bar' &&
              values.map((v, i) => {
                if (!v) return null
                const bw = Math.max(2, Math.min(28, colW - 2))
                return (
                  <path
                    key={i}
                    d={barPath(x(i) - bw / 2, y(v), bw, PAD.top + innerH - y(v))}
                    fill={COLOR}
                    opacity={active == null || active === i ? 1 : 0.55}
                  />
                )
              })}

            {type === 'line' && (
              <>
                <path d={linePath()} fill="none" stroke={COLOR} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                {values.map((v, i) =>
                  v == null ? null : (
                    <circle key={i} cx={x(i)} cy={y(v)} r={active === i ? 5 : 4} fill={COLOR} stroke="#fff" strokeWidth="2" />
                  ),
                )}
              </>
            )}

            {data.map((d, i) =>
              i % labelEvery === 0 ? (
                <text key={d.longLabel} x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" fill={AXIS_TEXT}>
                  {d.label}
                </text>
              ) : null,
            )}

            {/* Hit targets: the whole column, larger than the mark. */}
            {data.map((d, i) => (
              <rect
                key={`hit-${d.longLabel}`}
                x={PAD.left + colW * i}
                y={PAD.top}
                width={colW}
                height={innerH}
                fill="transparent"
                tabIndex={0}
                aria-label={`${d.longLabel}: ${d[valueKey] == null ? 'sin datos' : `${formatValue(d[valueKey])}${unit}`}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onTouchStart={() => setActive(i)}
              />
            ))}
          </svg>

          {activeItem && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-full bg-gray-900 text-white text-xs rounded-lg px-2.5 py-1.5 shadow-lg whitespace-nowrap font-nunito"
              style={{
                left: `${(x(active) / W) * 100}%`,
                top: `${((activeItem[valueKey] != null ? y(activeItem[valueKey]) : PAD.top + innerH) / H) * 100}%`,
                marginTop: -8,
              }}
            >
              <div className="text-gray-300">{activeItem.longLabel}</div>
              <div className="font-bold tabular-nums">
                {activeItem[valueKey] == null ? 'Sin datos' : `${formatValue(activeItem[valueKey])}${unit}`}
              </div>
            </div>
          )}
        </div>
      )}
    </figure>
  )
}
