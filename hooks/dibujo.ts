// Convierte los sprites en dibujos animados. No añade arte: separa cada sprite
// en piezas (cabeza, torso, piernas, cola, corazones...) y mueve sus píxeles.
import { PERFIL } from './perfil'
import type { Capa, Zapato } from './perfil'
import { PALETA, POSES } from './sprites'
import type { Pose } from '../types'

/** Caja en píxeles del sprite, bordes incluidos: x0, y0, x1, y1. */
type Caja = readonly [number, number, number, number]
type Pieza = {
  caja: Caja
  clase: string
  retraso?: number
}
type Ojo = { borra: Caja; linea: readonly (readonly [number, number, number])[] }

type Plan = {
  /** Primera fila que ya no es cabeza, y primera que ya no respira. */
  cuello: number
  cintura: number
  /** Piezas pegadas al cuerpo que se mueven con él (cola, tablet). */
  pegadas: readonly Pieza[]
  /** Piezas sueltas alrededor (corazones, destellos, Z, burbuja). */
  sueltas: readonly Pieza[]
  ojos: readonly Ojo[]
  /** Clase de todo el cuerpo: un salto o un vaivén. */
  cuerpo: string
  /** Píxeles añadidos encima: las teclas que saltan. */
  extra?: string
}


const PLANES: Readonly<Record<Pose, Plan>> = {
  idle: {
    cuello: 44, cintura: 92, cuerpo: '', sueltas: [],
    pegadas: [
      { caja: [59, 88, 64, 104], clase: 'cv1' },
      { caja: [64, 88, 69, 104], clase: 'cv2' },
    ],
    ojos: [
      { borra: [22, 25, 29, 33], linea: [[22, 30, 1], [23, 31, 5], [28, 30, 2]] },
      { borra: [38, 25, 45, 33], linea: [[38, 30, 2], [40, 31, 5], [45, 30, 1]] },
    ],
  },
  // El dibujo de la caminata sale de `caminata`; esto lo usa la terminal.
  camina: {
    cuello: 0, cintura: 0, cuerpo: '', sueltas: [], pegadas: [],
    ojos: [{ borra: [42, 26, 51, 32], linea: [[42, 30, 1], [43, 31, 6], [49, 30, 2]] }],
  },
  teclea: {
    cuello: 47, cintura: 92, cuerpo: '', sueltas: [],
    pegadas: [
      { caja: [0, 63, 16, 73], clase: 'ch1' },
      { caja: [0, 54, 16, 63], clase: 'ch2' },
    ],
    ojos: [
      { borra: [27, 28, 34, 36], linea: [[27, 33, 1], [28, 34, 5], [33, 33, 2]] },
      { borra: [43, 28, 50, 36], linea: [[43, 33, 2], [45, 34, 5], [50, 33, 1]] },
    ],
    extra:
      '<g class="br viva"><path fill="#EF8C64" d="M66 55h2v2h-2M70 50h3v2h-3M67 46h2v2h-2"/></g>' +
      '<g class="br viva" style="animation-delay:-.3s"><path fill="#EF8C64" d="M69 59h2v2h-2M72 55h2v2h-2M12 47h2v2h-2M9 51h3v2h-3"/></g>',
  },
  helper: {
    cuello: 44, cintura: 92, cuerpo: '', sueltas: [],
    pegadas: [
      { caja: [0, 40, 25, 76], clase: 'tb' },
      { caja: [69, 88, 74, 104], clase: 'cv1' },
      { caja: [74, 88, 79, 104], clase: 'cv2' },
    ],
    ojos: [
      { borra: [31, 25, 36, 33], linea: [[31, 30, 1], [32, 31, 4], [36, 30, 1]] },
      { borra: [45, 25, 52, 33], linea: [[45, 30, 2], [47, 31, 4], [51, 30, 2]] },
    ],
  },
  think: {
    cuello: 44, cintura: 92, cuerpo: '',
    pegadas: [
      { caja: [0, 62, 15, 72], clase: 'ch1' },
      { caja: [0, 54, 15, 62], clase: 'ch2' },
    ],
    sueltas: [
      { caja: [61, 3, 80, 18], clase: 'fl' },
      { caja: [62, 20, 66, 24], clase: 'fl', retraso: 0.3 },
      { caja: [58, 25, 61, 28], clase: 'fl', retraso: 0.6 },
    ],
    ojos: [
      { borra: [26, 27, 32, 34], linea: [[26, 32, 1], [27, 33, 4], [31, 32, 2]] },
      { borra: [42, 25, 48, 33], linea: [[42, 30, 1], [43, 31, 4], [47, 30, 2]] },
    ],
  },
  sleep: {
    cuello: 0, cintura: 60, cuerpo: '', ojos: [],
    pegadas: [
      { caja: [79, 82, 87, 90], clase: 'ch1 lenta' },
      { caja: [71, 90, 87, 104], clase: 'ch2 lenta' },
    ],
    sueltas: [
      { caja: [64, 11, 69, 17], clase: 'zz' },
      { caja: [70, 0, 78, 8], clase: 'zz', retraso: 0.8 },
    ],
  },
  heart: {
    cuello: 44, cintura: 92, cuerpo: 'salto', ojos: [],
    pegadas: [
      { caja: [0, 63, 16, 73], clase: 'ch1 viva' },
      { caja: [0, 54, 16, 63], clase: 'ch2 viva' },
    ],
    sueltas: [
      { caja: [63, 16, 77, 28], clase: 'fl' },
      { caja: [0, 23, 8, 30], clase: 'fl', retraso: 0.4 },
      { caja: [70, 34, 77, 40], clase: 'fl', retraso: 0.8 },
      { caja: [1, 41, 7, 47], clase: 'fl', retraso: 1.2 },
      { caja: [62, 43, 68, 48], clase: 'fl', retraso: 0.6 },
    ],
  },
  hug: {
    cuello: 44, cintura: 90, cuerpo: 'salto', ojos: [],
    pegadas: [
      { caja: [3, 69, 17, 76], clase: 'ch1 viva' },
      { caja: [3, 60, 17, 69], clase: 'ch2 viva' },
    ],
    sueltas: [
      { caja: [72, 13, 82, 22], clase: 'fl' },
      { caja: [11, 21, 15, 26], clase: 'br' },
      { caja: [72, 29, 76, 34], clase: 'br', retraso: 0.6 },
      { caja: [18, 62, 22, 67], clase: 'br viva' },
      { caja: [5, 73, 8, 79], clase: 'br viva', retraso: 0.3 },
    ],
  },
  shy: {
    cuello: 0, cintura: 90, cuerpo: 'vaiven',
    pegadas: [
      { caja: [62, 62, 75, 70], clase: 'ch1' },
      { caja: [61, 52, 75, 62], clase: 'ch2' },
    ],
    sueltas: [
      { caja: [0, 24, 10, 34], clase: 'fl' },
      { caja: [66, 15, 74, 23], clase: 'fl', retraso: 0.6 },
      { caja: [6, 10, 12, 18], clase: 'br' },
      { caja: [69, 30, 75, 38], clase: 'br', retraso: 0.5 },
      { caja: [8, 39, 12, 44], clase: 'br', retraso: 1 },
    ],
    ojos: [
      { borra: [25, 25, 31, 33], linea: [[25, 30, 1], [26, 31, 5], [31, 30, 1]] },
      { borra: [40, 25, 47, 33], linea: [[40, 30, 2], [42, 31, 5], [47, 30, 1]] },
    ],
  },
}

