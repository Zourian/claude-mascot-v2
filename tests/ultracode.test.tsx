import { expect, mock, test } from 'claude-code/testing'

import { register } from '../hooks/register'
import { SALE_MS, svgUltra } from '../hooks/ultra'
import {
  acaba1, BANDA, conAncho, cuenta, empieza, empieza1, gatita, lanza, monta, motor, RATO,
  SUPERFICIES, tecla,
} from './ayuda'

const ALT = 'Ultracode'
const pide = async ($: any, args = 'ultra'): Promise<string> =>
  (await $.command.run({ command: 'gatita', args })).text
const turno = ($: any) => $.turn.start({ text: 'hola', turnId: 't1' })
const acaba = ($: any, reason = 'answer') =>
  $.turn.complete({ reason, turnId: 't1', answer: 'ok' })

let filas = 0
/** Una nota que el motor mete en la conversación. */
const nota = (name: string, agentId?: string) => ({
  message: {
    type: 'attachment', name, role: 'user', isMeta: true,
    content: [{ type: 'text', text: `texto de ${name}` }],
  },
  door: 'attachment', origin: { kind: 'engine' }, uuid: `fila-${++filas}`,
  ...(agentId === undefined ? {} : { agentId }),
}) as any
const mete = ($: any, name: string, agentId?: string) => $.session.append(nota(name, agentId))

/** Por dónde pasa el fondo: solo lo escrito, en orden. */
const fases = (on: any, falla = false): string[] => {
  const vistas: string[] = []
  on('state.set', (_: any, e: any, next: any) => {
    if (falla && e.key === 'porUltra') {
      return { deny: 'no se puede' }
    }
    if (e.key === 'ultra' && vistas.at(-1) !== e.value) {
      vistas.push(e.value)
    }
    return next(e)
  })
  return vistas
}

const fondo = async (ui: any) =>
  ((await ui.findAll({ type: 'Svg' })) as any[]).map(d => d.props).find(p => p.alt === ALT)

/** Con la banda montada, y cómo comprobar que el fondo se enciende y se apaga del todo. */
const prepara = async ($: any, on: any, falla = false) => {
  const reloj = motor(on)
  const vistas = fases(on, falla)
  await empieza($)
  const { ui } = await monta($)
  const hay = async () => (await fondo(ui)) !== undefined
  const seApaga = async () => {
    expect(vistas.at(-1)).toBe('sale')
    expect(await hay()).toBe(true)
    await reloj.advance(SALE_MS + 50)
    expect(vistas.at(-1)).toBe('no')
    expect(await hay()).toBe(false)
  }
  return { reloj, vistas, ui, hay, seApaga }
}

test('sin ultracode no hay nada morado, trabaje o no con agentes', RATO, async ($, on) => {
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  const { reloj, vistas, ui, hay } = await prepara($, on)
  await turno($)
  await mete($, 'todo_reminder')
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  await spawn()
  await empieza1($, 'a1')
  expect(await hay()).toBe(false)
  await acaba1($, 'a1')
  await acaba($)
  await reloj.advance(3_000)
  expect(await hay()).toBe(false)
  expect(vistas).toEqual([])
  await ui.unmount()
})

test('con el modo encendido dura entre turnos, hasta que se apaga', RATO, async ($, on) => {
  const { reloj, vistas, ui, hay, seApaga } = await prepara($, on)
  await mete($, 'ultra_effort_enter')
  expect(await hay()).toBe(true)
  await turno($)
  await acaba($)
  await $.session.state({ status: 'idle' })
  await reloj.advance(60_000)
  expect(await hay()).toBe(true)
  expect(vistas).toEqual(['si'])
  await mete($, 'ultra_effort_exit')
  await seApaga()
  await ui.unmount()
})

test('con la palabra clave dura ese turno, acabe como acabe', RATO, async ($, on) => {
  const { ui, hay, seApaga } = await prepara($, on)
  for (const como of ['answer', 'aborted', 'error']) {
    await mete($, 'workflow_keyword_request')
    await turno($)
    expect(await hay()).toBe(true)
    // El turno de un agente no es el de la conversación.
    await acaba1($, 'otro')
    expect(await hay()).toBe(true)
    await acaba($, como)
    await seApaga()
  }
  // Y si no se llega a saber que acabó, al quedar libre.
  await mete($, 'workflow_keyword_request')
  await $.session.state({ status: 'idle' })
  await seApaga()
  await ui.unmount()
})

