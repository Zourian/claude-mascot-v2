// Proyecta un SVG de la gatita: qué píxeles se ven en cada instante. Entiende lo que
// dibujo.ts escribe (grupos con clases, trazos m/h, contornos m/h/v/z y animaciones a
// saltos), y se queja si encuentra otra cosa, para no dar por bueno lo que no ha mirado.
type Estilo = Record<string, string>
type Regla = { clases: string[]; pone: Estilo; orden: number }
type Nodo = { clases: string[]; transforma: string; hijos: Nodo[]; d?: string }
export type Punto = readonly [number, number, string]

const PORCIENTO = /^(\d+(?:\.\d+)?)%$/

const lee = (css: string) => {
  const reglas: Regla[] = []
  const claves = new Map<string, [number, Estilo][]>()
  const pone = (texto: string): Estilo =>
    Object.fromEntries(
      texto.split(';').filter(t => t.trim() !== '').map(t => {
        const corte = t.indexOf(':')
        return [t.slice(0, corte).trim(), t.slice(corte + 1).trim()]
      }),
    )
  const limpio = css.replace(/\/\*.*?\*\//gs, '')
  const trozos = /@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}|([^{}@]+)\{([^{}]*)\}/g
  for (const [, nombre, cuadros, selector, cuerpo] of limpio.matchAll(trozos)) {
    if (nombre !== undefined) {
      const lista = [...cuadros!.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, cuando, que]) =>
        cuando!.split(',').map((c): [number, Estilo] => {
          const t = c.trim()
          return [t === 'to' ? 1 : t === 'from' ? 0 : Number(PORCIENTO.exec(t)![1]) / 100, pone(que!)]
        }),
      )
      claves.set(nombre, lista.sort((a, b) => a[0] - b[0]))
    } else {
      for (const s of selector!.split(',')) {
        reglas.push({
          clases: s.trim().split(/\s+/).map(c => c.replace('.', '')),
          pone: pone(cuerpo!), orden: reglas.length,
        })
      }
    }
  }
  return { reglas, claves }
}

const ms = (t: string) => (t.endsWith('ms') ? Number(t.slice(0, -2)) : Number(t.slice(0, -1)) * 1000)

type Animacion = {
  nombre: string; dura: number; espera: number; veces: number; ritmo: string; relleno: string
}

/** `animation` entera o por partes: listas que se repiten hasta cubrir los nombres. */
const animaciones = (e: Estilo): Animacion[] => {
  if (e.animation) {
    const [nombre, dura, ritmo, ...resto] = e.animation.split(/\s+/)
    const tiempo = resto.find(r => /^-?[\d.]+m?s$/.test(r))
    return [{
      nombre: nombre!, dura: ms(dura!), espera: tiempo ? ms(tiempo) : 0, ritmo: ritmo!,
      veces: resto.includes('infinite') ? Infinity : 1,
      relleno: resto.find(r => /both|forwards/.test(r)) ?? 'none',
    }]
  }
  const nombres = (e['animation-name'] ?? '').split(',').filter(n => n !== '')
  const parte = (que: string, i: number, sin: string) => {
    const lista = (e[`animation-${que}`] ?? sin).split(',')
    return lista[i % lista.length]!
  }
  return nombres.map((nombre, i) => ({
    nombre,
    dura: ms(parte('duration', i, '0s')), espera: ms(parte('delay', i, '0s')),
    veces: Number(parte('iteration-count', i, '1').replace('infinite', 'Infinity')),
    ritmo: parte('timing-function', i, 'ease'), relleno: parte('fill-mode', i, 'none'),
  }))
}

const TRASLADA = /^translate(X|Y)?\((-?[\d.]+)(?:px)?(?:[ ,]+(-?[\d.]+)(?:px)?)?\)$/
/** Solo desplazamientos enteros y, en la vuelta, un espejo: lo demás dejaría medios píxeles. */
const mueve = (texto: string | undefined): [number, number] => {
  if (!texto || texto === 'none') {
    return [0, 0]
  }
  const m = TRASLADA.exec(texto)
  if (!m) {
    throw new Error(`No entiendo «${texto}»`)
  }
  const n = Number(m[2])
  return m[1] === 'Y' ? [0, n] : [n, Number(m[3] ?? 0)]
}

