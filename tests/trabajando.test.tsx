import { expect, test } from 'claude-code/testing'

import {
  acaba1, cuela, cuenta, empieza, empieza1, gatita, lanza, monta, motor, poses, RATO, recargado, usa1,
} from './ayuda'

const turno = ($: any) => $.turn.start({ text: 'hola', turnId: 't1' })
const acaba = ($: any) => $.turn.complete({ reason: 'answer', turnId: 't1', answer: 'ok' })
const pide = async ($: any, args: string): Promise<string> =>
  (await $.command.run({ command: 'gatita', args })).text

test('en un turno largo no pasea: se queda pensando', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui } = await monta($)
  await turno($)
  expect(await poses(reloj, ui, 300)).toEqual(['Chica gato pensando'])
  await ui.unmount()
})

test('tampoco pasea con una herramienta larga ni mientras espera a la persona', RATO, async ($, on) => {
  const reloj = motor(on)
  let banda: any
  let durante: string[] = []
  on('tool.call', async () => {
    durante = await poses(reloj, banda.ui, 60)
    return { result: {} } as any
  })
  await empieza($)
  banda = await monta($)
  await turno($)
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  expect(durante).toEqual(['Chica gato escribiendo en una laptop'])
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  expect(await poses(reloj, banda.ui, 60)).toEqual(['Chica gato mostrando una tablet'])
  await banda.ui.unmount()
})

test('si iba paseando cuando se lanza un agente, se para donde esté', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  await empieza($)
  const { ui } = await monta($)
  await pide($, 'camina')
  await reloj.advance(3_000)
  expect((await gatita(ui)).alt).toMatch(/caminando/)
  await spawn()
  await empieza1($, 'a1')
  const { alt, source } = await gatita(ui)
  expect(alt).toMatch(/repasando una lista/)
  // 3 s a 2 píxeles cada 36 ms son 166, más el margen de esa pose en el lienzo.
  const x = Number(/translate\((\d+) /.exec(source)?.[1])
  expect(x > 165 && x < 185).toBe(true)
  // Con el agente en marcha no pasea, aunque no haya turno en la conversación.
  const vistas = await poses(reloj, ui, 120)
  expect(vistas.includes('Chica gato caminando')).toBe(false)
  await acaba1($, 'a1')
  await reloj.advance(1_000)
  expect(await pide($, 'camina')).toMatch(/sale de paseo/)
  await ui.unmount()
})

test('si el turno empieza cuando iba a hacer algo por su cuenta, no lo hace', RATO, async ($, on) => {
  const reloj = motor(on)
  const { antesDe, salto } = cuela(on)
  await empieza($)
  const { ui } = await monta($)
  // Unas veces iba a pasear y otras a otra cosa, al azar: en doce rondas caben las dos.
  for (let ronda = 0; ronda < 12; ronda++) {
    await reloj.advance(6_100)
    antesDe(ronda % 2 ? 'lee vista' : 'escribe animo', () => turno($))
    for (let s = 0; s < 18 && !salto(); s++) {
      await reloj.advance(1_000)
    }
    expect(salto()).toBe(true)
    expect((await gatita(ui)).alt).toBe('Chica gato pensando')
    expect(await poses(reloj, ui, 2)).toEqual(['Chica gato pensando'])
    await acaba($)
  }
  await ui.unmount()
})

test('si le dan un mimo cuando iba a hacer algo por su cuenta, gana el mimo', RATO, async ($, on) => {
  const reloj = motor(on)
  const { antesDe, salto } = cuela(on)
  await empieza($)
  const { ui } = await monta($)
  for (let ronda = 0; ronda < 7; ronda++) {
    await reloj.advance(6_100)
    antesDe('escribe animo', () => ui.press({ key: 'mimo' }))
    for (let s = 0; s < 18 && !salto(); s++) {
      await reloj.advance(1_000)
    }
    expect((await gatita(ui)).alt).toMatch(/quiero|abrazo|Ay/)
  }
  await ui.unmount()
})

// Justo antes de que lea dónde está, y cuando ya lo tiene decidido y va a escribirlo.
const MOMENTOS = ['lee animo', 'escribe animo']

test('si se divide cuando iba a salir, no sale', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  const { antesDe, salto } = cuela(on)
  await empieza($)
  const { ui } = await monta($)
  for (const [i, momento] of MOMENTOS.entries()) {
    const id = `a${i + 1}`
    await spawn()
    antesDe(momento, () => empieza1($, id))
    expect(await pide($, 'camina')).toMatch(/trabajando/)
    expect(salto()).toBe(true)
    expect((await gatita(ui)).alt).not.toMatch(/caminando/)
    expect((await cuenta(ui)).copias).toHaveLength(1)
    await acaba1($, id)
    await reloj.advance(1_000)
  }
  await ui.unmount()
})

test('si empieza un turno cuando iba a salir, no sale', RATO, async ($, on) => {
  motor(on)
  const { antesDe, salto } = cuela(on)
  await empieza($)
  const { ui, alt } = await monta($)
  for (const momento of MOMENTOS) {
    antesDe(momento, () => turno($))
    expect(await pide($, 'camina')).toMatch(/trabajando/)
    expect(salto()).toBe(true)
    expect(await alt()).toBe('Chica gato pensando')
    await acaba($)
  }
  await ui.unmount()
})