/** Lienzo común a todas las poses, para que el texto de al lado no se mueva. */
export const ANCHO = 96
// Múltiplos de 5, como el ancho: así el dibujo mide px enteros en CSS y en una
// pantalla al 125 %. Con medio píxel de más, el navegador reescala y deforma.
export const ALTO = { completa: 135, asomada: 80 } as const
export type Encuadre = keyof typeof ALTO

/**
 * Píxeles CSS por píxel del sprite. Con la pantalla al 125 % dan 1 y 2 píxeles
 * físicos exactos, así que ninguno sale más ancho que otro.
 */
export const ESCALA = { completa: 0.8, asomada: 1.6 } as const

const PIEL = '#FDDDC1'
const PESTANA = '#462732'

const dentro = ([x0, y0, x1, y1]: Caja, x: number, y: number) =>
  x >= x0 && x <= x1 && y >= y0 && y <= y1

const suelta = (datos: string) =>
  datos.replace(/(\D)(\d+)/g, (_, letra: string, n: string) => letra.repeat(Number(n)))

export const pixeles = (pose: Pose) => {
  const [columnas, filas, datos] = POSES[pose]
  return { columnas, filas, letras: suelta(datos) }
}

type Rejilla = { columnas: number; filas: number; letras: string }

/**
 * Los píxeles que `toma` acepta, un trazo por color. Los colores más repetidos se
 * pintan primero y pasan por debajo de los demás: así salen muchos menos tramos,
 * y la app no acepta un SVG de más de 131072 caracteres.
 */
