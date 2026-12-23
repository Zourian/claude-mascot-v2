import { expect, test } from 'claude-code/testing'

import { recorrido, TRANCO } from '../hooks/dibujo'
import {
  acaba1, BANDA, cuenta, empieza, empieza1, lanza, monta, motor, RATO, SUPERFICIES, tecla, usa1,
} from './ayuda'

test('se dibuja en todas las superficies', RATO, async ($, on) => {
  motor(on)
  await empieza($)
  for (const surface of SUPERFICIES) {
    const ui = await $.ui.mount({ ...BANDA, surface })
    const tipo = surface === 'terminal' ? 'Raster' : 'Svg'
    expect(await ui.find({ type: tipo } as any)).toBeDefined()
    expect(await ui.find({ key: 'mimo' })).toBeDefined()
    await ui.unmount()
  }
})

test('cada herramienta tiene su pose, y celebra al terminar', RATO, async ($, on) => {
  const reloj = motor(on)
  let durante = ''
  let banda: any
  on('tool.call', async () => {
    durante = await banda.alt()
    return { result: {} } as any
  })
  await empieza($)
  banda = await monta($)
  expect(await banda.alt()).toMatch(/brazos abiertos/)

  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  expect(await banda.alt()).toMatch(/pensando/)
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  expect(durante).toMatch(/laptop: Ejecutando/)
  await $.tool.call({ tool: 'Read', file_path: 'a' } as any)
  expect(durante).toMatch(/tablet: Leyendo/)
  await reloj.advance(2_000)
  expect(await banda.alt()).toMatch(/pensando/)
  await $.turn.complete({ reason: 'answer', turnId: 't1', answer: 'ok' } as any)
  expect(await banda.alt()).toMatch(/corazón.*Listo/)
  await reloj.advance(6_100)
  expect(await banda.alt()).toMatch(/de pie/)
  await banda.ui.unmount()
})

test('teclea mientras la persona escribe y para cuando para', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  // Quieta no se le ocurre nada por su cuenta, que taparía lo que se mira aquí.
  await $.command.run({ command: 'gatita', args: 'quieta' } as any)
  await reloj.advance(6_100)
  const { ui, alt } = await monta($)
  await tecla($)
  await reloj.advance(100)
  expect(await alt()).toMatch(/laptop/)
  await reloj.advance(2_000)
  await tecla($)
  await reloj.advance(2_000)
  expect(await alt()).toMatch(/laptop/)
  await reloj.advance(1_000)
  expect(await alt()).toMatch(/de pie/)
  await ui.unmount()
})

test('camina, y si la interrumpen se queda donde iba', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui, alt, svg } = await monta($)
  await $.command.run({ command: 'gatita', args: 'camina' } as any)
  expect(await alt()).toMatch(/caminando/)
  expect((await svg()).source.includes('@keyframes viaje')).toBe(true)
  await reloj.advance(3_000)
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  expect(await alt()).toMatch(/pensando/)
  // Lo que lleva andado en 3 s, más el margen de esa pose en el lienzo.
  const va = recorrido(20 * TRANCO, 3_000)
  const x = Number(/translate\((\d+) /.exec((await svg()).source)?.[1])
  expect(va > 120 && x > va && x < va + 12).toBe(true)
  await ui.unmount()
})

test('por su cuenta pasea y hace cosas; sin actividad, se duerme', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui, alt } = await monta($)
  const vistas = new Set<string>()
  for (let s = 0; s < 280; s++) {
    await reloj.advance(1_000)
    vistas.add((await alt()).split(':')[0]!)
  }
  expect(vistas.has('Chica gato caminando')).toBe(true)
  expect(vistas.size > 3).toBe(true)
  await reloj.advance(30_000)
  expect(await alt()).toMatch(/dormida/)
  await reloj.advance(60_000)
  expect(await alt()).toMatch(/dormida/)
  await ui.unmount()
})

test('el botón da mimos por turnos y lleva la cuenta', RATO, async ($, on) => {
  motor(on)
  await empieza($)
  const { ui, alt } = await monta($)
  for (const espera of [/corazón/, /brazos abiertos/, /mejillas/]) {
    await ui.press({ key: 'mimo' })
    expect(await alt()).toMatch(espera)
  }
  expect((await ui.find({ key: 'mimo' }))?.props.label).toMatch(/3/)
  await ui.unmount()
})

test('avisa cuando espera un permiso', RATO, async ($, on) => {
  motor(on)
  await empieza($)
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  const { ui, alt } = await monta($)
  expect(await alt()).toMatch(/permiso/)
  await ui.unmount()
})

