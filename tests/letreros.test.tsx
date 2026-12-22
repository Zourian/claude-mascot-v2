import { expect, test } from 'claude-code/testing'

import {
  acaba1, BANDA, cuenta, empieza, empieza1, lanza, letreros, monta, motor, RATO, usa1,
} from './ayuda'

/** Una sesión con `n` agentes ya en marcha y cada copia en su sitio. */
const conAgentes = async ($: any, on: any, n: number) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  await reloj.advance(6_100)
  const { ui } = await monta($)
  await $.turn.start({ text: 'hola', turnId: 't1' })
  for (let i = 1; i <= n; i++) {
    await spawn({ runId: 'wf_1', agentIndex: i }, `Tarea ${i}`)
    await empieza1($, `a${i}`)
  }
  await reloj.advance(4_000)
  return { reloj, ui }
}

test('con pocas, cada gatita lleva su letrero y no se pisan', RATO, async ($, on) => {
  const { ui } = await conAgentes($, on, 3)
  await usa1($, 'a1', 'Edit')
  await usa1($, 'a2', 'Write')
  await usa1($, 'a3', 'mcp__algo')
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  const v = await letreros(ui)
  expect(v.aLaVista).toHaveLength(4)
  expect([...v.aLaVista].sort().join()).toBe('Editando,Ejecutando,Escribiendo,Un conector')
  const placas = [...v.placas].sort((p, q) => p[0] - q[0])
  expect(placas).toHaveLength(4)
  expect(placas.every(([x], i) => x > (placas[i - 1]?.[1] ?? 0))).toBe(true)
  // La banda crece para ellos, y al lado queda solo el recuento.
  expect(v.alto).toBe(128)
  expect((await cuenta(ui)).copias[0].height).toBe(108)
  const lado: any[] = await ui.findAll({ type: 'Text', text: /agentes|Ejecutando un/ })
  expect(lado.filter(t => t.props.bold).map(t => t.text)).toEqual(['Ultracode · 3 agentes'])
  await ui.unmount()
})

test('con muchas no hay letreros, pero sí una tarjeta por gatita', RATO, async ($, on) => {
  const { reloj, ui } = await conAgentes($, on, 8)
  await usa1($, 'a4', 'Edit')
  let v = await letreros(ui)
  expect(v.aLaVista).toHaveLength(0)
  expect(v.zonas).toHaveLength(9)
  const tarjeta = await v.tarjeta('a4')
  expect(tarjeta.props.display).toBe('none')
  expect(tarjeta.hover).toEqual({ display: 'flex' })
  expect(tarjeta.text).toMatch(/Tarea 4.*Editando código/)

  // Ya no vuelve a separarlas mientras quede alguna: iría cambiando a cada rato.
  for (let i = 1; i <= 6; i++) {
    await acaba1($, `a${i}`)
  }
  await reloj.advance(1_000)
  v = await letreros(ui)
  expect(v.aLaVista).toHaveLength(0)
  expect(v.zonas).toHaveLength(3)
  await ui.unmount()
})

test('las zonas del ratón y sus tarjetas caben en la banda', RATO, async ($, on) => {
  const { ui } = await conAgentes($, on, 8)
  const [capa]: any[] = (await ui.findAll({ type: 'Box' })).filter(
    (b: any) => b.props.width === '100%' && b.props.position === 'absolute',
  )
  let llevo = 0
  for (const zona of capa.children) {
    const mide = Number.parseInt(zona.props.width)
    const tarjeta = zona.children?.[0]
    if (tarjeta) {
      const suya = (Number.parseInt(tarjeta.props.width) * mide) / 100
      const [izquierda, derecha] =
        tarjeta.props.right === 0 ? [llevo + mide - suya, llevo + mide] : [llevo, llevo + suya]
      expect(izquierda >= 0 && derecha <= 100).toBe(true)
    }
    llevo += mide
  }
  expect(llevo <= 100).toBe(true)
  await ui.unmount()
})

