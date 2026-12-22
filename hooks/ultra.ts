// El fondo morado de ultracode: la cuadrícula de la casilla de la app móvil. Los
// colores, el ancho de las olas y los tiempos están medidos en un vídeo suyo.

/** Lo que tarda en deshacerse al apagarse. */
export const SALE_MS = 320

type Fondo = { ancho: number; alto: number; fase: 'si' | 'sale'; seMueve: boolean }

/** Celda con su hueco, en px. Al 125% caen en píxeles enteros. */
export const CELDA = 8
const LLENO = 0.9
/** Del más oscuro al más claro: el tono 1 cubre todo y cada uno se pinta sobre el anterior. */
const TONOS = ['#161030', '#281c5c', '#3d298c', '#5d45d2', '#7c69db', '#aea1f0', '#f1ebfc']
/** Todo se mueve de dos en dos celdas: así el ajedrezado no baila. */
const PASO = 2
/** Con qué luz enciende cada celda de un bloque de 4x4; a media luz, un ajedrez. */
const TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/** Los tonos que la primera ola solo alcanza hacia la mitad: de qué % a qué % del cruce. */
const BRILLO: Readonly<Record<number, readonly [number, number]>> = { 6: [36, 78], 7: [41, 60] }

/** Siempre lo mismo para la misma celda: con otro texto la app recargaría el dibujo. */
const azar = (x: number, y: number) => {
  const n = Math.imul(Math.imul(x, 374761393) + Math.imul(y, 668265263), 1274126177)
  return (Math.imul(n ^ (n >>> 15), 2246822519) >>> 8) / 2 ** 24
}

/** Si una celda con esa luz (1 a 7, con decimales) llega al tono. */
const llega = (luz: number, tono: number, x: number, y: number) =>
  luz - tono + (TRAMA[(y & 3) * 4 + (x & 3)]! + 0.5) / 16 + (azar(x, y) - 0.5) * 0.45 > 0

/** Las celdas que cumplen, por tramos de fila: `m` hasta el tramo y lo que dé `tramo`. */
const celdas = (
  x0: number, x1: number, filas: number, si: (x: number, y: number) => boolean,
  tramo = (n: number) => `h${n}`, avanza = true,
) => {
  let [d, ax, ay] = ['', 0, 0]
  for (let y = 0; y < filas; y++) {
    for (let x = x0; x < x1; x++) {
      const desde = x
      while (x < x1 && si(x, y)) {
        x++
      }
      if (x > desde) {
        d += `m${desde - ax} ${y - ay}${tramo(x - desde)}`
        ;[ax, ay] = [avanza ? x : desde, y]
      }
    }
  }
  return d
}

const trazo = (tono: number, d: string, clase = '') =>
  d && `<path${clase && ` class="${clase}"`} stroke="${TONOS[tono - 1]}" d="M0 ${LLENO / 2}${d}"/>`

const par = (n: number) => Math.ceil(n / PASO) * PASO
const s = (n: number) => `${+n.toFixed(2)}s`

