// Convierte los sprites en dibujos animados. No añade arte: separa cada sprite
// en piezas (cabeza, torso, piernas, cola, corazones...) y mueve sus píxeles.
import { PERFIL } from './perfil'
import type { Capa, Zapato } from './perfil'
import { PALETA, POSES } from './sprites'
import { traza } from './trazo'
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
    ojos: [{ borra: [43, 26, 52, 32], linea: [[43, 30, 1], [44, 31, 6], [50, 30, 2]] }],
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
  // Va marcando la lista de la tabla; al acabarla, pasa a otra hoja.
  administra: {
    cuello: 44, cintura: 92, cuerpo: '', sueltas: [],
    pegadas: [
      { caja: [0, 38, 25, 76], clase: 'tb' },
      { caja: [69, 88, 74, 104], clase: 'cv1' },
      { caja: [74, 88, 79, 104], clase: 'cv2' },
    ],
    ojos: [
      { borra: [31, 25, 36, 33], linea: [[31, 30, 1], [32, 31, 4], [36, 30, 1]] },
      { borra: [45, 25, 52, 33], linea: [[45, 30, 2], [47, 31, 4], [51, 30, 2]] },
    ],
    extra:
      `<style>/*mueve*/${[18, 36, 54, 72]
        .map((t, i) => `.vb${i}{animation:vb${i} 10s step-end infinite}@keyframes vb${i}{0%{opacity:0}${t}%{opacity:1}96%{opacity:0}}`)
        .join('')}/*fin*/</style>` +
      '<g class="tb" fill="#EF8A61">' +
      '<path class="vb0" d="M13 49h2v1h-2M9 50h2v1h-2M12 50h2v1h-2M10 51h3v1h-3M11 52h1v1h-1"/>' +
      '<path class="vb1" d="M13 55h2v1h-2M9 56h2v1h-2M12 56h2v1h-2M10 57h3v1h-3M11 58h1v1h-1"/>' +
      '<path class="vb2" d="M13 61h2v1h-2M9 62h2v1h-2M12 62h2v1h-2M10 63h3v1h-3M11 64h1v1h-1"/>' +
      '<path class="vb3" d="M13 67h2v1h-2M9 68h2v1h-2M12 68h2v1h-2M10 69h3v1h-3M11 70h1v1h-1"/>' +
      '</g>',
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
/** Lo que crece por abajo cuando está dividida, para los letreros. También de 5 en 5. */
export const PIE = { completa: 25, asomada: 0 } as const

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
export const AVANCE = 3
/**
 * Veinte cuadros por segundo, como lo demás que va deprisa. Son tres refrescos de una pantalla
 * de 60 Hz: con un número que no sea entero, unos cuadros duran más que otros.
 */
export const CUADRO_MS = 50
const CUADROS = PERFIL.botes.length
export const TRANCO = (CUADROS / 2) * AVANCE

// Nadie echa a andar ni para de golpe: planta los dos pies, y el primer tranco y el
// último van más despacio. Los picos caen entre dos refrescos, y no justo en uno,
// donde un redondeo podría mover el cuerpo sin haber cambiado las piernas; y el paseo
// entero dura milisegundos justos.
const LENTO_MS = 66.7
const ARRANCA_MS = 92.3
const PLANTA_MS = 107

/** Lo que tarda el paseo de `px` píxeles, que son trancos enteros, y cuándo cambia de ritmo. */
const ritmo = (px: number) => {
  const trancos = Math.max(1, Math.round(px / TRANCO))
  const lento = (CUADROS / 2) * LENTO_MS
  const suelto = Math.max(0, trancos - 2) * (CUADROS / 2) * CUADRO_MS
  const frena = trancos === 1 ? ARRANCA_MS : ARRANCA_MS + lento + suelto
  const llega = frena + lento
  // Ya no avanza: un cuadro con el pie aún en el aire, y lo planta.
  return {
    trancos, lento, frena, llega,
    coge: ARRANCA_MS + lento, planta: llega + LENTO_MS, total: llega + LENTO_MS + PLANTA_MS,
  }
}
export const dura = (px: number): number => (px === 0 ? 0 : Math.round(ritmo(px).total))

/** Cuánto lleva recorrido de esos `px` a los `ms` de echar a andar. */
export const recorrido = (px: number, ms: number): number => {
  const { trancos, coge, frena, lento } = ritmo(px)
  const cuadros = (desde: number, cada: number, tope: number) =>
    Math.min(tope, Math.max(0, Math.floor((ms - desde) / cada)))
  const medio = CUADROS / 2
  const dados =
    cuadros(ARRANCA_MS, LENTO_MS, medio) +
    (trancos > 1 ?
      cuadros(coge, CUADRO_MS, (trancos - 2) * medio) + cuadros(frena, LENTO_MS, medio)
    : 0)
  return Math.min(px, dados * AVANCE)
}

/**
 * El ritmo de un paseo en CSS. Cada capa lleva su animación tres veces: la última de
 * la lista tapa a las otras mientras dura, y así manda la lenta al salir, luego la
 * normal y al final otra vez la lenta, que se queda en su último cuadro.
 */
const pasea = (px: number): string => {
  const { trancos, lento, coge, frena, llega, planta, total } = ritmo(Math.abs(px))
  const r = (n: number) => +n.toFixed(5)
  const medio = (CUADROS / 2) * CUADRO_MS
  /** Para lo que tarda `m` trancos en repetirse: las piernas dos, la cola cuatro. */
  const tres = (m: number) => {
    const van = ((trancos - 1) % m) / m
    return (
      `animation-duration:${r(m * lento)}ms,${m * medio}ms,${r(m * lento)}ms;` +
      `animation-delay:${r(frena - van * m * lento)}ms,${r(coge - medio)}ms,${ARRANCA_MS}ms;` +
      `animation-iteration-count:${van + 1 / m},${(trancos - 1) / m},${1 / m}`
    )
  }
  const cien = (cuando: number) => `${r((cuando * 100) / total)}%`
  /** Con los pies juntos al principio y al final, que se queda así; en medio, andando. */
  const pies = (juntos: number) =>
    `0%{opacity:${juntos}}${cien(ARRANCA_MS)}{opacity:${1 - juntos}}${cien(planta)},to{opacity:${juntos}}`
  const va = (n: number) => `transform:translateX(${Math.sign(px) * n * TRANCO}px)`
  const tramo = (cuando: number, n: number, trancosSuyos: number) =>
    `${cien(cuando)}{${va(n)};animation-timing-function:steps(${trancosSuyos * (CUADROS / 2)})}`
  return (
    `<style>.viaje .an{${tres(2)}}.viaje .la{${tres(4)}}` +
    `.ju{animation:ju ${r(total)}ms step-end both}@keyframes ju{${pies(1)}}` +
    `.pies{animation:pies ${r(total)}ms step-end both}@keyframes pies{${pies(0)}}` +
    `.viaje{animation:viaje ${r(total)}ms linear both}@keyframes viaje{0%{${va(0)}}${tramo(ARRANCA_MS, 0, 1)}` +
    (trancos > 2 ? tramo(coge, 1, trancos - 2) : '') +
    (trancos > 1 ? tramo(frena, trancos - 1, 1) : '') +
    `${cien(llega)},to{${va(trancos)}}}</style>`
  )
}

/** La caminata de perfil: cada capa se dibuja una vez y se enseña en sus cuadros. */
const caminata = (): string => {
  const ciclo = CUADROS * CUADRO_MS
  const usadas = new Set<string>()
  const capa = (c: Capa) => {
    const d = traza(c)
    for (const [, letra] of d.matchAll(/class="F(.)"/g)) {
      usadas.add(letra!)
    }
    return d
  }

  // Lo de `mueve` se quita con `/gatita quieta`; queda el cuadro 0.
  let css = '.cu,.ju{opacity:0}.en{opacity:1}'
  let mueve =
    `.an{animation-duration:${ciclo}ms}.la{animation-duration:${2 * ciclo}ms}` +
    '.an,.la{animation-timing-function:step-end;animation-iteration-count:infinite;animation-fill-mode:forwards,none,none}'
  const animadas = new Set<string>()
  /**
   * Un @keyframes con el valor de cada cuadro, anotando solo los cambios. El primero va
   * siempre: si falta, se ve lo que ponga la animación de debajo, que va por otro cuadro.
   */
  const anima = (clase: string, valor: (i: number) => string, cuadros = CUADROS) => {
    if (animadas.has(clase)) {
      return
    }
    animadas.add(clase)
    const cuando = new Map<string, string[]>()
    for (let i = 0; i < cuadros; i++) {
      if (i === 0 || valor(i) !== valor(i - 1)) {
        const suyos = cuando.get(valor(i)) ?? []
        cuando.set(valor(i), [...suyos, `${+((i * 100) / cuadros).toFixed(4)}%`])
      }
    }
    const pasos = [...cuando].map(([v, c]) => `${c.join()}{${v}}`).join('')
    mueve += `.${clase}{animation-name:${clase},${clase},${clase}}@keyframes ${clase}{${pasos}}`
  }
  /** Un dibujo para varios cuadros: se enseña el que toca. Con la misma letra van a la vez. */
  const turnos = (capas: readonly Capa[], letra: string, cual: readonly number[]) =>
    capas
      .map((c, k) => {
        const clase = `${letra}${k}`
        anima(clase, i => `opacity:${cual[i] === k ? 1 : 0}`, cual.length)
        const ritmoSuyo = cual.length === CUADROS ? 'an' : 'la'
        return `<g class="cu ${ritmoSuyo} ${clase}${cual[0] === k ? ' en' : ''}">${capa(c)}</g>`
      })
      .join('')
  /** Lo que lleva dentro se corre en cada cuadro; `clase` es una letra que no use nadie más. */
  const corre = (clase: string, x: (i: number) => number, y: (i: number) => number, dentro: string) => {
    const sitio = (i: number) => {
      const [a, b] = [x(i), y(i)]
      return b === 0 ? `transform:translateX(${a}px)` : `transform:translate(${a}px,${b}px)`
    }
    if (!animadas.has(clase) && (x(0) !== 0 || y(0) !== 0)) {
      css += `.${clase}{${sitio(0)}}`
    }
    anima(clase, sitio)
    return `<g class="an ${clase}">${dentro}</g>`
  }
  const cuelga = ({ capa: c, x, y }: { capa: Capa; x: readonly number[]; y: readonly number[] }, clase: string) =>
    corre(clase, i => x[i]!, i => y[i]!, capa(c))
  const zapato = ({ formas, cual, x, y }: Zapato, letra: string) =>
    corre(letra, i => x[i]!, i => y[i]!, turnos(formas, `${letra}f`, cual))
  const pierna = (capas: readonly Capa[]) => turnos(capas, 'r', capas.map((_, i) => i))

  const bote = (i: number) => PERFIL.botes[(i + CUADROS) % CUADROS]!
  const nada = () => 0
  // El cuerpo entero sube y baja en tres grupos, que son uno solo cortado por las piernas.
  const cuerpo = (contenido: string) => corre('bo', nada, bote, contenido)
  const { codo, hombro } = PERFIL
  const dibujo =
    cuerpo(
      corre('hl', i => -hombro[i]!, nada, turnos(PERFIL.lejanos, 'l', PERFIL.cualLejano)) +
        turnos(PERFIL.colas, 'c', PERFIL.coleo) + cuelga(PERFIL.panel, 'pn'),
    ) +
    `<g class="ju">${capa(PERFIL.juntos)}</g><g class="pies">` +
    pierna(PERFIL.lejos) + zapato(PERFIL.zapatoLejos, 'zl') +
    pierna(PERFIL.cerca) + zapato(PERFIL.zapatoCerca, 'zc') + '</g>' +
    cuerpo(
      cuelga(PERFIL.bajo, 'ba') + capa(PERFIL.falda) +
        PERFIL.faldon.map((f, i) => cuelga(f, `fd${i}`)).join('') +
        capa(PERFIL.pecho) + cuelga(PERFIL.bolso, 'bs'),
    ) +
    // La cabeza llega un cuadro más tarde que el cuerpo.
    corre('bc', nada, i => bote(i - 1),
      capa(PERFIL.cara) + PERFIL.pelo.map((p, i) => cuelga(p, `pe${i}`)).join('') +
        `<g class="ojos">${parpados(PLANES.camina.ojos)}</g>`) +
    cuerpo(
      corre('ho', i => hombro[i]!, nada,
        turnos(PERFIL.altos, 'b', PERFIL.cualAlto) +
          corre('co', i => codo.x[i]!, i => codo.y[i]!, turnos(PERFIL.bajos, 'm', PERFIL.cualBajo)) +
          turnos(PERFIL.coderas, 'b', PERFIL.cualAlto)),
    )
  css += [...usadas].map(letra => `.F${letra}{fill:${PALETA[letra]}}`).join('')
  return `<style>${css}/*mueve*/${mueve}/*fin*/</style>${dibujo}`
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
  /** Hasta dónde camina, en trancos enteros; tarda lo que diga `dura`. Sin él, se queda en `x`. */
  paseo?: { hasta: number }
  /** Va hacia la derecha. El perfil ya mira ahí; el de pie se voltea, por la cola. */
  volteada?: boolean
  /** Lo que dice, en un globo junto a la cabeza. */
  texto?: string
  /** Lo mismo en corto, para cuando entero no cabe. */
  corto?: string
  seMueve?: boolean
}

const escapa = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const FUENTE = "font-family=\"system-ui,'Segoe UI',sans-serif\""

/** Una caja con las esquinas recortadas, como las de la burbuja de «pensando». */
const recorte = (x: number, y: number, w: number, h: number) =>
  `M${x + 3} ${y}H${x + w - 3}V${y + 3}H${x + w}V${y + h - 3}H${x + w - 3}V${y + h}H${x + 3}V${y + h - 3}H${x}V${y + 3}H${x + 3}z`

/** Lo que se sale un dibujo de su caja al mover la cola, dos píxeles, y uno por si acaso. */
const VUELO = 3

/** El globo en píxeles CSS: qué dice, su borde izquierdo, su ancho y de qué lado está. */
export type Globo = { texto: string; x: number; w: number; aLaDerecha: boolean }

/**
 * Dónde va el globo sin taparla ni cortarse: a la derecha o a la izquierda, y si no,
 * en corto. Sin sitio, o caminando, no hay: quien dibuja la banda pone el texto aparte.
 */
export const globo = (e: Escena): Globo | null => {
  const { pose, encuadre, texto = '', corto = '' } = e
  if (texto === '' || e.paseo) {
    return null
  }
  const escala = ESCALA[encuadre]
  const [columnas] = POSES[pose]
  const desde = e.x + Math.floor((ANCHO - columnas) / 2)
  // Lo que se mueva, el pico (4 px) y algo de aire.
  const hueco = Math.ceil(VUELO * escala) + 5
  const derecha = Math.round((desde + columnas) * escala) + hueco
  for (const t of [texto, corto]) {
    const w = Math.ceil(t.length * 7.1) + 22
    const izquierda = Math.round(desde * escala) - hueco - w
    // El píxel de más es del borde, que se dibuja a caballo.
    if (t !== '' && derecha + w + 1 <= Math.round(e.ancho * escala)) {
      return { texto: t, x: derecha, w, aLaDerecha: true }
    }
    if (t !== '' && izquierda >= 1) {
      return { texto: t, x: izquierda, w, aLaDerecha: false }
    }
  }
  return null
}

const pintaGlobo = ({ texto, x, w, aLaDerecha }: Globo): string => {
  const y = 8
  const pico = aLaDerecha
    ? `M${x} ${y + 9}h-4v4h4z`
    : `M${x + w} ${y + 9}h4v4h-4z`
  const letras = `<text x="${x + 11}" y="${y + 17.5}" ${FUENTE} font-size="12.5" font-weight="600" fill="#3D2B1F">${escapa(texto)}</text>`
  return `<path fill="#FCEBD7" stroke="#EF916B" stroke-width="1.6" d="${recorte(x, y, w, 26)}"/><path fill="#EF916B" d="${pico}"/>${letras}`
}

/** Dónde va cada pose en el lienzo y, si mira al revés, con qué giro. */
const colocada = (pose: Pose, encuadre: Encuadre, volteada = false) => {
  const [columnas, filas] = POSES[pose]
  const voltea =
    (pose === 'idle' && volteada) || (pose === 'camina' && !volteada)
      ? ` transform="translate(${columnas} 0) scale(-1 1)"`
      : ''
  return {
    margen: Math.floor((ANCHO - columnas) / 2),
    y: encuadre === 'completa' ? ALTO[encuadre] - filas - 1 : 5,
    voltea,
  }
}

const figuraEn = (
  pose: Pose, encuadre: Encuadre, x: number, seMueve: boolean, volteada = false,
): string => {
  const { margen, y, voltea } = colocada(pose, encuadre, volteada)
  const figura = seMueve
    ? figuraDe(pose)
    : figuraDe(pose).replace(/\/\*mueve\*\/.*\/\*fin\*\//s, '')
  return `<g transform="translate(${x + margen} ${y})" class="${pose}"><g${voltea}>${figura}</g></g>`
}

/**
 * Un dibujo del tamaño de la banda; `contenido` va en píxeles del sprite. Sin
 * viewBox: si la app da menos ancho, recorta por la derecha y no encoge.
 */
const lienzo = (
  { encuadre, ancho, pie = 0 }: { encuadre: Encuadre; ancho: number; pie?: number },
  estilo: string, contenido: string, encima = '',
) => {
  const escala = ESCALA[encuadre]
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(ancho * escala)}" height="${Math.round((ALTO[encuadre] + pie) * escala)}" shape-rendering="crispEdges">` +
    `${TINTAS}${estilo}<g transform="scale(${escala})">${contenido}</g>${encima}</svg>`
  )
}

