// Ayuda visual: puntos en cuadros de 10 (hasta 20) o bloques de base 10 (números grandes).

const DOT = {
  a: 'bg-sky-500 border-sky-600',
  b: 'bg-orange-400 border-orange-500',
  crossed: 'bg-gray-200 border-gray-300',
  hidden: 'bg-white border-emerald-500 border-dashed',
  empty: 'bg-white border-gray-200',
}

function Dot({ kind }) {
  return (
    <span
      className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 ${DOT[kind]}`}
      aria-hidden="true"
    >
      {kind === 'crossed' && <span className="text-xl font-extrabold text-red-500 leading-none">✕</span>}
      {kind === 'hidden' && <span className="text-sm font-extrabold text-emerald-600 leading-none">?</span>}
    </span>
  )
}

const repeat = (kind, n) => Array.from({ length: Math.max(0, n) }, () => kind)

function dotsFor(q) {
  const { a, b, result, op, hide } = q
  if (op === '+') {
    if (hide === 'result') return { cells: [...repeat('a', a), ...repeat('b', b)], tip: `Contá todos los puntos: los ${a} azules y los ${b} naranjas.` }
    if (hide === 'b') return { cells: [...repeat('a', a), ...repeat('hidden', result - a)], tip: `Tenés ${a}. ¿Cuántos faltan para llegar a ${result}?` }
    return { cells: [...repeat('hidden', result - b), ...repeat('b', b)], tip: `¿Cuántos hay que sumarle a ${b} para llegar a ${result}?` }
  }
  if (hide === 'result') return { cells: [...repeat('a', a - b), ...repeat('crossed', b)], tip: `Había ${a} y tachamos ${b}. ¿Cuántos quedan?` }
  if (hide === 'b') return { cells: [...repeat('a', result), ...repeat('hidden', a - result)], tip: `Había ${a} y quedaron ${result}. ¿Cuántos se fueron?` }
  return { cells: [...repeat('a', result), ...repeat('crossed', b)], tip: `Quedaron ${result} y tachamos ${b}. ¿Cuántos había al principio?` }
}

function DotsAid({ q }) {
  const { cells, tip } = dotsFor(q)
  const frames = []
  for (let i = 0; i < Math.max(cells.length, 1); i += 10) {
    const frame = cells.slice(i, i + 10)
    frames.push([...frame, ...repeat('empty', 10 - frame.length)])
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-center gap-3">
        {frames.map((frame, f) => (
          <div key={f} className="grid grid-cols-5 gap-1.5 bg-slate-100 border-4 border-slate-300 rounded-2xl p-2">
            {frame.map((kind, i) => (
              <Dot key={i} kind={kind} />
            ))}
          </div>
        ))}
      </div>
      <p className="text-center text-lg font-bold text-gray-700 font-nunito">{tip}</p>
    </div>
  )
}

function Hundred() {
  return (
    <span
      className="grid grid-cols-10 w-14 h-14 sm:w-16 sm:h-16 border-2 border-rose-600 bg-rose-400 gap-px p-px"
      aria-hidden="true"
    >
      {Array.from({ length: 100 }, (_, i) => (
        <span key={i} className="bg-rose-300" />
      ))}
    </span>
  )
}

function Ten() {
  return (
    <span className="flex flex-col w-3.5 h-14 sm:h-16 border-2 border-amber-600 bg-amber-500 gap-px p-px" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className="flex-1 bg-amber-300" />
      ))}
    </span>
  )
}

const Unit = () => <span className="w-3.5 h-3.5 border-2 border-sky-600 bg-sky-300" aria-hidden="true" />

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

function describe(n) {
  const c = Math.floor(n / 100)
  const d = Math.floor((n % 100) / 10)
  const u = n % 10
  const parts = []
  if (c) parts.push(plural(c, 'centena', 'centenas'))
  if (d) parts.push(plural(d, 'decena', 'decenas'))
  if (u || !parts.length) parts.push(plural(u, 'unidad', 'unidades'))
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}` : parts[0]
}

function Blocks({ n, label }) {
  const c = Math.floor(n / 100)
  const d = Math.floor((n % 100) / 10)
  const u = n % 10
  return (
    <div className="bg-white rounded-2xl border-2 border-gray-200 p-3 space-y-2">
      <p className="font-nunito text-gray-700">
        <span className="text-2xl font-extrabold text-gray-900 tabular-nums">{n}</span>{' '}
        <span className="text-sm">{label}</span>
      </p>
      <div className="flex flex-wrap items-end gap-2">
        {c > 0 && <div className="flex flex-wrap gap-1">{Array.from({ length: c }, (_, i) => <Hundred key={i} />)}</div>}
        {d > 0 && <div className="flex gap-1">{Array.from({ length: d }, (_, i) => <Ten key={i} />)}</div>}
        {u > 0 && (
          <div className="grid grid-cols-5 gap-1 content-end">
            {Array.from({ length: u }, (_, i) => (
              <Unit key={i} />
            ))}
          </div>
        )}
      </div>
      <p className="text-sm text-gray-600 font-nunito">= {describe(n)}</p>
    </div>
  )
}

function BlocksAid({ q }) {
  const known = ['a', 'b', 'result'].filter((key) => key !== q.hide)
  const labels = { a: 'tenemos', b: q.op === '+' ? 'sumamos' : 'sacamos', result: 'resultado' }
  let tip
  if (q.hide !== 'result') {
    tip =
      q.op === '+'
        ? 'Pensá cuánto le falta al número más chico para llegar al resultado. Primero las decenas, después las unidades.'
        : 'Pensá cuánto hay de diferencia entre los dos números. Primero las decenas, después las unidades.'
  } else if (q.op === '+') {
    tip = 'Sumá primero las unidades. Si llegás a 10 o más, armá una decena nueva y llevala a las decenas. 🔁'
  } else {
    tip = 'Restá primero las unidades. Si arriba no alcanzan, desarmá una decena: ¡son 10 unidades más! 🔨'
  }
  return (
    <div className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        {known.map((key) => (
          <Blocks key={key} n={q[key]} label={labels[key]} />
        ))}
      </div>
      <p className="text-center text-lg font-bold text-gray-700 font-nunito">{tip}</p>
      <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-gray-500 font-nunito">
        <span className="flex items-center gap-1">
          <span className="w-3.5 h-3.5 bg-rose-400 border-2 border-rose-600" aria-hidden="true" /> centena = 100
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-3.5 bg-amber-400 border-2 border-amber-600" aria-hidden="true" /> decena = 10
        </span>
        <span className="flex items-center gap-1">
          <Unit /> unidad = 1
        </span>
      </p>
    </div>
  )
}

export default function Aid({ q }) {
  const small = Math.max(q.a, q.b, q.result) <= 20
  return (
    <div className="bg-emerald-50 border-4 border-emerald-200 rounded-3xl p-4 animate-pop">
      <p className="text-center text-sm font-extrabold uppercase tracking-wide text-emerald-700 font-nunito mb-3">
        💡 Ayuda
      </p>
      {small ? <DotsAid q={q} /> : <BlocksAid q={q} />}
    </div>
  )
}
