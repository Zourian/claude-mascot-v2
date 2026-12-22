import { expect, mock, test } from 'claude-code/testing'

const BANDA = {
  plugin: 'mascot-v2',
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 20,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const SUPERFICIES = ['terminal', 'desktop', 'vscode', 'mobile'] as const

const motor = (on: any) => {
  const reloj = mock.clock(on)
  mock.store(on)
  on('command.register', () => ({ value: { command: 'gatita' } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('session.state', (_: any, e: any) => ({ status: e.status }))
  on('turn.start', (_: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('ui.blit', () => ({ value: undefined }))
  on('prompt.edit', (_: any, e: any) => ({ text: e.text + e.inputText, cursor: 0 }))
  return reloj
}

const empieza = ($: any) =>
  $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

const monta = async ($: any) => {
  const ui: any = await $.ui.mount({ ...BANDA, surface: 'desktop' })
  const svg = async () => ((await ui.find({ type: 'Svg' })) as any)?.props
  return { ui, svg, alt: async (): Promise<string> => (await svg())?.alt }
}

const tecla = ($: any) =>
  $.prompt.edit({
    origin: { kind: 'composer' }, text: 'hol', cursor: 3, start: 3, end: 3, inputText: 'a',
  })

test('se dibuja en todas las superficies', async ($, on) => {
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

test('cada herramienta tiene su pose, y celebra al terminar', async ($, on) => {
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

test('teclea mientras la persona escribe y para cuando para', async ($, on) => {
  const reloj = motor(on)
  await empieza($)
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

test('camina, y si la interrumpen se queda donde iba', async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui, alt, svg } = await monta($)
  await $.command.run({ command: 'gatita', args: 'camina' } as any)
  expect(await alt()).toMatch(/caminando/)
  expect((await svg()).source.includes('@keyframes viaje')).toBe(true)
  await reloj.advance(3_000)
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  expect(await alt()).toMatch(/pensando/)
  // 3 s a 2 píxeles cada 36 ms son 166, más el margen de esa pose en el lienzo.
  const x = Number(/translate\((\d+) /.exec((await svg()).source)?.[1])
  expect(x > 167 && x < 178).toBe(true)
  await ui.unmount()
})

test('por su cuenta pasea y hace cosas; sin actividad, se duerme', async ($, on) => {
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

test('el botón da mimos por turnos y lleva la cuenta', async ($, on) => {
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

test('avisa cuando espera un permiso', async ($, on) => {
  motor(on)
  await empieza($)
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  const { ui, alt } = await monta($)
  expect(await alt()).toMatch(/permiso/)
  await ui.unmount()
})

test('/gatita la esconde, la asoma y la deja quieta', async ($, on) => {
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