test('al acabar el turno celebra, y vuelve a pasear', RATO, async ($, on) => {
  const reloj = motor(on)
  await empieza($)
  const { ui, alt } = await monta($)
  await turno($)
  await reloj.advance(60_000)
  await acaba($)
  expect(await alt()).toMatch(/Listo/)
  await reloj.advance(6_100)
  // Se duerme a los cinco minutos: hasta entonces le da tiempo a decidirse más de quince veces.
  let pasea = false
  for (let s = 0; s < 280 && !pasea; s++) {
    await reloj.advance(1_000)
    pasea = /caminando/.test(await alt())
  }
  expect(pasea).toBe(true)
  await ui.unmount()
})

test('/gatita camina, mientras trabaja, lo explica y no camina', RATO, async ($, on) => {
  const reloj = motor(on)
  let durante = ''
  on('tool.call', async () => {
    durante = await pide($, 'camina')
    return { result: {} } as any
  })
  await empieza($)
  const { ui, alt } = await monta($)
  await turno($)
  expect(await pide($, 'camina')).toMatch(/trabajando/)
  expect(await alt()).toBe('Chica gato pensando')
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  expect(durante).toMatch(/trabajando/)
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  expect(await pide($, 'camina')).toMatch(/trabajando/)
  expect(await alt()).toMatch(/permiso/)
  await $.session.state({ status: 'busy' })

  // Negarse no deja a medias lo que estuviera haciendo.
  await ui.press({ key: 'mimo' })
  await pide($, 'camina')
  await reloj.advance(5_000)
  expect(await alt()).toMatch(/corazón/)
  await reloj.advance(1_100)
  expect(await alt()).toBe('Chica gato pensando')

  await acaba($)
  expect(await pide($, 'camina')).toMatch(/sale de paseo/)
  expect(await alt()).toMatch(/caminando/)
  await ui.unmount()
})

const FLUJO = { runId: 'wf_1', agentIndex: 1 }

test('si se recarga con un workflow en marcha, sus copias siguen ahí', RATO, async ($, on) => {
  // Como el motor: los agentes de un workflow no salen en la lista.
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  const { ui } = await monta($)
  await $.session.state({ status: 'busy' })
  for (const id of ['a1', 'a2', 'a3']) {
    await spawn(FLUJO, `Tarea ${id}`)
    await empieza1($, id)
  }
  await reloj.advance(3_000)
  await usa1($, 'a2', 'Bash')
  await acaba1($, 'a1')
  await reloj.advance(3_000)
  const antes = (await cuenta(ui)).copias.map((c: any) => c.source)
  expect(antes).toHaveLength(2)

  await empieza($)
  await $.session.state({ status: 'busy' })
  // Las mismas, en su sitio y sin volver a dividirse.
  expect((await cuenta(ui)).copias.map((c: any) => c.source)).toEqual(antes)
  await reloj.advance(5_000)
  expect((await cuenta(ui)).copias).toHaveLength(2)
  // Y se siguen juntando cuando acaba cada una, también si acaba y llega otra.
  await acaba1($, 'a2')
  await reloj.advance(1_000)
  expect((await cuenta(ui)).copias).toHaveLength(1)
  await spawn(FLUJO, 'Tarea a4')
  await empieza1($, 'a4')
  await acaba1($, 'a3')
  await reloj.advance(3_000)
  expect((await cuenta(ui)).copias).toHaveLength(1)
  await acaba1($, 'a4')
  await reloj.advance(1_000)
  expect((await cuenta(ui)).copias).toHaveLength(0)
  await ui.unmount()
})

test('si al recargarse la sesión está libre, no vuelve ninguna copia', RATO, async ($, on) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  await empieza($)
  const { ui } = await monta($)
  await spawn(FLUJO)
  await empieza1($, 'a1')
  await reloj.advance(3_000)
  expect((await cuenta(ui)).copias).toHaveLength(1)
  // Lo que quedó de otro arranque: nadie dice que esté ocupada, y al rato lo está por otra cosa.
  await empieza($)
  expect((await cuenta(ui)).copias).toHaveLength(0)
  await reloj.advance(2_500)
  await $.session.state({ status: 'busy' })
  await reloj.advance(1_000)
  expect((await cuenta(ui)).copias).toHaveLength(0)
  await ui.unmount()
})

test('si se recarga con un agente de un workflow y otro normal, siguen los dos', RATO, async ($, on) => {
  const copia = (id: string, hueco: number, esUltra: boolean) => ({
    id, hueco, esUltra, tarea: `Tarea ${id}`, hace: 'Pensando', detalle: 'Pensando',
    pose: 'think', fase: 'aqui', origen: -1, nace: 0, retraso: 0,
  })
  recargado(on, {
    copias: { shape: 'copias-2', value: [copia('a1', 0, true), copia('a2', 1, false)] },
  })
  // El normal sale en la lista y se divide ya; del otro se sabe al ver que la sesión sigue ocupada.
  const reloj = motor(on, [{ id: 'a2', status: 'running', description: 'Tarea a2' }])
  await empieza($)
  const { ui } = await monta($)
  await $.session.state({ status: 'busy' })
  await reloj.advance(3_000)
  const { copias, textos } = await cuenta(ui)
  expect(copias).toHaveLength(2)
  // Cada una en su hueco.
  expect(new Set(copias.map((c: any) => c.source)).size).toBe(2)
  expect(textos).toMatch(/Ultracode · 2 agentes/)
  expect(textos).toMatch(/Tarea a1/)
  await acaba1($, 'a1')
  await reloj.advance(1_000)
  expect((await cuenta(ui)).copias).toHaveLength(1)
  await ui.unmount()
})