test('el texto cambia con la herramienta sin volver a cargar la gatita', RATO, async ($, on) => {
  const { ui } = await conAgentes($, on, 1)
  await usa1($, 'a1', 'Edit')
  const antes = (await cuenta(ui)).copias[0].source
  expect((await letreros(ui)).aLaVista).toContain('Editando')
  // Misma pose; y otra distinta, que por ser tan seguida tampoco cambia el dibujo.
  for (const [herramienta, texto] of [['Bash', 'Ejecutando'], ['Read', 'Leyendo']] as const) {
    await usa1($, 'a1', herramienta)
    expect((await letreros(ui)).aLaVista).toEqual(['Pensando', texto])
    expect((await cuenta(ui)).copias[0].source === antes).toBe(true)
  }
  expect((await (await letreros(ui)).tarjeta('a1')).text).toMatch(/Tarea 1.*Leyendo archivos/)
  await ui.unmount()
})

test('si dejan de caber se corren a su sitio nuevo, sin volverse luz', RATO, async ($, on) => {
  const { reloj, ui } = await conAgentes($, on, 5)
  expect((await letreros(ui)).aLaVista).toHaveLength(6)
  await empieza1($, 'a6')
  await $.agent.spawn({ prompt: 'x', description: 'La sexta', subagentType: 'x' } as any)
  const corren = (await cuenta(ui)).copias.filter((c: any) => c.source.includes('@keyframes va{'))
  expect(corren).toHaveLength(6)
  expect(corren.filter((c: any) => c.source.includes('@keyframes lu{'))).toHaveLength(1)
  expect((await letreros(ui)).aLaVista).toHaveLength(0)
  await reloj.advance(2_000)
  const v = await cuenta(ui)
  expect(v.copias).toHaveLength(6)
  expect(v.copias.some((c: any) => c.source.includes('@keyframes va{'))).toBe(false)
  await ui.unmount()
})

test('al juntarse todas vuelve a la normalidad', RATO, async ($, on) => {
  const { reloj, ui } = await conAgentes($, on, 8)
  for (let i = 1; i <= 8; i++) {
    await acaba1($, `a${i}`)
  }
  await reloj.advance(1_000)
  let v = await letreros(ui)
  expect(v.zonas).toHaveLength(0)
  expect(v.aLaVista).toHaveLength(0)
  expect(v.alto).toBe(108)
  // Y si se divide otra vez en pocas, otra vez con letreros.
  await $.command.run({ command: 'gatita', args: 'divide 2' } as any)
  await reloj.advance(2_500)
  v = await letreros(ui)
  expect(v.aLaVista).toEqual(['Pensando', 'Pensando', 'Pensando'])
  await reloj.advance(700)
  expect((await letreros(ui)).aLaVista).toContain('Leyendo')
  await ui.unmount()
})

test('esperando a la persona, el aviso sigue entero junto al botón', RATO, async ($, on) => {
  const { ui } = await conAgentes($, on, 2)
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  expect((await letreros(ui)).aLaVista).toContain('Esperando')
  const avisos: any[] = await ui.findAll({ type: 'Text', text: /¿Me das permiso\?/ })
  expect(avisos.some(t => t.props.bold)).toBe(true)
  await ui.unmount()
})

test('asomada, los letreros van dentro de la misma altura', RATO, async ($, on) => {
  const { ui } = await conAgentes($, on, 2)
  await $.command.run({ command: 'gatita', args: 'asomada' } as any)
  const v = await letreros(ui)
  expect(v.aLaVista).toHaveLength(3)
  expect(v.alto).toBe(128)
  await ui.unmount()
})

test('en la terminal lo dice en una línea', RATO, async ($, on) => {
  const { ui } = await conAgentes($, on, 2)
  await usa1($, 'a2', 'Grep')
  const terminal: any = await $.ui.mount({ ...BANDA, surface: 'terminal' })
  const linea: any = await terminal.find({ type: 'Text', text: /Tarea 1/ })
  expect(linea.text).toBe('Tarea 1: Pensando · Tarea 2: Buscando')
  expect(linea.props.wrap).toBe('truncate-end')
  await terminal.unmount()
  await ui.unmount()
})