test('las notas pasan intactas, y las de un agente no cuentan', RATO, async ($, on) => {
  const sesion = mock.session(on)
  const { vistas, ui, hay } = await prepara($, on)
  const mandadas = [
    nota('ultra_effort_enter', 'a1'), nota('workflow_keyword_request', 'a1'),
  ]
  for (const n of mandadas) {
    await $.session.append(n)
  }
  expect(vistas).toEqual([])
  expect(await hay()).toBe(false)
  mandadas.push(nota('ultra_effort_enter'), nota('ultra_effort_exit', 'a1'))
  for (const n of mandadas.slice(2)) {
    await $.session.append(n)
  }
  // Tampoco lo apaga la de un agente.
  expect(vistas).toEqual(['si'])
  expect(sesion.appended().map(f => f.message)).toEqual(mandadas.map(f => f.message))
  await ui.unmount()
})

test('se enciende con el ajuste, al arrancar o al cambiarlo', RATO, async ($, on) => {
  let ajuste: unknown = true
  on('settings.read', () => ({ value: { ultracode: ajuste } }) as any)
  on('command.run', { command: 'effort' }, () => ({ text: 'Ultracode off. Effort stays high' }))
  const { vistas, ui, hay, seApaga } = await prepara($, on)
  expect(await hay()).toBe(true)
  // Lo que se diga con /effort manda sobre un ajuste que no ha cambiado.
  await $.command.run({ command: 'effort', args: 'ultracode off' } as any)
  await seApaga()
  await turno($)
  await acaba($)
  expect(await hay()).toBe(false)
  ajuste = false
  await turno($)
  await acaba($)
  ajuste = true
  // Basta con empezar a escribir.
  await tecla($)
  await turno($)
  expect(vistas.at(-1)).toBe('si')
  ajuste = undefined
  await acaba($)
  await turno($)
  await seApaga()
  // Apagarlo quita también la muestra.
  await pide($)
  ajuste = false
  await turno($)
  await seApaga()
  await ui.unmount()
})

// El kit no sabe releer los ajustes como el motor, así que el gancho se prueba suelto.
test('cuando la app relee los ajustes los mira, y si los lee otro plugin no', async () => {
  let gancho: any
  register(((evento: string, ...resto: any[]) => {
    gancho = evento === 'settings.read' ? resto.at(-1) : gancho
    return { catch: () => {} }
  }) as any, {} as any)
  const esperas: number[] = []
  const $ = { clock: { after: (ms: number) => (esperas.push(ms), { cancel: () => {} }) } }
  const ajustes = { theme: 'dark' }
  const lee = (e: object, plugin: string) =>
    gancho($, { layers: [], ...e }, Object.assign(async () => ajustes, { origin: { plugin } }))
  expect(await lee({ source: 'policy' }, 'engine')).toBe(ajustes)
  expect(await lee({}, 'otro')).toBe(ajustes)
  expect(esperas).toEqual([])
  expect(await lee({}, 'engine')).toBe(ajustes)
  expect(esperas).toHaveLength(1)
})

test('/effort lo cambia en el acto, según lo que responda', RATO, async ($, on) => {
  let text: string | undefined
  on('command.run', { command: 'effort' }, () => ({ text }))
  const { ui, hay, seApaga } = await prepara($, on)
  const esfuerzo = async (args: string, responde?: string) => {
    text = responde
    expect(((await $.command.run({ command: 'effort', args } as any)) as any).text).toBe(responde)
  }
  await esfuerzo('ultracode', "Ultracode isn't available on Haiku")
  await esfuerzo('high', 'Set effort level to high')
  await esfuerzo('high')
  await esfuerzo('')
  expect(await hay()).toBe(false)
  await esfuerzo('ultracode', 'Ultracode on (this session only): workflows')
  expect(await hay()).toBe(true)
  // El nivel es aparte: con ultracode puede ser cualquiera.
  await esfuerzo('high', 'Set effort level to high')
  expect(await hay()).toBe(true)
  await esfuerzo('ultracode off', 'Ultracode off. Effort stays high')
  await seApaga()
  // Sin respuesta vale lo que se pidió.
  await esfuerzo('ultracode on')
  expect(await hay()).toBe(true)
  await esfuerzo('ultracode off')
  await seApaga()
  await ui.unmount()
})