/** El fondo entero, en píxeles CSS. Encendido incluye la entrada y, detrás, el bucle. */
export const svgUltra = ({ ancho, alto, fase, seMueve }: Fondo): string => {
  const marco = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"`
  if (fase === 'sale' && !seMueve) {
    return `${marco}/>`
  }
  const [cols, filas] = [Math.ceil(ancho / CELDA), Math.ceil(alto / CELDA)]
  // La casilla mide 55 celdas. En una banda más ancha todo crece, pero menos que ella.
  const escala = Math.min(2, Math.max(1, Math.sqrt(cols / 55)))
  const ritmo = Math.sqrt(escala)

  // En reposo: índigo oscuro con alguna columna algo más clara.
  const reposo = (x: number, y: number) => {
    const lejos = (x - cols * 0.56 + Math.sin(y * 0.5)) / escala
    return 1.95 + 0.6 * Math.cos(lejos / 7) + 0.35 * Math.cos(lejos / 3.2 + 0.4)
  }
  const capas = TONOS.map((_, i) =>
    i === 0
      ? trazo(1, celdas(0, cols, filas, () => true))
      : trazo(i + 1, celdas(0, cols, filas, (x, y) => llega(reposo(x, y), i + 1, x, y))),
  )
  let css = ''

  // Cada ola espera fuera, a la derecha, y cruza entera. Sus celdas se reparten por
  // tonos entre las del reposo: donde coinciden gana la más clara.
  const ola = (clase: string, luz: number, radio: number, dura: number, espera: number) => {
    const medio = Math.ceil(radio * escala * 1.9)
    const centro = cols + medio
    const viaje = par(centro + medio)
    const vuelve = clase === 'c'
    const anima = (nombre: string, modo: string) =>
      `${nombre} ${s(dura)} ${s(espera)} ${modo} ${vuelve ? 'infinite' : 'both'}`
    const cruza = anima(clase, `steps(${viaje / PASO})`)
    for (let tono = 2; tono < luz + 0.7; tono++) {
      const d = celdas(cols, centro + medio, filas, (x, y) => {
        const lejos = (x - centro + Math.sin(y * 0.9)) / escala / radio
        return llega(1 + (luz - 1) * Math.exp(-lejos * lejos), tono, x, y)
      })
      const brillo = BRILLO[tono]
      capas[tono - 1] += trazo(tono, d, brillo ? `a${tono}` : clase)
      if (brillo) {
        css +=
          `.a${tono}{animation:${cruza},${anima(`a${tono}`, 'step-end')}}` +
          `@keyframes a${tono}{0%,${brillo[1]}%,to{opacity:0}${brillo[0]}%{opacity:1}}`
      }
    }
    // La del bucle cruza en menos de la mitad de su vuelta; el resto, calma.
    css +=
      `.${clase}{animation:${cruza}}` +
      `@keyframes ${clase}{${vuelve ? '45%,' : ''}to{transform:translateX(-${viaje}px)}}`
  }
  if (seMueve && fase === 'si') {
    ola('a', 7.2, 6.4, 0.8 * ritmo, -0.07 * ritmo)
    ola('b', 4.8, 6.4, 1.05 * ritmo, 0.13 * ritmo)
    ola('c', 3.45, 8, 7.5, 3)
  }

  // Destellos sueltos, por turnos.
  const turnos = seMueve ? (fase === 'si' ? 12 : 0) : 1
  const cuantos = Math.max(2, Math.round((cols * filas) / 350))
  for (let i = 0; i < turnos; i++) {
    const sitios = new Set<number>()
    for (let j = 0; j < cuantos; j++) {
      sitios.add(Math.floor(azar(i + 1, j + 99) * cols * filas))
    }
    const d = celdas(0, cols, filas, (x, y) => sitios.has(y * cols + x))
    capas.push(
      trazo(5, d, seMueve ? 'd' : '').replace(
        ' d=', seMueve ? ` style="animation-delay:-${s(i * 0.6 + azar(i, 7) * 0.4)}" d=` : ' d=',
      ),
    )
  }
  if (turnos > 1) {
    css += '.d{opacity:0;animation:d 7.2s step-end infinite}@keyframes d{0%{opacity:1}10%,to{opacity:0}}'
  }

  // El frente deshecho: a su derecha se ve y a su izquierda no. Entra hacia la
  // izquierda y, al apagarse, se va por donde vino.
  let frente = ''
  if (seMueve) {
    const borde = Math.ceil(14 * escala)
    const viaje = par(cols + borde)
    const d = celdas(
      -borde, 0, filas, (x, y) => llega((x + borde) / borde, 1, x, y),
      n => `h${n - 0.05}v.95h${0.05 - n}z`, false,
    )
    frente = `<clipPath id="f"><path class="f" d="M0 0${d}"/><path class="f" d="M0 0h${cols}v${filas}h-${cols}z"/></clipPath>`
    const dura = fase === 'si' ? 0.45 * ritmo : SALE_MS / 1000
    const modo = fase === 'si' ? 'both' : 'reverse forwards'
    css +=
      `.f{animation:f ${s(dura)} steps(${viaje / PASO}) ${modo}}@keyframes f{0%{transform:translateX(${viaje}px)}}` +
      // Al terminar de entrar ya no hace falta recortar.
      (fase === 'si'
        ? `.v{animation:v ${s(dura)} step-end both}@keyframes v{0%{clip-path:url(#f)}to{clip-path:none}}`
        : '.v{clip-path:url(#f)}')
  }

  return (
    `${marco} shape-rendering="crispEdges">${css && `<style>${css}</style>`}` +
    `<g transform="scale(${CELDA})">${frente}` +
    `<g class="v" fill="none" stroke-width="${LLENO}" stroke-dasharray="${LLENO} ${+(1 - LLENO).toFixed(2)}">` +
    `${capas.join('')}</g></g></svg>`
  )
}
