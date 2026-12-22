// La gatita no camina contra la pared: si mueve las piernas, avanza lo que pisa
// y no se sale de la vista, cambie esta cuando cambie.
import { expect, test } from 'claude-code/testing'

import { recorrido, TRANCO } from '../hooks/dibujo'
import { BANDA, columnaDe, conAncho, empieza, lee, monta, motor, RATO, tropiezos } from './ayuda'

const corre = ($: any, args: string) => $.command.run({ command: 'gatita', args } as any)
/** Dónde empieza y dónde acaba lo que se dibuja. */
const extremos = (source: string) => {
  const { x, viaje } = lee(source)
  return [x, x + (viaje?.px ?? 0)]
}

/** La banda en la app, a 100 columnas, con la gatita ya parada en el borde derecho. */
const alaDerecha = async ($: any, reloj: any) => {
  await empieza($)
  const { ui, svg } = await monta($)
  const dibujo = async () => (await svg()).source as string
  await corre($, 'camina')
  await reloj.advance(12_000)
  expect(lee(await dibujo()).x > 500).toBe(true)
  return { ui, dibujo }
}

test('si la vista encoge estando a la derecha, el paseo sale de donde se la ve', RATO, async ($, on) => {
  const reloj = motor(on)
  const { ui, dibujo } = await alaDerecha($, reloj)
  await ui.redraw(conAncho(60))
  const { x, tope } = lee(await dibujo())
  expect(x).toBe(tope)

  await corre($, 'camina')
  expect(tropiezos(await dibujo())).toEqual([])
  expect(lee(await dibujo()).x).toBe(tope)
  expect(lee(await dibujo()).pose).toBe('camina')
  await ui.unmount()
})

test('pisa bien con cualquier ancho, en las dos vistas y en los dos sentidos', RATO, async ($, on) => {
  const reloj = motor(on)
  const { ui, dibujo } = await alaDerecha($, reloj)
  const sentidos = new Set<string>()
  // Encoge y crece, sin volver al principio: cada ancho hereda la `x` del anterior.
  for (const vista of ['completa', 'asomada', 'completa']) {
    await corre($, vista)
    for (const columnas of [100, 60, 43, 140, 30, 81, 10]) {
      await ui.redraw(conAncho(columnas))
      for (let vez = 0; vez < 2; vez++) {
        await corre($, 'camina')
        const { tope, pose, viaje } = lee(await dibujo())
        expect([vista, columnas, ...tropiezos(await dibujo())]).toEqual([vista, columnas])
        // De un lado va al otro: si cabe un tranco en medio recorrido, camina.
        if (tope / 2 >= TRANCO) {
          expect(pose).toBe('camina')
          sentidos.add(`${vista} ${Math.sign(viaje!.px)}`)
        }
        await reloj.advance(20_000)
      }
    }
  }
  expect(sentidos.size).toBe(4)
  await ui.unmount()
})

test('paseando por su cuenta tampoco, aunque la vista haya encogido', RATO, async ($, on) => {
  const reloj = motor(on)
  const { ui, dibujo } = await alaDerecha($, reloj)
  await ui.redraw(conAncho(60))
  const paseos = new Set<string>()
  for (let s = 0; s < 200; s++) {
    await reloj.advance(1_000)
    expect(tropiezos(await dibujo())).toEqual([])
    if (lee(await dibujo()).pose === 'camina') {
      paseos.add(extremos(await dibujo()).join())
    }
  }
  // Y sigue paseando: no se queda clavada en el borde.
  expect(paseos.size > 2).toBe(true)
  await ui.unmount()
})