test('al darle permiso vuelve a lo que hacía', RATO, async ($, on) => {
  const reloj = motor(on)
  let banda: any
  const vistas: string[] = []
  on('tool.call', async () => {
    await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
    vistas.push(await banda.alt())
    await $.session.state({ status: 'busy' })
    await reloj.advance(30_000)
    vistas.push(await banda.alt())
    return { result: {} } as any
  })
  await empieza($)
  banda = await monta($)
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  expect(vistas[0]).toMatch(/permiso/)
  expect(vistas[1]).toMatch(/laptop: Ejecutando un comando/)
  // Y al acabar la herramienta, piensa.
  await reloj.advance(2_000)
  expect(await banda.alt()).toMatch(/pensando/)
  await banda.ui.unmount()
})

test('/gatita la esconde, la asoma y la deja quieta', RATO, async ($, on) => {
  motor(on)
  await empieza($)
  const corre = (args: string) => $.command.run({ command: 'gatita', args } as any)
  await corre('oculta')
  const { ui, svg } = await monta($)
  expect(await svg()).toBeUndefined()
  await corre('asomada')
  expect((await svg()).height).toBe(128)
  await corre('quieta')
  expect((await svg()).source.includes('@keyframes')).toBe(false)
  await ui.unmount()
})

test('con ultracode hay una copia por agente, y se juntan al acabar', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  await empieza($)
  await reloj.advance(6_100)
  const { ui } = await monta($)
  expect((await cuenta(ui)).copias).toHaveLength(0)

  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  for (let i = 1; i <= 3; i++) {
    await spawn({ runId: 'wf_1', agentIndex: i })
    await empieza1($, `a${i}`)
  }
  let v = await cuenta(ui)
  expect(v.copias).toHaveLength(3)
  expect(v.textos).toMatch(/Ultracode · 3 agentes/)
  expect(v.copias.every((c: any) => c.source.includes('@keyframes va{'))).toBe(true)

  // Ya en su sitio, el dibujo no repite la división.
  await reloj.advance(2_500)
  v = await cuenta(ui)
  expect(v.copias.some((c: any) => c.source.includes('@keyframes va{'))).toBe(false)

  await acaba1($, 'a2')
  v = await cuenta(ui)
  expect(v.copias).toHaveLength(3)
  expect(v.textos).toMatch(/2 agentes/)
  await reloj.advance(1_000)
  expect((await cuenta(ui)).copias).toHaveLength(2)

  await acaba1($, 'a1')
  await acaba1($, 'a3')
  await reloj.advance(1_000)
  v = await cuenta(ui)
  expect(v.copias).toHaveLength(0)
  expect(v.textos).toBe('')
  await ui.unmount()
})

test('da igual si el turno del agente empieza antes de saber que se lanzó', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  await empieza($)
  const { ui } = await monta($)
  await empieza1($, 'a1')
  expect((await cuenta(ui)).copias).toHaveLength(0)
  await spawn()
  const v = await cuenta(ui)
  expect(v.copias).toHaveLength(1)
  expect(v.textos).toMatch(/1 agente/)
  expect(/Ultracode/.test(v.textos)).toBe(false)
  // Una tarea interna, que nadie lanzó ni está en la lista, no cuenta.
  await empieza1($, 'compacta')
  expect((await cuenta(ui)).copias).toHaveLength(1)
  await reloj.advance(100)
  await ui.unmount()
})

test('cada copia hace lo que hace su agente', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  const { ui } = await monta($)
  await spawn()
  await empieza1($, 'a1')
  await reloj.advance(1_000)
  expect((await cuenta(ui)).copias[0].alt).toMatch(/pensando/)
  await $.tool.call({ tool: 'Edit', file_path: 'a', agentId: 'a1' } as any)
  await reloj.advance(10)
  expect((await cuenta(ui)).copias[0].alt).toMatch(/laptop/)
  await ui.unmount()
})

test('si el agente cambia pronto de herramienta, su copia acaba en la pose de la última', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  const { ui } = await monta($)
  const pose = async () => (await cuenta(ui)).copias[0].alt
  await spawn()
  await empieza1($, 'a1')
  await reloj.advance(1_000)
  await usa1($, 'a1', 'Read')
  await reloj.advance(500)
  await usa1($, 'a1', 'Bash')
  // No cambia dos veces seguidas: espera un poco.
  await reloj.advance(500)
  expect(await pose()).toMatch(/tablet/)
  await reloj.advance(2_000)
  expect(await pose()).toMatch(/laptop/)
  // Si vuelve a la de antes mientras espera, ya no cambia.
  await usa1($, 'a1', 'Read')
  await usa1($, 'a1', 'Bash')
  await reloj.advance(10_000)
  expect(await pose()).toMatch(/laptop/)
  await ui.unmount()
})