const pinta = (
  { columnas, filas, letras }: Rejilla,
  toma: (x: number, y: number) => boolean = () => true,
  x0 = 0,
  y0 = 0,
) => {
  const pixel: string[] = []
  const cuantos = new Map<string, number>()
  for (let y = 0; y < filas; y++) {
    for (let x = 0; x < columnas; x++) {
      const c = toma(x, y) ? (letras[y * columnas + x] ?? '.') : '.'
      pixel.push(c)
      if (c !== '.') {
        cuantos.set(c, (cuantos.get(c) ?? 0) + 1)
      }
    }
  }
  const orden = [...cuantos].sort((a, b) => b[1] - a[1]).map(([c]) => c)
  const puesto = new Map(orden.map((c, i) => [c, i]))
  return orden
    .map((color, turno) => {
      // Coordenadas relativas al final del tramo anterior: ocupan la mitad.
      let d = ''
      let ax = -x0
      let ay = -y0 - 0.5
      for (let y = 0; y < filas; y++) {
        for (let x = 0; x < columnas; ) {
          if (pixel[y * columnas + x] !== color) {
            x++
            continue
          }
          let fin = x + 1
          for (let i = fin; i < columnas; i++) {
            const c = pixel[y * columnas + i] ?? '.'
            if ((puesto.get(c) ?? -1) < turno) {
              break
            }
            if (c === color) {
              fin = i + 1
            }
          }
          const dy = y - ay
          d += `m${x - ax}${dy < 0 ? '' : ' '}${dy}h${fin - x}`
          ax = fin
          ay = y
          x = fin
        }
      }
      return `<path class="${color}" d="${d}"/>`
    })
    .join('')
}

/** Un color por letra de la paleta: como clase ocupa menos que en cada trazo. */
const TINTAS = `<style>${Object.entries(PALETA)
  .map(([letra, color]) => `.${letra}{stroke:${color}}`)
  .join('')}</style>`

const trazos = (pose: Pose, toma: (x: number, y: number) => boolean) =>
  pinta(pixeles(pose), toma)