const arbol = (svg: string) => {
  const raiz: Nodo = { clases: [], transforma: '', hijos: [] }
  const pila = [raiz]
  let css = ''
  for (const [entero, cierra, etiqueta, atributos, , estilo] of svg.matchAll(
    /<(\/)?(svg|g|path|text|style)([^<>]*?)(\/)?>(?:((?<=<style>)[^<]*))?/g,
  )) {
    const saca = (que: string) => new RegExp(`(?:^|\\s)${que}="([^"]*)"`).exec(atributos!)?.[1]
    if (etiqueta === 'style') {
      css += estilo ?? ''
    } else if (cierra) {
      pila.pop()
    } else {
      const nodo: Nodo = {
        clases: (saca('class') ?? '').split(' ').filter(c => c !== ''),
        transforma: saca('transform') ?? '', hijos: [], d: saca('d'),
      }
      pila[pila.length - 1]!.hijos.push(nodo)
      if (!entero.endsWith('/>')) {
        pila.push(nodo)
      }
    }
  }
  return { raiz, css }
}

/** Los píxeles que pinta un `d`: filas de 1 px, o lo de dentro de un contorno cerrado. */
const pinta = (d: string): (readonly [number, number])[] => {
  const pasos = [...d.matchAll(/([mhvz])(-?[\d.]+)?(?: ?(-?[\d.]+))?/g)]
  if (pasos.map(p => p[0]).join('') !== d) {
    throw new Error(`No entiendo el trazo «${d.slice(0, 40)}»`)
  }
  const puntos: (readonly [number, number])[] = []
  let [x, y, sx, sy] = [0, 0, 0, 0]
  if (!d.includes('z')) {
    for (const [, que, a, b] of pasos) {
      x += Number(a)
      if (que === 'm') {
        y += Number(b)
      } else {
        for (let i = x - Number(a); i < x; i++) {
          puntos.push([i, y - 0.5])
        }
      }
    }
    return puntos
  }
  // Cada lado vertical cambia dentro por fuera en las filas que cruza.
  const cruces = new Map<number, [number, number][]>()
  const baja = (x0: number, desde: number, hasta: number) => {
    for (let f = Math.min(desde, hasta); f < Math.max(desde, hasta); f++) {
      cruces.set(f, [...(cruces.get(f) ?? []), [x0, desde < hasta ? 1 : -1]])
    }
  }
  for (const [, que, a, b] of pasos) {
    if (que === 'm') {
      ;[sx, sy] = [sx + Number(a), sy + Number(b)]
      ;[x, y] = [sx, sy]
    } else if (que === 'h') {
      x += Number(a)
    } else if (que === 'v') {
      baja(x, y, y + Number(a))
      y += Number(a)
    } else {
      if (x !== sx && y !== sy) {
        throw new Error('Un contorno se cierra en diagonal')
      }
      baja(x, y, sy)
    }
  }
  for (const [f, lados] of cruces) {
    lados.sort((p, q) => p[0] - q[0])
    let dentro = 0
    lados.forEach(([desde, signo], i) => {
      dentro += signo
      if (dentro !== 0) {
        for (let c = desde; c < (lados[i + 1]?.[0] ?? desde); c++) {
          puntos.push([c, f])
        }
      }
    })
  }
  return puntos
}