test('con la herramienta Workflow, y luego con sus agentes', RATO, async ($, on) => {
  let hay: () => Promise<boolean>
  const durante: boolean[] = []
  on('tool.call', async () => {
    durante.push(await hay())
    if (durante.length === 2) {
      throw new Error('falla')
    }
    return { result: {} } as any
  })
  const spawn = lanza($, on)
  const banda = await prepara($, on)
  hay = banda.hay
  // También si la herramienta falla.
  for (let i = 0; i < 2; i++) {
    await $.tool.call({ tool: 'Workflow' } as any).catch(() => {})
    await banda.seApaga()
  }
  expect(durante).toEqual([true, true])
  // La de un agente no es la de Claude.
  await $.tool.call({ tool: 'Workflow', agentId: 'a9' } as any)
  expect(durante[2]).toBe(false)

  await spawn({ runId: 'r', agentIndex: 0 })
  await spawn({ runId: 'r', agentIndex: 1 })
  await empieza1($, 'a1')
  await empieza1($, 'a2')
  expect(await hay()).toBe(true)
  await acaba1($, 'a1')
  await banda.reloj.advance(2_000)
  expect(await hay()).toBe(true)
  await acaba1($, 'a2')
  await banda.seApaga()
  await banda.ui.unmount()
})

test('si vuelve a medio apagarse, se queda encendido', RATO, async ($, on) => {
  const { reloj, vistas, ui, hay, seApaga } = await prepara($, on)
  await mete($, 'ultra_effort_enter')
  await mete($, 'ultra_effort_exit')
  await reloj.advance(SALE_MS / 2)
  await mete($, 'ultra_effort_enter')
  await reloj.advance(SALE_MS * 3)
  expect(vistas).toEqual(['si', 'sale', 'si'])
  expect(await hay()).toBe(true)
  // Con dos motivos hacen falta los dos finales.
  await mete($, 'workflow_keyword_request')
  await mete($, 'ultra_effort_exit')
  expect(vistas.at(-1)).toBe('si')
  await acaba($)
  await seApaga()
  await ui.unmount()
})

test('/gatita ultra la enseña un rato, y la quita si se quedó puesta', RATO, async ($, on) => {
  const { reloj, ui, hay, seApaga } = await prepara($, on)
  await pide($)
  await reloj.advance(11_000)
  expect(await hay()).toBe(true)
  await reloj.advance(1_100)
  await seApaga()
  expect(await pide($)).toMatch(/muestra/)
  expect(await hay()).toBe(true)
  expect(await pide($)).toMatch(/quitada/)
  await seApaga()
  await mete($, 'ultra_effort_enter')
  expect(await pide($)).toMatch(/quitada/)
  await seApaga()
  // La demostración también lo pone, y no se quita a medias.
  await pide($, 'divide 2')
  expect(await hay()).toBe(true)
  expect(await pide($)).toMatch(/workflow en marcha/)
  expect(await hay()).toBe(true)
  await reloj.advance(12_000)
  expect(await hay()).toBe(false)
  expect(await pide($, 'nada')).toMatch(/ultra/)
  await ui.unmount()
})

test('al recargarse recuerda el modo; en otra sesión, no', RATO, async ($, on) => {
  on('session.end', (_: any, e: any) => ({ sessionId: e.sessionId }))
  const { reloj, vistas, ui, hay, seApaga } = await prepara($, on)
  const termina = (reason: string) =>
    $.session.end({ reason, sessionId: 's', resume: { id: 's' } } as any)
  // De la palabra y la prueba ya no hay quien avise.
  await pide($)
  await mete($, 'workflow_keyword_request')
  await empieza($)
  await seApaga()
  await mete($, 'ultra_effort_enter')
  await empieza($)
  await reloj.advance(5_000)
  expect(await hay()).toBe(true)
  // Recargarse a medio apagar no lo deja a medias.
  await mete($, 'ultra_effort_exit')
  await empieza($)
  await seApaga()
  for (const como of ['clear', 'resume']) {
    await mete($, 'ultra_effort_enter')
    await termina(como)
    await seApaga()
  }
  expect(vistas.at(-1)).toBe('no')
  await ui.unmount()
})