// Todo se mueve por píxeles enteros y a saltos (step-end): así sigue siendo pixel art.
const ESTILO = `<style>
.resp{animation:resp 2.6s step-end infinite}
.cab{animation:resp 2.6s step-end .25s infinite}
.sleep .resp{animation-duration:4.4s}
.cv1{animation:v1 2.4s step-end infinite}.cv2{animation:v2 2.4s step-end infinite}
.ch1{animation:h1 2.4s step-end infinite}.ch2{animation:h2 2.4s step-end infinite}
.lenta{animation-duration:5s}.viva{animation-duration:.9s}
.tb{animation:tb 1.6s step-end infinite}
.fl{animation:fl 2s step-end infinite}
.br{animation:br 1.6s step-end infinite}.br.viva{animation-duration:.6s}
.zz{animation:zz 3.2s step-end infinite}
.ojos{opacity:0;animation:ojos 4.6s step-end infinite}
.salto{animation:salto .9s step-end 2}
.vaiven{animation:vaiven 1.2s step-end infinite}
.teclea .cab{animation-duration:.8s}
@keyframes resp{0%{transform:none}50%{transform:translateY(1px)}}
@keyframes v1{0%{transform:none}25%{transform:translateY(-1px)}50%{transform:none}75%{transform:translateY(1px)}}
@keyframes v2{0%{transform:none}12%{transform:translateY(-1px)}25%{transform:translateY(-2px)}42%{transform:translateY(-1px)}50%{transform:none}62%{transform:translateY(1px)}75%{transform:translateY(2px)}92%{transform:translateY(1px)}}
@keyframes h1{0%{transform:none}25%{transform:translateX(-1px)}50%{transform:none}75%{transform:translateX(1px)}}
@keyframes h2{0%{transform:none}12%{transform:translateX(-1px)}25%{transform:translateX(-2px)}42%{transform:translateX(-1px)}50%{transform:none}62%{transform:translateX(1px)}75%{transform:translateX(2px)}92%{transform:translateX(1px)}}
@keyframes tb{0%{transform:none}50%{transform:translateY(-1px)}}
@keyframes fl{0%{transform:none}25%{transform:translateY(-1px)}50%{transform:translateY(-2px)}75%{transform:translateY(-1px)}}
@keyframes br{0%{opacity:1}50%{opacity:.25}75%{opacity:.6}}
@keyframes zz{0%{opacity:0;transform:translateY(3px)}15%{opacity:.6;transform:translateY(2px)}30%{opacity:1;transform:translateY(1px)}50%{opacity:1;transform:none}70%{opacity:.7;transform:translateY(-1px)}85%{opacity:.3;transform:translateY(-2px)}}
@keyframes ojos{0%{opacity:0}94%{opacity:1}97.5%{opacity:0}}
@keyframes salto{0%{transform:none}15%{transform:translateY(-2px)}30%{transform:translateY(-4px)}50%{transform:translateY(-2px)}65%{transform:none}}
@keyframes vaiven{0%{transform:none}25%{transform:translateX(-1px)}50%{transform:none}75%{transform:translateX(1px)}}
</style>`

const parpados = (ojos: readonly Ojo[]) =>
  ojos
    .map(({ borra: [x0, y0, x1, y1], linea }) => {
      const pestana = linea.map(([x, y, n]) => `M${x} ${y}h${n}v1H${x}`).join('')
      return `<path fill="${PIEL}" d="M${x0 - 0.2} ${y0}H${x1 + 1.2}V${y1 + 1}H${x0 - 0.2}"/><path fill="${PESTANA}" d="${pestana}"/>`
    })
    .join('')

/**
 * Cada cuadro avanza justo lo que retrocede el pie apoyado: así pisa y no patina.
 * Un paso (medio ciclo) son TRANCO píxeles, y ahí los pies vuelven a cruzarse.
 */
export const AVANCE = 2
export const CUADRO_MS = 36
const CUADROS = PERFIL.botes.length
export const TRANCO = (CUADROS / 2) * AVANCE

