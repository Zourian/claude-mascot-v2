import { expect, test } from 'claude-code/testing'

import {
  acaba1, cuela, cuenta, empieza, empieza1, gatita, lanza, letreros, monta, motor, poses, RATO,
  recargado, usa1,
} from './ayuda'

const ADMINISTRA = 'Chica gato repasando una lista en su tabla'
const DORMIDA = 'Chica gato dormida abrazando una almohada'
// Lo que hace a ratos mientras administra.
const A_RATOS = [
  'Chica gato pensando', 'Chica gato escribiendo en una laptop',
  'Chica gato mostrando una tablet', 'Chica gato con los brazos abiertos',
]

test('con un agente en marcha no se duerme: lo administra, y al acabar sí', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  await empieza($)
  const { ui } = await monta($)
  await spawn()
  await empieza1($, 'a1')
  // Más de diez minutos: con cinco de calma se habría dormido.
  const vistas = await poses(reloj, ui, 640)
  expect(vistas).toContain(ADMINISTRA)
  expect(vistas.filter(v => v !== ADMINISTRA && !A_RATOS.includes(v))).toEqual([])
  expect(vistas.length > 1).toBe(true)
  await acaba1($, 'a1')
  // El sueño cuenta desde que se queda sola, no desde antes.
  expect(await poses(reloj, ui, 280)).not.toContain(DORMIDA)
  expect(await poses(reloj, ui, 30)).toContain(DORMIDA)
  await ui.unmount()
})

test('si estaba dormida cuando llega un agente, se despierta', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  await empieza($)
  const { ui } = await monta($)
  await reloj.advance(5 * 60_000 + 1_000)
  expect((await gatita(ui)).alt).toBe(DORMIDA)
  await spawn()
  await empieza1($, 'a1')
  expect((await gatita(ui)).alt).toMatch(ADMINISTRA)
  await acaba1($, 'a1')
  await reloj.advance(2_000)
  expect((await gatita(ui)).alt).not.toBe(DORMIDA)
  await ui.unmount()
})

test('si llega un agente justo cuando se iba a dormir, no se duerme', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  const { antesDe, salto } = cuela(on)
  await empieza($)
  const { ui } = await monta($)
  await $.command.run({ command: 'gatita', args: 'quieta' } as any)
  await reloj.advance(4 * 60_000)
  await spawn()
  antesDe('escribe animo', () => empieza1($, 'a1'))
  await reloj.advance(61_000)
  expect(salto()).toBe(true)
  await acaba1($, 'a1')
  await reloj.advance(2_000)
  expect((await gatita(ui)).alt).not.toBe(DORMIDA)
  await ui.unmount()
})

test('si espera a los agentes que lanzó, los llama y los administra', RATO, async ($, on) => {
  const reloj = motor(on)
  let banda: any
  const vistas: string[] = []
  let tarjeta = ''
  on('tool.call', async () => {
    vistas.push((await gatita(banda.ui)).alt)
    await empieza1($, 'a1')
    await empieza1($, 'a2')
    await reloj.advance(3_100)
    vistas.push((await gatita(banda.ui)).alt)
    tarjeta = (await (await letreros(banda.ui)).tarjeta('gatita')).text
    // Uno pide permiso, y al dárselo sigue como estaba.
    await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
    vistas.push((await gatita(banda.ui)).alt)
    await $.session.state({ status: 'busy' })
    vistas.push((await gatita(banda.ui)).alt)
    return { result: {} } as any
  })
  const spawn = lanza($, on)
  await empieza($)
  banda = await monta($)
  await $.turn.start({ text: 'hola', turnId: 't1' })
  await spawn()
  await spawn()
  await $.tool.call({ tool: 'Agent', prompt: 'x', description: 'x' } as any)
  expect(vistas).toEqual([
    'Chica gato con los brazos abiertos: ¡Refuerzos!',
    `${ADMINISTRA}: Administrando`,
    'Chica gato mostrando una tablet: ¿Me das permiso?',
    `${ADMINISTRA}: Administrando`,
  ])
  expect(tarjeta).toMatch(/Administrando a 2 agentes/)
  await banda.ui.unmount()
})