test('si la herramienta empieza antes de que llegue la copia, se pone con ella al llegar', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  const { ui } = await monta($)
  await spawn()
  await empieza1($, 'a1')
  await usa1($, 'a1', 'Bash')
  await reloj.advance(3_000)
  expect((await cuenta(ui)).copias[0].alt).toMatch(/laptop/)
  await ui.unmount()
})

test('la que no cabía sale haciendo lo que hace su agente', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  const { ui } = await monta($)
  for (let i = 1; i <= 16; i++) {
    await spawn()
    await empieza1($, `a${i}`)
  }
  await reloj.advance(5_000)
  for (let i = 1; i <= 16; i++) {
    await usa1($, `a${i}`, 'Bash')
  }
  await reloj.advance(5_000)
  await acaba1($, 'a1')
  await reloj.advance(3_000)
  const { copias } = await cuenta(ui)
  expect(copias).toHaveLength(8)
  expect(copias.map(c => c.alt).filter(alt => !/laptop/.test(alt))).toEqual([])
  await ui.unmount()
})

test('con muchos agentes dibuja las que caben y dice cuántos son', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  await empieza($)
  const { ui } = await monta($)
  for (let i = 1; i <= 16; i++) {
    await spawn({ runId: 'wf_1', agentIndex: i })
    await empieza1($, `a${i}`)
  }
  await reloj.advance(3_000)
  let v = await cuenta(ui)
  expect(v.copias).toHaveLength(8)
  expect(v.textos).toMatch(/16 agentes/)
  // Al acabar una, otra de las que no cabían ocupa su hueco.
  await acaba1($, 'a1')
  await reloj.advance(3_000)
  v = await cuenta(ui)
  expect(v.copias).toHaveLength(8)
  expect(v.textos).toMatch(/15 agentes/)
  // Si la sesión queda libre no hay agentes, aunque no se haya visto su final.
  await $.session.state({ status: 'idle' })
  await reloj.advance(3_000)
  expect((await cuenta(ui)).copias).toHaveLength(0)
  await ui.unmount()
})

test('/gatita divide la muestra dividida en todas las superficies', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  await $.command.run({ command: 'gatita', args: 'divide 3' } as any)
  for (const surface of SUPERFICIES) {
    const ui: any = await $.ui.mount({ ...BANDA, surface })
    const v = surface === 'terminal' ? undefined : await cuenta(ui)
    expect(v?.copias.length ?? 3).toBe(3)
    expect(await ui.find({ type: 'Text', text: /3 agentes/ })).toBeDefined()
    await ui.unmount()
  }
  const camina: any = await $.command.run({ command: 'gatita', args: 'camina' } as any)
  expect(camina.text).toMatch(/dividida/)
  const { ui } = await monta($)
  await reloj.advance(12_000)
  expect((await cuenta(ui)).copias).toHaveLength(0)
  await ui.unmount()
})

test('/gatita divide con menos que antes: las que sobran se juntan', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui } = await monta($)
  const divide = (n: number) => $.command.run({ command: 'gatita', args: `divide ${n}` } as any)
  await divide(5)
  await reloj.advance(3_000)
  await divide(2)
  await reloj.advance(2_000)
  expect((await cuenta(ui)).copias).toHaveLength(2)
  await reloj.advance(12_000)
  expect((await cuenta(ui)).copias).toHaveLength(0)
  await ui.unmount()
})

test('si otra sesión también le da mimos, la cuenta no vuelve atrás', RATO, async ($, on) => {
  const guardado = new Map<string, unknown>([['mimos', 5]])
  // El almacén es un archivo de todas las sesiones: aquí se puede tocar desde fuera.
  motor((evento: string, ...resto: any[]) =>
    evento.startsWith('store.') ? { catch: () => {} } : on(evento as any, ...(resto as [any])))
  on('store.get', (_: any, e: any) => ({ value: guardado.get(e.key) }))
  on('store.set', (_: any, e: any) => {
    guardado.set(e.key, e.value)
    return { value: undefined }
  })
  await empieza($)
  guardado.set('mimos', 9)
  await $.command.run({ command: 'gatita', args: 'mimo' } as any)
  expect(guardado.get('mimos')).toBe(10)
})