/** La caminata de perfil: cada capa se dibuja una vez y se enseña en sus cuadros. */
const caminata = (): string => {
  const ciclo = CUADROS * CUADRO_MS
  const capa = ([x, y, columnas, filas, datos]: Capa, toma?: (x: number, y: number) => boolean) =>
    pinta({ columnas, filas, letras: suelta(datos) }, toma && ((a, b) => toma(a + x, b + y)), x, y)

  // Lo de `mueve` se quita con `/gatita quieta`; queda el cuadro 0.
  let css = '.cu{opacity:0}.cu.en{opacity:1}'
  let mueve = ''
  /** Un @keyframes con el valor de cada cuadro, anotando solo los cambios. */
  const anima = (clase: string, valor: (i: number) => string, cuadros = CUADROS) => {
    let pasos = ''
    for (let i = 0; i < cuadros; i++) {
      if (i === 0 || valor(i) !== valor(i - 1)) {
        pasos += `${+((i * 100) / cuadros).toFixed(4)}%{${valor(i)}}`
      }
    }
    mueve += `.${clase}{animation:${clase} ${cuadros * CUADRO_MS}ms step-end infinite}@keyframes ${clase}{${pasos}}`
  }
  const turnos = (capas: readonly Capa[], letra: string, cual: readonly number[]) =>
    capas
      .map((c, k) => {
        const clase = `${letra}${k}`
        anima(clase, i => `opacity:${cual[i] === k ? 1 : 0}`, cual.length)
        return `<g class="cu ${clase}${cual[0] === k ? ' en' : ''}">${capa(c)}</g>`
      })
      .join('')

  // Las piernas estrenan dibujo en cada cuadro: comparten animación, con retraso.
  mueve += `.pi{animation:pi ${ciclo}ms step-end infinite}@keyframes pi{0%{opacity:1}${+(100 / CUADROS).toFixed(4)}%{opacity:0}}`
  PERFIL.cerca.forEach((_, i) => {
    mueve += `.r${i}{animation-delay:${i === 0 ? 0 : i * CUADRO_MS - ciclo}ms}`
  })
  const pierna = (capas: readonly Capa[]) =>
    capas.map((c, i) => `<g class="cu pi r${i}${i === 0 ? ' en' : ''}">${capa(c)}</g>`).join('')
  const zapato = ({ formas, cual, x, y }: Zapato, letra: string) => {
    const sitio = (i: number) => `transform:translate(${x[i]}px,${y[i]}px)`
    css += `.${letra}{${sitio(0)}}`
    anima(letra, sitio)
    return `<g class="${letra}">${turnos(formas, `${letra}f`, cual)}</g>`
  }

  const bote = (i: number) => `transform:translateY(${PERFIL.botes[i]}px)`
  anima('bo', bote)
  // La cabeza llega un cuadro más tarde que el cuerpo.
  anima('bc', i => bote((i + CUADROS - 1) % CUADROS))
  // Las puntas del pelo y el vuelo del abrigo se quedan un poco atrás en cada paso.
  mueve += `.la{animation:la ${ciclo / 2}ms step-end infinite}@keyframes la{0%{transform:none}30%{transform:translateX(-1px)}80%{transform:none}}`

  const cuerpo =
    `<g class="bo">${turnos(PERFIL.lejanos, 'l', PERFIL.balanceo)}` +
    `${turnos(PERFIL.colas, 'c', PERFIL.coleo)}${capa(PERFIL.panel)}</g>` +
    pierna(PERFIL.lejos) +
    zapato(PERFIL.zapatoLejos, 'zl') +
    pierna(PERFIL.cerca) +
    zapato(PERFIL.zapatoCerca, 'zc') +
    `<g class="bo">${capa(PERFIL.torso)}` +
    `<g class="la">${capa(PERFIL.torso, (x, y) => x <= 34 && y >= 87)}</g></g>` +
    `<g class="bc">${capa(PERFIL.cabeza)}` +
    `<g class="la">${capa(PERFIL.cabeza, (x, y) => x <= 24 && y >= 28)}</g>` +
    `<g class="ojos">${parpados(PLANES.camina.ojos)}</g></g>` +
    `<g class="bo">${turnos(PERFIL.cercanos, 'b', PERFIL.balanceo)}</g>`
  return `<style>${css}/*mueve*/${mueve}/*fin*/</style>${cuerpo}`
}

/** El cuerpo de una pose en píxeles del sprite, con el origen en su esquina. */
const figura = (pose: Pose): string => {
  const plan = PLANES[pose]
  const aparte = [...plan.pegadas, ...plan.sueltas]
  const esCuerpo = (x: number, y: number) => !aparte.some(p => dentro(p.caja, x, y))
  const grupo = (clase: string, contenido: string, retraso = 0) =>
    contenido === ''
      ? ''
      : `<g class="${clase}"${retraso ? ` style="animation-delay:-${retraso}s"` : ''}>${contenido}</g>`
  const pieza = (p: Pieza) =>
    grupo(p.clase, trazos(pose, (x, y) => dentro(p.caja, x, y)), p.retraso)

  const ojos = parpados(plan.ojos)

  // La cola baja va con las piernas y no con el torso, que respira.
  const esBaja = (p: Pieza) =>
    p.caja[1] >= plan.cintura || p.clase.startsWith('cv') || pose === 'sleep'
  const bajas = plan.pegadas.filter(esBaja)
  const conTorso = plan.pegadas.filter(p => !esBaja(p))

  // Cada capa repite una fila de la vecina: sin eso, al redondear a píxeles de
  // pantalla asoma una rendija entre las dos.
  const cuerpo =
    bajas.map(pieza).join('') +
    `<g>${trazos(pose, (x, y) => esCuerpo(x, y) && y >= plan.cintura - 1)}</g>` +
    grupo(
      'resp',
      conTorso.map(pieza).join('') +
        trazos(pose, (x, y) => esCuerpo(x, y) && y >= plan.cuello - 1 && y < plan.cintura) +
        grupo(
          'cab',
          (plan.cuello > 0 ? trazos(pose, (x, y) => esCuerpo(x, y) && y < plan.cuello) : '') +
            grupo('ojos', ojos),
        ),
    )

  return grupo(plan.cuerpo || 'quieta', cuerpo) + plan.sueltas.map(pieza).join('') + (plan.extra ?? '')
}