for (const [que, cambia] of [
  ['encoge y el destino queda fuera', ($: any, ui: any) => ui.redraw(conAncho(50))],
  ['encoge pero el destino aún cabe', ($: any, ui: any) => ui.redraw(conAncho(59))],
  ['encoge tanto que ella queda fuera', ($: any, ui: any) => ui.redraw(conAncho(35))],
  ['crece', ($: any, ui: any) => ui.redraw(conAncho(100))],
  ['pasa a asomada', ($: any) => corre($, 'asomada')],
] as const) {
  test(`si a mitad de un paseo la vista ${que}, se para donde esté`, RATO, async ($, on) => {
    const reloj = motor(on)
    await empieza($)
    const { ui, svg } = await monta($)
    await ui.redraw(conAncho(60))
    // De 0 a 210 en 4,1 s, antes de que se le ocurra nada; a los 1,8 s va a medio camino.
    await corre($, 'camina')
    expect(lee((await svg()).source).viaje).toMatchObject({ px: 210, ms: 4_100 })
    const va = recorrido(210, 1_800)
    expect(va > 60 && va < 105).toBe(true)
    await reloj.set(1_800)
    await cambia($, ui)
    // Ya en el primer dibujo con la medida nueva, no solo cuando el estado se entera;
    // y cuando habría acabado el paseo, no salta a su destino.
    for (const instante of [1_800, 1_801, 3_000, 4_600, 6_000]) {
      await reloj.set(instante)
      const { source } = await svg()
      const { pose, x, tope } = lee(source)
      expect(tropiezos(source)).toEqual([])
      expect([instante, pose, x]).toEqual([instante, 'idle', Math.min(va, tope)])
    }
    await ui.unmount()
  })
}

test('antes del primer dibujo no hay medida, y no camina', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  await corre($, 'camina')
  const { ui, svg } = await monta($)
  expect(lee((await svg()).source).pose).not.toBe('camina')
  await reloj.advance(100)
  await corre($, 'camina')
  expect(lee((await svg()).source).pose).toBe('camina')
  expect(tropiezos((await svg()).source)).toEqual([])
  await ui.unmount()
})

test('si le piden pasear a mitad de un paseo, se da la vuelta desde donde está', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui, svg } = await monta($)
  await corre($, 'camina')
  await reloj.advance(9_800)
  await corre($, 'camina')
  const { source } = await svg()
  expect(lee(source).pose).toBe('camina')
  expect(lee(source).x > 500).toBe(true)
  expect((lee(source).viaje?.px ?? 0) < -400).toBe(true)
  expect(tropiezos(source)).toEqual([])
  await ui.unmount()
})

test('en la terminal avanza desde el primer paso, también si ha encogido', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const ui: any = await $.ui.mount({ ...BANDA, surface: 'terminal' })
  await corre($, 'camina')
  // Lo justo para llegar: a los 8 s podría echar a andar ella sola.
  await reloj.advance(3_000)
  await ui.redraw(conAncho(80))
  await corre($, 'camina')
  // Se la ve en el píxel 72: hasta el 8 son dos trancos, el de salir y el de parar.
  const columnas: number[] = []
  for (let vez = 0; vez < 4; vez++) {
    await ui.redraw()
    const { cells, columns } = (await ui.find({ type: 'Raster' })).props
    columnas.push(columnaDe(cells, columns))
    await reloj.advance(250)
  }
  // Cada columna son 3 px: va por donde toca, una arriba o abajo por el redondeo.
  const px = columnas.map(c => (columnas[0]! - c) * 3)
  expect(px.every((n, vez) => Math.abs(n - recorrido(2 * TRANCO, vez * 250)) <= 3)).toBe(true)
  expect(px[1]! > 0 && px[2]! > px[1]! && px[3]! > px[2]!).toBe(true)
  await ui.unmount()
})

test('con la app y la terminal a la vez, el paseo cabe en las dos', RATO, async ($, on) => {
  const reloj = motor(on)
  on('session.detach', (_: any, e: any) => ({ clientId: e.clientId }))
  await empieza($)
  const { ui, svg } = await monta($)
  // En la terminal caben (100 - 24 - 32) columnas de 3 píxeles; en la app, muchos más.
  const cabe = 132
  const terminal: any = await $.ui.mount({ ...BANDA, surface: 'terminal' })
  const lejos = async () => {
    await corre($, 'camina')
    const { source } = await svg()
    expect(lee(source).pose).toBe('camina')
    expect(tropiezos(source)).toEqual([])
    await reloj.advance(12_000)
    return Math.max(...extremos(source))
  }
  // Da igual cuál de las dos se haya dibujado la última.
  for (const ultima of [ui, terminal, ui, terminal]) {
    await ultima.redraw()
    expect((await lejos()) <= cabe).toBe(true)
  }
  // Cuando una se va, la otra recupera su sitio.
  await terminal.unmount()
  await $.session.detach({ surface: 'terminal', clientId: 'terminal:default', reason: 'detach' })
  await ui.redraw()
  expect(Math.max(await lejos(), await lejos()) > cabe).toBe(true)
  await ui.unmount()
})
