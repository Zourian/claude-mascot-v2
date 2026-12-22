// La línea de ultracode por dentro: lo que lleva, por dónde pasa y cómo acaba.
import { expect, test } from 'claude-code/testing'

import { SALE_MS, svgUltra } from '../hooks/ultra'

const TODOS = (['si', 'sale'] as const).flatMap(fase =>
  [true, false].map(seMueve => ({ fase, seMueve })),
)
/** Las líneas que se ven: sin la máscara, que solo la parte en píxeles. */
const lineas = (svg: string) =>
  [...svg.replace(/<mask.*<\/mask>/, '').matchAll(/<rect[^>]*>/g)].map(m => m[0])

test('es corta, solo lleva lo que la app acepta y siempre sale igual', () => {
  for (const e of TODOS) {
    const svg = svgUltra(e)
    expect(svg.length).toBeLessThan(4_000)
    expect(svg).toBe(svgUltra({ ...e }))
    expect(svg).not.toMatch(/NaN|undefined|null|href|data:|\\/)
    const usados = new Set([...svg.matchAll(/<([a-zA-Z]+)/g)].map(m => m[1]!))
    expect([...usados].filter(n => !['svg', 'style', 'mask', 'rect', 'g'].includes(n))).toEqual([])
  }
})

test('se ajusta sola a la banda y no pinta nada por dentro', () => {
  for (const e of TODOS.filter(t => t.fase === 'si' || t.seMueve)) {
    const svg = svgUltra(e)
    // Sin viewBox: estirada, la línea no se deforma.
    expect(svg).toMatch(/^<svg xmlns="[^"]+" width="100%" height="100%">/)
    expect(svg).toMatch(/\.r\{[^}]*width:calc\(100% - 4px\)[^}]*fill:none/)
    expect(lineas(svg).length).toBeGreaterThan(0)
    for (const l of lineas(svg)) {
      expect(l).toMatch(/class="r"/)
      expect(l).toContain('pathLength="100"')
      expect(l).not.toContain('fill')
    }
  }
})

test('las dos luces suman media vuelta, así el bucle no salta', () => {
  const luces = [...svgUltra({ fase: 'si', seMueve: true }).matchAll(/stroke-dasharray="(0 [^"]+)"/g)]
  expect(luces.length).toBe(4)
  for (const [, trazos] of luces) {
    expect(trazos!.split(' ').reduce((n, t) => n + Number(t), 0)).toBe(50)
  }
  expect(svgUltra({ fase: 'si', seMueve: true })).toContain('to{stroke-dashoffset:-50px}')
})

test('quieta no se mueve, y apagada no queda nada', () => {
  const quieta = svgUltra({ fase: 'si', seMueve: false })
  expect(quieta).not.toMatch(/animation|@keyframes/)
  expect(lineas(quieta)).toHaveLength(1)
  expect(svgUltra({ fase: 'sale', seMueve: false })).not.toContain('<rect')
  expect(svgUltra({ fase: 'sale', seMueve: true })).toMatch(
    new RegExp(`animation:b ${SALE_MS / 1000}s ease-out forwards.*to\\{[^}]*opacity:0`),
  )
})
