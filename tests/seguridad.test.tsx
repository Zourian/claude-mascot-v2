import { expect, test } from 'claude-code/testing'

import { BANDA, empieza, empieza1, lanza, letreros, monta, motor, RATO, usa1 } from './ayuda'

const MALA =
  '\u001b]0;otro\u0007\u001b[2J\u001b[31mBorra\ntodo\u202eodartnoc\u200b <script>alert(1)</script> & '

for (const surface of ['terminal', 'desktop'] as const) {
  test(`una descripción con trampas sale en una línea corta y sin ellas (${surface})`, RATO, async ($, on) => {
    const reloj = motor(on)
    const spawn = lanza($, on)
    await empieza($)
    await spawn(undefined, MALA + 'x'.repeat(5_000))
    await empieza1($, 'a1')
    await reloj.advance(4_000)
    const ui: any = await $.ui.mount({ ...BANDA, surface } as any)
    const textos = ((await ui.findAll({ type: 'Text' })) as any[]).map(t => t.text as string)
    const suyo = textos.find(t => t.includes('Borra'))!
    expect(suyo).toMatch(/Borra todo odartnoc <script>/)
    expect(textos.filter(t => /[\p{Cc}\p{Cf}]/u.test(t))).toEqual([])
    expect(suyo.length < 160).toBe(true)
    // Lo que no es suyo nunca entra en un dibujo.
    const dibujos: any[] = await ui.findAll({ type: 'Svg' })
    expect(dibujos.some(d => /script|Borra/.test(d.props.source))).toBe(false)
    await ui.unmount()
  })
}

test('sin descripción, o con emojis, no se rompe', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  await empieza($)
  await spawn(undefined, null as any)
  await empieza1($, 'a1')
  await spawn(undefined, '🐱'.repeat(300))
  await empieza1($, 'a2')
  await reloj.advance(5_000)
  const { ui } = await monta($)
  const v = await letreros(ui)
  expect(v.zonas).toHaveLength(3)
  expect((await v.tarjeta('a1')).text).toBe('Pensando')
  expect((await v.tarjeta('a2')).text).toMatch(/^(🐱){119}…/u)
  await ui.unmount()
})

test('una herramienta con nombre raro no la rompe', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  const { ui, alt } = await monta($)
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  await spawn()
  await empieza1($, 'a1')
  for (const tool of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    await $.tool.call({ tool } as any)
    await reloj.advance(4_000)
    await usa1($, 'a1', tool)
    expect((await letreros(ui)).aLaVista).toContain('Usando algo')
  }
  expect(await alt()).toBeDefined()
  await ui.unmount()
})

test('si lo suyo falla, la herramienta de Claude se usa una vez y con su resultado', RATO, async ($, on) => {
  motor(on)
  let veces = 0
  let rota = false
  on('tool.call', () => { veces += 1; return { result: { dice: 'hecho' } } as any })
  on('state.set', (_: any, e: any, next: any) => (rota ? { deny: 'no se puede' } : next(e)))
  await empieza($)
  await $.turn.start({ text: 'hola', turnId: 't1' } as any)
  rota = true
  for (const tool of ['Bash', 'Workflow', 'Agent']) {
    veces = 0
    const sale: any = await $.tool.call({ tool, command: 'ls' } as any)
    expect(veces).toBe(1)
    expect(sale.result).toEqual({ dice: 'hecho' })
  }
})