// No consulta prefers-reduced-motion: la animación es lo que se pidió, y quien
// no la quiera tiene `/gatita quieta`, que dibuja sin ESTILO.
const estiloSi = (seMueve: boolean) => (seMueve ? ESTILO : '<style>.ojos{opacity:0}</style>')
/** Caminando, de ESTILO solo hace falta el parpadeo: el dibujo ya va justo de tamaño. */
const PARPADEO = `<style>${ESTILO.split('\n').filter(l => /^(\.|@keyframes )ojos\b/.test(l)).join('')}</style>`

/** El escenario: todo el ancho de la banda, con la gatita en su sitio. */
export const svg = (e: Escena): string => {
  const { pose, encuadre, x, paseo } = e
  const dice = globo(e)
  const seMueve = e.seMueve !== false
  const tramo = paseo ? Math.abs(paseo.hasta - x) : 0
  const viaje =
    paseo && seMueve && tramo > 0
      ? pasea(paseo.hasta - x)
      : ''
  return lienzo(
    e,
    (viaje === '' ? estiloSi(seMueve) : PARPADEO) + viaje,
    `<g class="viaje">${figuraEn(pose, encuadre, x, seMueve, e.volteada)}</g>`,
    dice ? pintaGlobo(dice) : '',
  )
}

