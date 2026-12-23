import { expect, test } from 'claude-code/testing'

import {
  acaba1, conAncho, cuenta, empieza, empieza1, gatita, lanza, lee, monta, motor, RATO, recargado, usa1,
} from './ayuda'

/** Dónde está cada una, la gatita incluida, de izquierda a derecha. */
const equis = async (ui: any): Promise<number[]> => {
  const { copias } = await cuenta(ui)
  const { source } = await gatita(ui)
  return [source, ...copias.map((c: any) => c.source as string)].map(s => lee(s).x).sort((a, b) => a - b)
}
/** Lo que hay entre cada una y la siguiente: sin huecos, todo igual. */
const pasos = (xs: number[]) => [...new Set(xs.slice(1).map((x, i) => x - xs[i]!))]

const conAgentes = async ($: any, on: any, n: number) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  const { ui } = await monta($)
  let van = 0
  const otro = async () => {
    van += 1
    await spawn({ runId: 'wf_1', agentIndex: van }, `Tarea ${van}`)
    await empieza1($, `a${van}`)
    return `a${van}`
  }
  for (let i = 0; i < n; i++) {
    await otro()
  }
  await reloj.advance(5_000)
  return { reloj, ui, otro }
}

test('al acabar una de en medio, las de su lado cierran el hueco sin volverse luz', RATO, async ($, on) => {
  const { reloj, ui } = await conAgentes($, on, 8)
  const antes = await equis(ui)
  expect(antes).toHaveLength(9)
  expect(pasos(antes)).toHaveLength(1)
  await acaba1($, 'a1')
  await acaba1($, 'a2')
  await reloj.advance(700)
  // Se corren: ni parpadean ni salen otra vez de la gatita.
  const corren = (await cuenta(ui)).copias.filter((c: any) => c.source.includes('@keyframes va{'))
  expect(corren.length > 0).toBe(true)
  expect(corren.some((c: any) => c.source.includes('@keyframes lu{'))).toBe(false)
  await reloj.advance(2_000)
  const despues = await equis(ui)
  expect(despues).toHaveLength(7)
  expect(pasos(despues)).toEqual(pasos(antes))
  // Y ya paradas, no se mueven más.
  expect((await cuenta(ui)).copias.some((c: any) => c.source.includes('@keyframes va{'))).toBe(false)
  await ui.unmount()
})

test('con letreros también, y cada letrero va con la suya', RATO, async ($, on) => {
  const { reloj, ui } = await conAgentes($, on, 4)
  const antes = pasos(await equis(ui))
  await acaba1($, 'a1')
  await reloj.advance(3_000)
  expect(pasos(await equis(ui))).toEqual(antes)
  await usa1($, 'a4', 'Edit')
  const zona: any = await ui.find({ key: 'mira-a4' })
  expect(zona.text).toMatch(/Tarea 4.*Editando/)
  await ui.unmount()
})

for (const semilla of [1, 2, 3, 4, 5, 6]) {
  test(`acaben en el orden que acaben, no queda ningún hueco (${semilla})`, RATO, async ($, on) => {
    let s = semilla * 7919
    const azar = (n: number) => (s = (s * 48271) % 2147483647) % n
    const { reloj, ui, otro } = await conAgentes($, on, 5 + azar(7))
    const vivas = Array.from({ length: Number((/(\d+) agentes/.exec((await cuenta(ui)).textos))![1]) }, (_, i) => `a${i + 1}`)
    for (let ronda = 0; ronda < 7; ronda++) {
      // Acaban, llegan y cambia el ancho, unas veces a la vez y otras a medio moverse.
      for (let k = azar(4); k > 0 && vivas.length > 0; k--) {
        await acaba1($, vivas.splice(azar(vivas.length), 1)[0]!)
        await reloj.advance(azar(3) * 200)
      }
      if (azar(2) === 0) {
        vivas.push(await otro())
        await reloj.advance(azar(4) * 150)
      }
      if (azar(3) === 0) {
        await ui.redraw(conAncho(60 + azar(60)))
      }
      await reloj.advance(6_000)
      const xs = await equis(ui)
      expect(pasos(xs).length < 2).toBe(true)
      expect(new Set(xs).size).toBe(xs.length)
      expect(xs.length <= vivas.length + 1).toBe(true)
      expect(vivas.length === 0 || xs.length > 1).toBe(true)
      expect((await cuenta(ui)).copias.some((c: any) => c.source.includes('@keyframes va{'))).toBe(false)
    }
    for (const id of vivas) {
      await acaba1($, id)
    }
    await reloj.advance(6_000)
    expect((await cuenta(ui)).copias).toHaveLength(0)
    await ui.unmount()
  })
}

test('si la ventana se estrecha y las junta, tampoco queda un hueco al otro lado', RATO, async ($, on) => {
  // Con ella hacia la izquierda: de un lado cabe una copia, y del otro, varias.
  recargado(on, {
    animo: {
      shape: 'animo-2',
      value: {
        estado: 'calma', tarea: 'helper', detalle: '', gesto: null, escribe: false,
        dormida: false, x: 130, volteada: false, paseo: null,
      },
    },
  })
  const { reloj, ui } = await conAgentes($, on, 5)
  expect(lee((await gatita(ui)).source).x).toBe(130)
  // Acaba la de la izquierda, que es la segunda en salir.
  await acaba1($, 'a2')
  await reloj.advance(3_000)
  expect(pasos(await equis(ui))).toHaveLength(1)
  for (const columnas of [80, 68, 60, 100, 74]) {
    await ui.redraw(conAncho(columnas))
    await reloj.advance(3_000)
    expect(pasos(await equis(ui))).toHaveLength(1)
  }
  await ui.unmount()
})