test('su letrero cabe entero, también junto a los más largos', RATO, async ($, on) => {
  const reloj = motor(on)
  on('tool.call', () => ({ result: {} }) as any)
  const spawn = lanza($, on)
  await empieza($)
  await $.command.run({ command: 'gatita', args: 'quieta' } as any)
  const { ui } = await monta($)
  await reloj.advance(6_100)
  for (const id of ['a1', 'a2', 'a3']) {
    await spawn()
    await empieza1($, id)
  }
  await reloj.advance(3_000)
  for (const id of ['a1', 'a2', 'a3']) {
    await usa1($, id, 'Write')
  }
  const v = await letreros(ui)
  expect(v.aLaVista).toEqual(['Administrando', 'Escribiendo', 'Escribiendo', 'Escribiendo'])
  const placas = [...v.placas].sort((p, q) => p[0] - q[0])
  expect(placas.every(([x], i) => i === 0 || x > placas[i - 1]![1])).toBe(true)
  expect((await cuenta(ui)).copias).toHaveLength(3)
  await ui.unmount()
})

test('con algo de fondo en marcha no se duerme aunque el turno haya acabado', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui } = await monta($)
  await $.session.state({ status: 'busy' })
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  await $.turn.complete({ reason: 'answer', turnId: 't1', answer: 'ok' } as any)
  expect(await poses(reloj, ui, 640)).not.toContain(DORMIDA)
  // El sueño cuenta desde que no queda nada.
  await $.session.state({ status: 'idle' })
  expect(await poses(reloj, ui, 280)).not.toContain(DORMIDA)
  expect(await poses(reloj, ui, 30)).toContain(DORMIDA)
  await ui.unmount()
})

test('con un comando de fondo tampoco se duerme, aunque la sesión esté libre', RATO, async ($, on) => {
  const reloj = motor(on)
  on('classic.Stop', () => ({}) as any)
  await empieza($)
  const { ui } = await monta($)
  const turno = async (tareas: object[]) => {
    await $.session.state({ status: 'busy' })
    await $.turn.start({ text: 'hola', turnId: 't1' } as any)
    await $.classic.Stop({ stop_hook_active: false, background_tasks: tareas } as any)
    await $.turn.complete({ reason: 'answer', turnId: 't1', answer: 'ok' } as any)
    await $.session.state({ status: 'idle' })
  }
  await turno([{ id: 'b1', type: 'shell', status: 'running', description: 'espera' }])
  expect(await poses(reloj, ui, 640)).not.toContain(DORMIDA)
  // El comando acaba y el motor empieza otro turno, que ya no deja nada.
  await turno([])
  expect(await poses(reloj, ui, 280)).not.toContain(DORMIDA)
  expect(await poses(reloj, ui, 30)).toContain(DORMIDA)
  await ui.unmount()
})

test('si se interrumpe un turno, no olvida lo que seguía de fondo', RATO, async ($, on) => {
  const reloj = motor(on)
  on('classic.Stop', () => ({}) as any)
  await empieza($)
  const { ui } = await monta($)
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  await $.classic.Stop({
    stop_hook_active: false,
    background_tasks: [{ id: 'b1', type: 'shell', status: 'running', description: 'espera' }],
  } as any)
  await $.turn.complete({ reason: 'answer', turnId: 't1', answer: 'ok' } as any)
  // Al interrumpirlo no hay `Stop` que diga lo que queda.
  await $.turn.start({ text: 'otra cosa', turnId: 't2' } as any)
  await $.turn.complete({ reason: 'aborted', turnId: 't2', answer: '' } as any)
  await $.session.state({ status: 'idle' })
  expect(await poses(reloj, ui, 330)).not.toContain(DORMIDA)
  await ui.unmount()
})

test('si se recarga con algo de fondo, tampoco se duerme', RATO, async ($, on) => {
  recargado(on, { deFondo: true })
  const reloj = motor(on)
  await empieza($)
  const { ui } = await monta($)
  expect(await poses(reloj, ui, 330)).not.toContain(DORMIDA)
  await ui.unmount()
})

test('si se recarga a mitad de un turno, sigue trabajando', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui } = await monta($)
  await $.session.state({ status: 'busy' })
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  await empieza($)
  await $.session.state({ status: 'busy' })
  await reloj.advance(10_000)
  expect(await poses(reloj, ui, 640)).toEqual(['Chica gato pensando'])
  // Y si al recargarse ya no hay nada en marcha, queda libre.
  await $.session.state({ status: 'idle' })
  await empieza($)
  await reloj.advance(10_000)
  expect((await poses(reloj, ui, 60)).length > 1).toBe(true)
  await ui.unmount()
})