/** Lo que vale una propiedad animada en un instante; sin animación, lo que diga la regla. */
const vale = (
  propia: string | undefined, que: string, lista: readonly Animacion[],
  claves: ReadonlyMap<string, [number, Estilo][]>, t: number,
): string | undefined => {
  let valor = propia
  for (const a of lista) {
    const cuadros = claves.get(a.nombre)
    if (!cuadros?.some(([, e]) => que in e)) {
      continue
    }
    const pasado = t - a.espera
    const fin = a.dura * a.veces
    const activa = pasado >= 0 && pasado < fin
    if (!activa && !(pasado < 0 && a.relleno === 'both') && !(pasado >= fin && /both|forwards/.test(a.relleno))) {
      continue
    }
    const vueltas = Math.min(a.veces, Math.max(0, pasado / a.dura))
    const parte = pasado >= fin && Number.isInteger(vueltas) ? 1 : vueltas % 1
    // Al completar la vuelta se ve lo que hay sin animar, si no hay cuadro del 100 %.
    if (parte === 1 && cuadros[cuadros.length - 1]![0] < 1) {
      valor = propia
      continue
    }
    if (cuadros[0]![0] !== 0) {
      throw new Error(`A «${a.nombre}» le falta el cuadro del 0 %`)
    }
    const i = cuadros.findLastIndex(([p]) => p <= parte + 1e-9)
    const [desde, aqui] = cuadros[i]!
    const luego = cuadros[i + 1]
    const saltos = /steps\((\d+)\)/.exec(aqui['animation-timing-function'] ?? a.ritmo)
    if (luego && saltos) {
      const van = Math.floor(((parte - desde) / (luego[0] - desde)) * Number(saltos[1]) + 1e-6)
      const [x0, x1] = [mueve(aqui[que])[0], mueve(luego[1][que])[0]]
      valor = `translateX(${x0 + ((x1 - x0) * van) / Number(saltos[1])}px)`
    } else {
      valor = aqui[que]
    }
  }
  return valor
}

/**
 * Los píxeles visibles en el instante `t`, en píxeles del sprite, cada uno con la clase
 * de su color. Con `solo`, los de dentro de los grupos con esa clase, aunque los tape otro.
 */
export const proyecta = (svg: string) => {
  const { raiz, css } = arbol(svg)
  const { reglas, claves } = lee(css)
  const estilos = new Map<Nodo, { e: Estilo; lista: readonly Animacion[] }>()
  /** Qué clases hay de un nodo hacia dentro: para no recorrer lo que no se pide. */
  const lleva = new Map<Nodo, Set<string>>()
  const trazos = new Map<Nodo, (readonly [number, number])[]>()
  const prepara = (n: Nodo, encima: readonly string[]) => {
    const suyas = reglas
      .filter(({ clases }) =>
        n.clases.includes(clases[clases.length - 1]!) && clases.slice(0, -1).every(c => encima.includes(c)))
      .sort((a, b) => a.clases.length - b.clases.length || a.orden - b.orden)
    const e: Estilo = Object.assign({}, ...suyas.map(r => r.pone))
    estilos.set(n, { e, lista: animaciones(e) })
    if (n.d !== undefined && n.clases.length > 0) {
      trazos.set(n, pinta(n.d))
    }
    n.hijos.forEach(h => prepara(h, [...encima, ...n.clases]))
    lleva.set(n, new Set([...n.clases, ...n.hijos.flatMap(h => [...lleva.get(h)!])]))
  }
  prepara(raiz, [])

  return (t: number, solo?: string): Map<string, Punto> => {
    const visto = new Map<string, Punto>()
    const ve = (n: Nodo, dx: number, dy: number, espejo: number, dentro: boolean) => {
      if (!dentro && !lleva.get(n)!.has(solo!)) {
        return
      }
      const { e, lista } = estilos.get(n)!
      if (vale(e.opacity, 'opacity', lista, claves, t) === '0') {
        return
      }
      let [x, y] = mueve(vale(e.transform, 'transform', lista, claves, t))
      let mira = espejo
      const [, columnas] = /^translate\((\d+) 0\) scale\(-1 1\)$/.exec(n.transforma) ?? []
      if (columnas !== undefined) {
        x += Number(columnas)
        mira = -espejo
      } else if (!n.transforma.startsWith('scale(')) {
        const [a, b] = mueve(n.transforma)
        x += a
        y += b
      }
      const [ox, oy] = [dx + espejo * x, dy + y]
      const mio = dentro || (solo !== undefined && n.clases.includes(solo))
      if (mio) {
        for (const [a, b] of trazos.get(n) ?? []) {
          const [px, py] = [mira > 0 ? ox + a : ox - a - 1, oy + b]
          if (!Number.isInteger(px) || !Number.isInteger(py)) {
            throw new Error(`Un píxel cae en ${px},${py}`)
          }
          visto.set(`${px},${py}`, [px, py, n.clases[0]!.slice(-1)])
        }
      }
      n.hijos.forEach(h => ve(h, ox, oy, mira, mio))
    }
    ve(raiz, 0, 0, 1, solo === undefined)
    return visto
  }
}
