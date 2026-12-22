// Pasa un dibujo de la caminata a <path>. Son muchos cuadros y la app no acepta un
// SVG de más de 131072 caracteres, así que cada color va como menos ocupe: por
// tramos, uno por fila, o con el contorno de la mancha.
import type { Capa } from './perfil'

const suelta = (datos: string) =>
  datos.replace(/(\D)(\d+)/g, (_, letra: string, n: string) => letra.repeat(Number(n)))

/** Las letras de un dibujo y cuándo se pinta cada una; lo vacío, nunca. */
type Lienzo = { w: number; h: number; letras: string; turno: ReadonlyMap<string, number> }

const signo = (n: number) => (n < 0 ? `${n}` : ` ${n}`)

/** De dónde a dónde va cada tramo de un color: puede pasar por debajo de los que van después. */
const tramosDe = ({ w, h, letras, turno }: Lienzo, color: string) => {
  const mio = turno.get(color)!
  const tramos: [number, number, number][] = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; ) {
      if (letras[y * w + x] !== color) {
        x++
        continue
      }
      let fin = x + 1
      for (let i = fin; i < w && (turno.get(letras[y * w + i]!) ?? -1) >= mio; i++) {
        if (letras[y * w + i] === color) {
          fin = i + 1
        }
      }
      tramos.push([x, y, fin])
      x = fin
    }
  }
  return tramos
}

/** Trazos de 1 px. Coordenadas relativas al final del anterior: ocupan la mitad. */
const enTramos = (tramos: readonly [number, number, number][], x0: number, y0: number) => {
  let [d, ax, ay] = ['', -x0, -y0 - 0.5]
  for (const [x, y, fin] of tramos) {
    d += `m${x - ax}${signo(y - ay)}h${fin - x}`
    ax = fin
    ay = y
  }
  return d
}

/** El borde de la mancha, para rellenarlo: cunde cuando es grande y lisa. */
const enContorno = (
  { w, h, letras, turno }: Lienzo, color: string,
  tramos: readonly [number, number, number][], x0: number, y0: number,
) => {
  const ancho = w + 2
  const llena = new Uint8Array(ancho * (h + 2))
  const sitio = (x: number, y: number) => (y + 1) * ancho + x + 1
  const mio = turno.get(color)!
  const cabe = (x: number, y: number) => (turno.get(letras[y * w + x]!) ?? -1) >= mio
  for (const [x, y, fin] of tramos) {
    llena.fill(1, sitio(x, y), sitio(fin, y))
  }
  // Se extiende por donde luego se pinta encima, mientras no alargue el borde.
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      let fin = y
      while (fin < h && !llena[sitio(x, fin)] && cabe(x, fin)) {
        fin++
      }
      if (fin > y && fin < h && y > 0 && llena[sitio(x, y - 1)] && llena[sitio(x, fin)]) {
        for (; y < fin; y++) {
          llena[sitio(x, y)] = 1
        }
      }
      y = Math.max(y, fin)
    }
  }
  for (let cambia = true; cambia; ) {
    cambia = false
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const k = sitio(x, y)
        const alLado = llena[k - 1] || llena[k + 1]
        if (!llena[k] && alLado && (llena[k - ancho] || llena[k + ancho]) && cabe(x, y)) {
          llena[k] = 1
          cambia = true
        }
      }
    }
  }

  // De cada esquina, hacia dónde sale el borde: 0 derecha, 1 abajo, 2 izquierda, 3 arriba.
  const salidas = new Map<number, number[]>()
  const sale = (x: number, y: number, rumbo: number) => {
    const k = y * ancho + x
    salidas.set(k, [...(salidas.get(k) ?? []), rumbo])
  }
  for (let y = 1; y <= h; y++) {
    for (let x = 1; x <= w; x++) {
      const k = y * ancho + x
      if (llena[k]) {
        if (!llena[k - ancho]) sale(x, y, 0)
        if (!llena[k + 1]) sale(x + 1, y, 1)
        if (!llena[k + ancho]) sale(x + 1, y + 1, 2)
        if (!llena[k - 1]) sale(x, y + 1, 3)
      }
    }
  }
  const pasos = [1, ancho, -1, -ancho]
  let [d, ax, ay] = ['', 1 - x0, 1 - y0]
  for (const [inicio, rumbos] of salidas) {
    while (rumbos.length > 0) {
      const [x, y] = [inicio % ancho, Math.floor(inicio / ancho)]
      d += `m${x - ax}${signo(y - ay)}`
      ;[ax, ay] = [x, y]
      let rumbo: number | undefined = rumbos.pop()
      let aqui = inicio
      while (rumbo !== undefined) {
        let largo = 0
        let sigue: number | undefined = rumbo
        while (sigue === rumbo) {
          aqui += pasos[rumbo]!
          largo++
          const otras: number[] = aqui === inicio ? [] : salidas.get(aqui)!
          const cual = [1, 0, 3].map(g => otras.indexOf((rumbo! + g) % 4)).find(i => i >= 0)
          sigue = cual === undefined ? undefined : otras.splice(cual, 1)[0]
        }
        // El último lado no se escribe: lo cierra la `z`.
        if (sigue !== undefined) {
          d += `${rumbo % 2 ? 'v' : 'h'}${rumbo < 2 ? largo : -largo}`
        }
        rumbo = sigue
      }
      d += 'z'
    }
  }
  return d
}

/** Un `<path>` por color, en el orden que trae el dibujo. Los contornos llevan otra clase. */
export const traza = ([x, y, w, h, datos, orden]: Capa): string => {
  const lienzo: Lienzo = {
    w, h, letras: suelta(datos), turno: new Map([...orden].map((c, i) => [c, i])),
  }
  return [...orden]
    .map(color => {
      const tramos = tramosDe(lienzo, color)
      const lineas = `class="${color}" d="${enTramos(tramos, x, y)}`
      const mancha = `class="F${color}" d="${enContorno(lienzo, color, tramos, x, y)}`
      return `<path ${mancha.length < lineas.length ? mancha : lineas}"/>`
    })
    .join('')
}
