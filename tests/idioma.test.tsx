import { expect, test } from 'claude-code/testing'

import { INGLES } from '../hooks/idioma'
import { BANDA, empieza, empieza1, lanza, motor, RATO, usa1 } from './ayuda'

const ordena = async ($: any, args: string): Promise<string> =>
  (await $.command.run({ command: 'gatita', args })).text

/** Todo lo que se lee en la banda: textos, botón, letreros y lo de los lectores de pantalla. */
const leido = async (ui: any): Promise<string[]> => {
  const dibujos: any[] = await ui.findAll({ type: 'Svg' })
  const textos: any[] = await ui.findAll({ type: 'Text' })
  const botones: any[] = await ui.findAll({ type: 'Button' })
  return [
    ...dibujos.map(d => d.props.alt as string),
    ...dibujos.flatMap(d =>
      [...d.props.source.matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1] as string)),
    ...textos.map(t => t.text as string),
    ...botones.map(b => b.props.label as string),
  ].filter(t => t !== '' && t !== undefined)
}

const ESPANOL = Object.keys(INGLES).filter(k => INGLES[k] !== k)
const PALABRAS = /\b(Chica|gato|Copia|Letreros|agentes?|Dar mimo|Administrando)\b|[¡¿]/
const enEspanol = (dichos: string[]) =>
  dichos.filter(d => PALABRAS.test(d) || d.split(/: | · |, /).some(p => ESPANOL.includes(p)))

const TODAS = [
  'Bash', 'PowerShell', 'Edit', 'Write', 'NotebookEdit', 'Read', 'Glob', 'Grep', 'WebSearch',
  'WebFetch', 'Agent', 'Workflow', 'SendMessage', 'mcp__algo', 'OtraCosa',
]

test('de entrada habla español, y al cambiar cambia en el acto', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const ui: any = await $.ui.mount({ ...BANDA, surface: 'desktop' })
  expect((await leido(ui)).join()).toMatch(/Chica gato.*Dar mimo/)
  expect(await ordena($, 'english')).toMatch(/speaks English/)
  const en = await leido(ui)
  expect(en.join()).toMatch(/Cat girl.*Pet · /)
  expect(enEspanol(en)).toEqual([])
  // Al arrancar otra vez se acuerda.
  await empieza($)
  await reloj.advance(7_000)
  expect(enEspanol(await leido(ui))).toEqual([])
  expect(await ordena($, 'español')).toMatch(/habla español/)
  expect((await leido(ui)).join()).toMatch(/Chica gato.*Dar mimo/)
  await empieza($)
  expect((await leido(ui)).join()).toMatch(/¡Buen.*Dar mimo/)
  await ui.unmount()
})

for (const surface of ['desktop', 'terminal'] as const) {
  test(`en inglés no se cuela nada en español (${surface})`, RATO, async ($, on) => {
    const reloj = motor(on)
    const spawn = lanza($, on)
    on('tool.call', () => ({ result: {} }) as any)
    await empieza($)
    await ordena($, 'english')
    const ui: any = await $.ui.mount({ ...BANDA, surface } as any)
    const mal = new Set<string>()
    const mira = async () => { for (const d of enEspanol(await leido(ui))) mal.add(d) }
    // Ratos libres, siesta incluida.
    for (let s = 0; s < 320; s += 4) {
      await reloj.advance(4_000)
      await mira()
    }
    await $.turn.start({ text: 'hola', turnId: 't1' } as any)
    await mira()
    for (const tool of TODAS) {
      await $.tool.call({ tool, file_path: 'a' } as any)
      await mira()
    }
    await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' } as any)
    await mira()
    await $.session.state({ status: 'busy' })
    await spawn({ runId: 'wf_1', agentIndex: 1 }, 'Buscando')
    await empieza1($, 'a1')
    for (const tool of TODAS) {
      await reloj.advance(3_000)
      await usa1($, 'a1', tool)
      await mira()
    }
    // Lo que encargó cada quien no se toca, aunque coincida con algo suyo.
    if (surface === 'desktop') {
      const zona: any = await ui.find({ key: 'mira-a1' })
      expect(zona.text).toMatch(/^Buscando/)
    }
    await $.turn.complete({ reason: 'answer', turnId: 't1', answer: 'ok' } as any)
    await $.session.state({ status: 'idle' })
    await mira()
    expect([...mal].filter(d => !d.startsWith('Buscando'))).toEqual([])
    // La demostración sí se traduce entera.
    mal.clear()
    await reloj.advance(5_000)
    expect(await ordena($, 'split 5')).toMatch(/5 agents/)
    await reloj.advance(4_000)
    await mira()
    expect([...mal]).toEqual([])
    await ui.unmount()
  })
}

test('las órdenes valen en los dos idiomas', RATO, async ($, on) => {
  motor(on)
  await empieza($)
  expect(await ordena($, 'hidden')).toBe(await ordena($, 'oculta'))
  expect(await ordena($, 'full')).toBe('Gatita completa.')
  await ordena($, 'inglés')
  expect(await ordena($, 'completa')).toBe('Full kitty.')
  expect(await ordena($, 'what')).toMatch(/^Use \/gatita full/)
  await ordena($, 'spanish')
  expect(await ordena($, 'what')).toMatch(/^Usa \/gatita completa/)
})