/** Entre una gatita y la siguiente cuando está dividida, si no caben con letrero. */
export const SEPARACION = 64

// Los letreros se dibujan en píxeles del sprite de la vista completa, en las dos
// vistas: así miden lo mismo y caen en píxeles enteros.
const PUNTO = ESCALA.completa
/** Lo que ocupa una letra de 11 px, tirando a mucho: la fuente depende del sistema. */
const LETRA = 6.3 / PUNTO
/** Las letras finas ocupan bastante menos, y la eme, más. */
const anchoLetrero = (texto: string) => {
  const finas = texto.match(/[ijlrt¡!.,' ]/g)?.length ?? 0
  const anchas = texto.match(/[mw]/g)?.length ?? 0
  return Math.ceil((texto.length - finas * 0.4 + anchas * 0.4) * LETRA) + 10
}
const ALTO_LETRERO = 20
// Una parte se pierde en la orilla izquierda, donde el letrero se arrima para no cortarse.
const AIRE = 10
const LETRAS = 13
/** Los letreros más largos: el de la que manda y, al lado, el de una copia. */
const LARGOS = (anchoLetrero('Administrando') + anchoLetrero('Usando algo')) / 2

/** La separación que deja sitio a los letreros. Asomada, la gatita ya es más ancha que el suyo. */
export const separada = (encuadre: Encuadre) =>
  Math.max(SEPARACION, Math.round(((LARGOS + AIRE) * PUNTO) / ESCALA[encuadre]))

/** Más copias ya no se distinguen, y cada una es un dibujo entero que enviar. */
export const MAX_COPIAS = 8

/** Un hueco para una copia, y el hueco del que se desprende: -1, la gatita. */
export type Sitio = { x: number; vecina: number }

/** Los huecos a los lados de la gatita, de más cerca a más lejos. */
export const sitios = (x: number, tope: number, separacion = SEPARACION): Sitio[] => {
  const lugares: Sitio[] = []
  let [derecha, izquierda] = [-1, -1]
  for (let d = separacion; x + d <= tope || x - d >= 0; d += separacion) {
    if (x + d <= tope) {
      derecha = lugares.push({ x: x + d, vecina: derecha }) - 1
    }
    if (x - d >= 0) {
      izquierda = lugares.push({ x: x - d, vecina: izquierda }) - 1
    }
  }
  return lugares.slice(0, MAX_COPIAS)
}

const siluetas = new Map<Pose, string>()
/** La pose como una mancha de luz con contorno: lo que se ve al dividirse. */
const silueta = (pose: Pose): string => {
  const { columnas, filas, letras } = pixeles(pose)
  const { sueltas } = PLANES[pose]
  const llena = (x: number, y: number) =>
    x >= 0 && x < columnas && y >= 0 && y < filas &&
    letras[y * columnas + x] !== '.' && !sueltas.some(p => dentro(p.caja, x, y))
  const ya = siluetas.get(pose)
  if (ya !== undefined) {
    return ya
  }
  let mancha = ''
  for (let y = -1; y <= filas; y++) {
    for (let x = -1; x <= columnas; x++) {
      mancha +=
        llena(x, y) ? 'A'
        : llena(x - 1, y) || llena(x + 1, y) || llena(x, y - 1) || llena(x, y + 1) ? 'P'
        : '.'
    }
  }
  const trazo = pinta(
    { columnas: columnas + 2, filas: filas + 2, letras: mancha }, undefined, -1, -1,
  )
  siluetas.set(pose, trazo)
  return trazo
}

const siluetaEn = (pose: Pose, encuadre: Encuadre, x: number, volteada = false) => {
  const { margen, y, voltea } = colocada(pose, encuadre, volteada)
  return `<g transform="translate(${x + margen} ${y})"><g${voltea}>${silueta(pose)}</g></g>`
}

const CUADRO_DIVIDE = CUADRO_MS
const CUADROS_DIVIDE = 13
/** Lo que tarda en desprenderse una copia, y en volver a juntarse. */
export const DIVIDE_MS = CUADRO_DIVIDE * CUADROS_DIVIDE

/** Una animación de una vez, a saltos, con el valor de cada cuadro. */
const unaVez = (clase: string, retraso: number, valor: (i: number) => string) => {
  let pasos = ''
  for (let i = 0; i <= CUADROS_DIVIDE; i++) {
    if (i === 0 || i === CUADROS_DIVIDE || valor(i) !== valor(i - 1)) {
      pasos += `${+((i * 100) / CUADROS_DIVIDE).toFixed(2)}%{${valor(i)}}`
    }
  }
  return `.${clase}{animation:${clase} ${DIVIDE_MS}ms step-end ${retraso}ms both}@keyframes ${clase}{${pasos}}`
}

/** Seis destellos que salen despedidos de un punto entre los cuadros `i` e `i + 4`. */
const chispas = (cx: number, cy: number, desde: number, retraso: number) => {
  const rumbos = [[-1, -0.7], [0, -1], [1, -0.7], [1, 0.6], [0, 0.9], [-1, 0.6]] as const
  let css = ''
  let dibujo = ''
  for (let k = 0; k < 4; k++) {
    const lejos = 26 + k * 7
    const d = rumbos
      .map(([a, b]) => {
        const [x, y] = [Math.round(cx + a * lejos), Math.round(cy + b * lejos)]
        // Una crucecita de píxeles, que al final es solo un punto.
        return k === 3 ? `M${x} ${y}h1v1h-1z` : `M${x} ${y - 1}h1v1h1v1h-1v1h-1v-1h-1v-1h1z`
      })
      .join('')
    css += unaVez(`ch_${k}`, retraso, i => `opacity:${i === desde + k ? 1 : 0}`)
    dibujo += `<path class="ch_${k}" fill="${k % 2 ? '#F5B28C' : '#FCEBD7'}" d="${d}"/>`
  }
  return { css, dibujo }
}

export type Copia = {
  pose: Pose
  encuadre: Encuadre
  ancho: number
  x: number
  /** Dónde está aquella de la que se desprende, o a la que vuelve; si pasa, de dónde viene. */
  origen: number
  fase: 'llega' | 'aqui' | 'pasa' | 'sale'
  /** Milisegundos que espera antes de desprenderse. */
  retraso: number
  /** Desfasa la respiración y el parpadeo: no van todas a la vez. */
  turno: number
  seMueve: boolean
}

/** Una copia de la gatita, sola en su dibujo, para ponerlo encima de los demás. */
export const svgCopia = (c: Copia): string => {
  const { pose, encuadre, x, fase, seMueve, retraso } = c
  const desfase = seMueve
    ? `<style>.resp{animation-delay:-${c.turno * 0.4}s}.cab{animation-delay:${+(0.25 - c.turno * 0.4).toFixed(2)}s}.ojos{animation-delay:-${+(c.turno * 0.7).toFixed(1)}s}</style>`
    : ''
  const figura = figuraEn(pose, encuadre, x, seMueve)
  if (fase === 'aqui' || !seMueve) {
    return lienzo(c, estiloSi(seMueve) + desfase, figura)
  }

  const n = CUADROS_DIVIDE
  const llega = fase !== 'sale'
  // Cuánto le queda para estar en su hueco: 1 encima de la otra, 0 en su sitio.
  const falta = (i: number) => {
    const t = llega ? 1 - Math.min(1, Math.max(0, i - 2) / (n - 6)) : Math.max(0, i - 4) / (n - 5)
    return t * t * (llega ? t : 1)
  }
  const sitio = (i: number) => {
    const f = Math.min(1, falta(i))
    const salto = Math.round(5 * Math.sin(Math.PI * f))
    return `transform:translate(${Math.round((c.origen - x) * f)}px,${-salto}px)`
  }
  if (fase === 'pasa') {
    return lienzo(
      c, `${ESTILO}${desfase}<style>${unaVez('va', 0, sitio)}</style>`, `<g class="va">${figura}</g>`,
    )
  }
  // Primero es luz; al llegar parpadea entre la luz y el dibujo. Al irse, al revés.
  const esLuz = (i: number) =>
    llega ? i < n - 5 || i === n - 4 || i === n - 2 : i > 3 || i === 1 || i === 2
  const seVe = (i: number) => (llega ? i > 0 : i < n)
  const opaca = (si: boolean) => `opacity:${si ? 1 : 0}`
  const { css, dibujo } = chispas(
    c.origen + ANCHO / 2, encuadre === 'completa' ? 62 : 44, llega ? 1 : n - 5, retraso,
  )
  const luz = siluetaEn(pose, encuadre, x)
  const estela = [2, 1].map(k => {
    const atras = (i: number) => Math.max(0, i - k)
    const va = (i: number) => seVe(i) && esLuz(i) && sitio(i) !== sitio(atras(i))
    return {
      css: unaVez(`es${k}`, retraso, i => `${sitio(atras(i))};opacity:${va(i) ? 0.55 - k * 0.18 : 0}`),
      dibujo: `<g class="es${k}">${luz}</g>`,
    }
  })
  return lienzo(
    c,
    `${ESTILO}${desfase}<style>${css}${estela.map(e => e.css).join('')}` +
      unaVez('va', retraso, sitio) +
      unaVez('lu', retraso, i => opaca(seVe(i) && esLuz(i))) +
      unaVez('fi', retraso, i => opaca(seVe(i) && !esLuz(i))) +
      '</style>',
    dibujo +
      estela.map(e => e.dibujo).join('') +
      `<g class="va"><g class="fi">${figura}</g><g class="lu">${luz}</g></g>`,
  )
}

/** El temblor de luz de la gatita en el momento en que se divide. */
export const svgDestello = (e: Escena): string => {
  const { pose, encuadre, x, volteada } = e
  const ancha = [0, 1, 2, 3, 2, 3, 4, 3]
  const css = [-1, 1]
    .map(lado =>
      unaVez(`t${lado > 0 ? 'd' : 'i'}`, 0, i =>
        `transform:translateX(${lado * (ancha[i] ?? 0)}px);opacity:${i < ancha.length && i % 4 !== 3 ? 1 : 0}`,
      ),
    )
    .join('')
  const luz = siluetaEn(pose, encuadre, x, volteada)
  return lienzo(e, `<style>${css}</style>`, `<g class="ti">${luz}</g><g class="td">${luz}</g>`)
}

/** El suelo de los dibujos apilados. Con ultracode, estrellas que titilan detrás. */
export const svgFondo = (
  e: { encuadre: Encuadre; ancho: number; seMueve: boolean; conEstrellas: boolean },
): string => {
  let estrellas = ''
  for (let i = 0; e.conEstrellas && i * 47 + 12 < e.ancho; i++) {
    const [x, y] = [i * 47 + 12 + ((i * 7) % 13), 5 + ((i * 11) % 23)]
    estrellas +=
      `<path class="br" style="animation-delay:-${(i * 0.37) % 1.6}s" fill="${i % 3 ? '#F1A789' : '#EF8C64'}" ` +
      `d="M${x} ${y - 2}h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/>`
  }
  return lienzo({ ...e, pie: PIE[e.encuadre] }, estiloSi(e.seMueve), estrellas)
}

/**
 * Lo que hace cada una, en una plaquita a sus pies. Todas en una capa aparte: al
 * cambiar un texto no se vuelve a cargar ninguna gatita, que empezaría de nuevo
 * su animación.
 */
export const svgLetreros = (
  e: { encuadre: Encuadre; ancho: number; letreros: readonly { x: number; texto: string }[] },
): string => {
  const escala = ESCALA[e.encuadre] / PUNTO
  const alto = (ALTO[e.encuadre] + PIE[e.encuadre]) * escala
  const y = alto - ALTO_LETRERO - 2
  const placas = e.letreros.map(({ x, texto }) => {
    const corto = texto.length > LETRAS ? `${texto.slice(0, LETRAS - 1)}…` : texto
    const w = anchoLetrero(corto)
    // Centrada en ella; en las orillas se arrima un poco para no cortarse.
    const izquierda = (x + ANCHO / 2) * escala - w / 2
    const px = Math.round(Math.max(1, Math.min(e.ancho * escala - w - 1, izquierda)))
    return (
      `<path fill="#FCEBD7" stroke="#EF916B" stroke-width="2" d="${recorte(px, y, w, ALTO_LETRERO)}"/>` +
      `<text x="${px + w / 2}" y="${y + 14.75}" text-anchor="middle" ${FUENTE} font-size="${11 / PUNTO}" font-weight="600" fill="#3D2B1F">${escapa(corto)}</text>`
    )
  })
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(e.ancho * ESCALA[e.encuadre])}" height="${Math.round(alto * PUNTO)}" shape-rendering="crispEdges">` +
    `<g transform="scale(${PUNTO})">${placas.join('')}</g></svg>`
  )
}

