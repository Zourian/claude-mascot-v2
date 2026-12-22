// El fondo de ultracode por dentro: lo que ocupa, lo que lleva y dónde acaba.
import { expect, test } from 'claude-code/testing'

import { SALE_MS, svgUltra } from '../hooks/ultra'

type Fondo = Parameters<typeof svgUltra>[0]
const fondo = (e: Partial<Fondo> = {}) =>
  svgUltra({ ancho: 650, alto: 120, fase: 'si', seMueve: true, ...e })

const TAMANOS = [[300, 108], [331, 109], [650, 120], [997, 127], [1900, 128], [2600, 128]] as const
const FASES = ['si', 'sale'] as const
const TODOS = TAMANOS.flatMap(([ancho, alto]) =>
  FASES.flatMap(fase => [true, false].map(seMueve => ({ ancho, alto, fase, seMueve }))),
)

/** Por dónde pasa el lápiz de un `d`: x mínima y máxima, y mínima y máxima. */
const caja = (d: string) => {
  let [x, y, x0, x1, y0, y1] = [0, 0, Infinity, -Infinity, Infinity, -Infinity]
  let [ix, iy] = [0, 0]
  for (const [, letra, resto] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const [a = 0, b = 0] = (resto!.match(/-?[\d.]+/g) ?? []).map(Number)
    if (letra === 'M') [x, y] = [a, b]
    else if (letra === 'm') [x, y] = [x + a, y + b]
    else if (letra === 'h') x += a
    else if (letra === 'v') y += a
    else if (letra === 'z') [x, y] = [ix, iy]
    else throw new Error(`letra inesperada: ${letra}`)
    if (letra === 'M' || letra === 'm') {
      ;[ix, iy] = [x, y]
      continue
    }
    ;[x0, x1, y0, y1] = [Math.min(x0, x, ix), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)]
  }
  return { x0, x1, y0, y1 }
}
const caminos = (svg: string, clase: string) =>
  [...svg.matchAll(/<path([^>]*) d="([^"]*)"/g)]
    .filter(([, resto]) => (resto!.match(/class="(\w+)"/)?.[1] ?? '') === clase)
    .map(([, , d]) => d!)

test('cabe de sobra en lo que admite la app', () => {
  expect(fondo({ ancho: 1900, alto: 128 }).length).toBeLessThan(60_000)
  expect(fondo({ ancho: 2600, alto: 128 }).length).toBeLessThan(60_000)
})

test('con lo mismo sale siempre el mismo texto', () => {
  for (const e of TODOS) {
    expect(svgUltra(e)).toBe(svgUltra({ ...e }))
  }
})

test('quieto no lleva ninguna animación, y apagado no queda nada', () => {
  const quieto = fondo({ seMueve: false })
  expect(quieto).not.toMatch(/animation|@keyframes|<style/)
  expect(quieto).toContain('<path')
  expect(fondo({ seMueve: false, fase: 'sale' })).not.toContain('<path')
})

test('a cualquier tamaño, solo números y solo lo que la app acepta', () => {
  for (const e of TODOS) {
    const svg = svgUltra(e)
    expect(svg).not.toMatch(/NaN|undefined|Infinity|null|\de[-+]?\d/)
    const usados = new Set([...svg.matchAll(/<([a-zA-Z]+)/g)].map(m => m[1]!))
    const raros = [...usados].filter(n => !['svg', 'style', 'clipPath', 'rect', 'g', 'path'].includes(n))
    expect(raros).toEqual([])
    // Nada de fuera: solo recortes del propio dibujo.
    expect([...svg.matchAll(/url\((.)/g)].every(m => m[1] === '#')).toBe(true)
    expect(svg).not.toMatch(/href|data:|\\/)
  }
})

test('las celdas del reposo llenan la banda sin salirse', () => {
  for (const [ancho, alto] of TAMANOS) {
    const [cols, filas] = [Math.ceil(ancho / 8), Math.ceil(alto / 8)]
    const cajas = caminos(fondo({ ancho, alto }), '').map(caja)
    for (const c of cajas) {
      expect(c.x0 >= 0 && c.x1 <= cols && c.y0 >= 0 && c.y1 <= filas).toBe(true)
    }
    expect(cajas[0]!.x1).toBe(cols)
    expect(cajas[0]!.y1).toBeGreaterThan(filas - 1)
  }
})

test('las olas esperan fuera por la derecha y acaban fuera por la izquierda', () => {
  for (const [ancho, alto] of TAMANOS) {
    const svg = fondo({ ancho, alto })
    for (const clase of ['a', 'b', 'c']) {
      const viaje = Number(svg.match(new RegExp(`@keyframes ${clase}\\{[^-]*-(\\d+)px`))![1])
      for (const c of caminos(svg, clase).map(caja)) {
        expect(c.x0).toBeGreaterThanOrEqual(Math.ceil(ancho / 8))
        expect(c.x1 - viaje).toBeLessThanOrEqual(0)
      }
    }
  }
})

test('al apagarse el recorte acaba fuera del todo, y ahí se queda', () => {
  for (const [ancho, alto] of TAMANOS) {
    const svg = fondo({ ancho, alto, fase: 'sale' })
    expect(svg).toMatch(new RegExp(`\\.f\\{animation:f ${SALE_MS / 1000}s steps\\(\\d+\\) reverse forwards\\}`))
    expect(svg).toContain('.v{clip-path:url(#f)}')
    const viaje = Number(svg.match(/@keyframes f\{0%\{transform:translateX\((\d+)px/)![1])
    const recorte = caminos(svg, 'f').map(caja)
    expect(recorte.length).toBe(2)
    for (const c of recorte) {
      expect(c.x0 + viaje).toBeGreaterThanOrEqual(ancho / 8)
    }
  }
})

test('se animan unas pocas capas, no las celdas', () => {
  const animadas = [...fondo({ ancho: 1900, alto: 128 }).matchAll(/class="/g)].length
  expect(animadas).toBeLessThan(40)
})