const figuras = new Map<Pose, string>()
const figuraDe = (pose: Pose): string => {
  const ya = figuras.get(pose) ?? (pose === 'camina' ? caminata() : figura(pose))
  figuras.set(pose, ya)
  return ya
}

export type Escena = {
  pose: Pose
  encuadre: Encuadre
  /** Ancho del escenario y posición de la gatita, en píxeles del sprite. */
  ancho: number
  x: number
  /** Hacia dónde camina y cuánto tarda; sin él, se queda en `x`. */
  paseo?: { hasta: number; ms: number }
  /** Va hacia la derecha. El perfil ya mira ahí; el de pie se voltea, por la cola. */
  volteada?: boolean
  /** Lo que dice, en un globo junto a la cabeza. */
  texto?: string
  seMueve?: boolean
}

const escapa = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const FUENTE = "font-family=\"system-ui,'Segoe UI',sans-serif\""

/** El globo, en píxeles CSS, al lado de la cabeza que tenga sitio. */
const globo = (e: Escena, escala: number): string => {
  const texto = e.texto ?? ''
  if (texto === '') {
    return ''
  }
  const w = Math.ceil(texto.length * 7.1) + 22
  const h = 26
  const [columnas] = POSES[e.pose]
  const margen = Math.floor((ANCHO - columnas) / 2)
  const derecha = (e.x + ANCHO - margen) * escala + 8
  const cabe = derecha + w <= e.ancho * escala
  const x = Math.round(cabe ? derecha : Math.max(0, (e.x + margen) * escala - 8 - w))
  const y = 8
  const pico = cabe
    ? `M${x} ${y + 9}h-4v4h4z`
    : `M${x + w} ${y + 9}h4v4h-4z`
  const letras = `<text x="${x + 11}" y="${y + 17.5}" ${FUENTE} font-size="12.5" font-weight="600" fill="#3D2B1F">${escapa(texto)}</text>`
  // Esquinas recortadas, como las de la burbuja de «pensando».
  const caja = `M${x + 3} ${y}H${x + w - 3}V${y + 3}H${x + w}V${y + h - 3}H${x + w - 3}V${y + h}H${x + 3}V${y + h - 3}H${x}V${y + 3}H${x + 3}z`
  return `<path fill="#FCEBD7" stroke="#EF916B" stroke-width="1.6" d="${caja}"/><path fill="#EF916B" d="${pico}"/>${letras}`
}