/**
 * La versión de la terminal: medios bloques (dos píxeles por celda) del sprite
 * reducido a un tercio. `paso` alterna el parpadeo y las piezas sueltas.
 */
export const CELDAS = { columnas: 32, filas: 13 } as const
const VACIO = 0x01000000

/** Una gatita en la terminal: su pose y la columna en que empieza. */
export type EnCeldas = { pose: Pose; columna: number }

/** Las gatitas en celdas; la última queda por delante de las demás. */
export const celdas = (gatitas: readonly EnCeldas[], paso: number, total: number): string => {
  const palabras = new Uint32Array(total * CELDAS.filas * 3)
  for (let i = 0; i < palabras.length; i += 3) {
    palabras.set([0x20, VACIO, VACIO], i)
  }
  for (const { pose, columna } of gatitas) {
    const suya = celdasDe(pose, paso)
    for (let i = 0; i < suya.length; i += 3) {
      const col = (i / 3) % CELDAS.columnas
      const fila = Math.floor(i / 3 / CELDAS.columnas)
      if (suya[i] !== 0x20 && columna + col < total) {
        palabras.set(suya.subarray(i, i + 3), (fila * total + columna + col) * 3)
      }
    }
  }
  // El entorno de los mods lo trae; el `lib` es2023 de los tipos aún no.
  const bytes = new Uint8Array(palabras.buffer) as Uint8Array & { toBase64(): string }
  return bytes.toBase64()
}

const hechas = new Map<string, Uint32Array>()
/** Una gatita sola. Cada pose tiene tres dibujos: quieta, con lo suelto arriba y parpadeando. */
const celdasDe = (pose: Pose, paso: number): Uint32Array => {
  const parpadea = paso % 8 === 7
  const sube = paso % 2 === 0 ? 0 : 1
  const clave = `${pose} ${sube} ${parpadea}`
  const ya = hechas.get(clave)
  if (ya) {
    return ya
  }
  const { columnas, filas, letras } = pixeles(pose)
  const plan = PLANES[pose]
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

  const palabras = new Uint32Array(CELDAS.columnas * CELDAS.filas * 3).fill(0x20)
  for (let fila = 0; fila < CELDAS.filas; fila++) {
    for (let col = 0; col < CELDAS.columnas; col++) {
      const alto = punto(col, fila * 2)
      const bajo = punto(col, fila * 2 + 1)
      if (alto !== VACIO || bajo !== VACIO) {
        palabras.set(
          alto === VACIO ? [0x2584, bajo, VACIO] : [0x2580, alto, bajo],
          (fila * CELDAS.columnas + col) * 3,
        )
      }
    }
  }
  hechas.set(clave, palabras)
  return palabras
}