test('la línea va detrás de todo, por fuera, y sin mover ni recargar nada', RATO, async ($, on) => {
  const spawn = lanza($, on)
  const { reloj, ui } = await prepara($, on)
  await pide($, 'quieta')
  await reloj.advance(6_100)
  const mira = async () => {
    const dibujos: any[] = (await ui.findAll({ type: 'Svg' })).map((d: any) => d.props)
    const cajas: any[] = (await ui.findAll({ type: 'Box' })).map((c: any) => c.props)
    return { dibujos, cajas, otros: dibujos.filter(d => d.alt !== ALT) }
  }
  for (const agentes of [0, 2]) {
    for (let i = 1; i <= agentes; i++) {
      await spawn()
      await empieza1($, `a${i}`)
    }
    await reloj.advance(6_100)
    const sin = await mira()
    await pide($)
    const con = await mira()
    expect(con.dibujos[0].alt).toBe(ALT)
    expect(con.otros).toEqual(sin.otros)
    expect(con.cajas).toEqual(sin.cajas)
    // La app solo pinta por orden lo flotante: si lo demás no flotara, la línea lo taparía.
    const [raiz, capa, contenido] = con.cajas
    expect(raiz.position).toBeUndefined()
    expect(capa).toMatchObject({ position: 'absolute', left: -1, right: -1, top: -0.4, bottom: -0.4 })
    expect(contenido).toMatchObject({ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 })
    // El hueco es quien da el alto a la banda, y la línea sobresale 8 px por arriba y por abajo.
    const alto = Math.max(...con.otros.slice(0, -1).map(d => d.height))
    expect(con.otros.at(-1)).toMatchObject({ width: 1, height: alto })
    expect(con.dibujos[0].height).toBe(alto + 16)
    await pide($)
    await reloj.advance(SALE_MS + 50)
    expect(await mira()).toEqual(sin)
  }
  await ui.unmount()
})

test('no vuelve a empezar cuando cambia otra cosa, y quieta no se mueve', RATO, async ($, on) => {
  on('tool.call', () => ({ result: {} }) as any)
  const { reloj, ui } = await prepara($, on)
  await pide($)
  const { source } = await fondo(ui)
  expect(source).toBe(svgUltra({ fase: 'si', seMueve: true }))
  await turno($)
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  await ui.press({ key: 'mimo' })
  expect((await fondo(ui)).source).toBe(source)
  await acaba($)
  await reloj.advance(5_000)
  await ui.redraw(conAncho(60))
  expect((await fondo(ui)).source).toBe(source)
  await pide($, 'quieta')
  expect((await fondo(ui)).source).toBe(svgUltra({ fase: 'si', seMueve: false }))
  await pide($)
  expect((await fondo(ui)).source).toBe(svgUltra({ fase: 'sale', seMueve: false }))
  await ui.unmount()
})

test('en cada vista y superficie: solo donde se dibuja la gatita', RATO, async ($, on) => {
  const { ui, hay } = await prepara($, on)
  await pide($)
  const { height } = await fondo(ui)
  await pide($, 'asomada')
  expect((await fondo(ui)).height).toBe((await gatita(ui) as any).height + 16)
  expect((await fondo(ui)).height).not.toBe(height)
  await pide($, 'oculta')
  expect(await hay()).toBe(false)
  await pide($, 'completa')
  expect(await hay()).toBe(true)
  await ui.unmount()
  for (const surface of SUPERFICIES) {
    const otra: any = await $.ui.mount({ ...BANDA, surface })
    if (surface !== 'terminal') {
      expect(await fondo(otra)).toBeDefined()
    }
    await otra.unmount()
  }
})

test('si no se puede saber, la gatita sigue igual', RATO, async ($, on) => {
  on('settings.read', () => ({ deny: 'no se puede' }) as any)
  const { ui, hay } = await prepara($, on, true)
  await mete($, 'ultra_effort_enter')
  await turno($)
  await pide($)
  expect(await hay()).toBe(false)
  expect((await gatita(ui)).alt).toBe('Chica gato pensando')
  expect((await cuenta(ui)).copias).toHaveLength(0)
  await ui.unmount()
})