/** El escenario entero: todo el ancho de la banda, con la gatita en su sitio. */
export const svg = (e: Escena): string => {
  const { pose, encuadre, x, paseo } = e
  // No consulta prefers-reduced-motion: la animación es lo que se pidió, y quien
  // no la quiera tiene `/gatita quieta`, que dibuja sin ESTILO.
  const seMueve = e.seMueve !== false
  const escala = ESCALA[encuadre]
  const [columnas, filas] = POSES[pose]
  const alto = ALTO[encuadre]
  const margen = Math.floor((ANCHO - columnas) / 2)
  const y = encuadre === 'completa' ? alto - filas - 1 : 5
  const voltea =
    (pose === 'idle' && e.volteada) || (pose === 'camina' && !e.volteada)
      ? ` transform="translate(${columnas} 0) scale(-1 1)"`
      : ''
  const tramo = paseo ? Math.abs(paseo.hasta - x) : 0
  const viaje =
    paseo && seMueve && tramo > 0
      ? `<style>.viaje{animation:viaje ${paseo.ms}ms steps(${Math.max(1, Math.round(tramo / AVANCE))}) forwards}@keyframes viaje{to{transform:translateX(${paseo.hasta - x}px)}}</style>`
      : ''

  // Sin viewBox: si la app da menos ancho, recorta por la derecha y no encoge.
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(e.ancho * escala)}" height="${Math.round(alto * escala)}" shape-rendering="crispEdges">` +
    TINTAS +
    (seMueve ? ESTILO : '<style>.ojos{opacity:0}</style>') +
    viaje +
    `<g transform="scale(${escala})"><g class="viaje"><g transform="translate(${x + margen} ${y})" class="${pose}"><g${voltea}>${seMueve ? figuraDe(pose) : figuraDe(pose).replace(/\/\*mueve\*\/.*\/\*fin\*\//s, '')}</g></g></g></g>` +
    (paseo ? '' : globo(e, escala)) +
    `</svg>`
  )
}

/**
 * La versión de la terminal: medios bloques (dos píxeles por celda) del sprite
 * reducido a un tercio. `paso` alterna el parpadeo y las piezas sueltas.
 */
export const CELDAS = { columnas: 32, filas: 13 } as const
const VACIO = 0x01000000

export const celdas = (pose: Pose, paso: number, total: number = CELDAS.columnas, columna = 0): string => {
  const { columnas, filas, letras } = pixeles(pose)
  const plan = PLANES[pose]
  const parpadea = paso % 8 === 7
  const sube = paso % 2 === 0 ? 0 : 1
  const x0 = Math.floor((ANCHO - columnas) / 2)

  const color = (cx: number, cy: number): number => {
    const x = cx - x0
    let y = cy - 3
    const suelta = plan.sueltas.find(p => dentro(p.caja, x, y + sube * 3))
    if (suelta) {
      y += sube * 3
    } else if (plan.sueltas.some(p => dentro(p.caja, x, y))) {
      return VACIO
    }
    if (parpadea) {
      for (const { borra, linea } of plan.ojos) {
        if (dentro(borra, x, y)) {
          const cierra = linea.some(([lx, ly, n]) => Math.abs(y - ly) <= 1 && x >= lx && x < lx + n)
          return parseInt((cierra ? PESTANA : PIEL).slice(1), 16)
        }
      }
    }
    if (x < 0 || x >= columnas || y < 0 || y >= filas) {
      return VACIO
    }
    const hex = PALETA[letras[y * columnas + x] ?? '.']
    return hex === undefined ? VACIO : parseInt(hex.slice(1), 16)
  }

  // Un punto es la media de sus 3x3 píxeles, o vacío si casi todos lo son.
  const punto = (px: number, py: number): number => {
    let n = 0, r = 0, g = 0, b = 0
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 3; dx++) {
        const c = color(px * 3 + dx, py * 3 + dy)
        if (c !== VACIO) {
          n++
          r += c >> 16
          g += (c >> 8) & 255
          b += c & 255
        }
      }
    }
    return n < 4
      ? VACIO
      : (Math.round(r / n) << 16) | (Math.round(g / n) << 8) | Math.round(b / n)
  }

  const palabras = new Uint32Array(total * CELDAS.filas * 3)
  for (let i = 0; i < palabras.length; i += 3) {
    palabras.set([0x20, VACIO, VACIO], i)
  }
  for (let fila = 0; fila < CELDAS.filas; fila++) {
    for (let col = 0; col < CELDAS.columnas && columna + col < total; col++) {
      const alto = punto(col, fila * 2)
      const bajo = punto(col, fila * 2 + 1)
      const celda =
        alto === VACIO && bajo === VACIO ? [0x20, VACIO, VACIO]
        : alto === VACIO ? [0x2584, bajo, VACIO]
        : [0x2580, alto, bajo]
      palabras.set(celda, (fila * total + columna + col) * 3)
    }
  }
  // El entorno de los mods lo trae; el `lib` es2023 de los tipos aún no.
  const bytes = new Uint8Array(palabras.buffer) as Uint8Array & { toBase64(): string }
  return bytes.toBase64()
}
