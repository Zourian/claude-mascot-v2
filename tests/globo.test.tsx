// El globo no la tapa ni se corta, quepa como quepa; y si no cabe, lo que dice va sobre el botón.
import { expect, test } from 'claude-code/testing'

import { ANCHO, ESCALA, globo, svg } from '../hooks/dibujo'
import type { Encuadre } from '../hooks/dibujo'
import { POSES } from '../hooks/sprites'
import type { Pose } from '../types'
import { conAncho, cuenta, empieza, empieza1, gatita, lanza, lee, monta, motor, RATO } from './ayuda'
import { proyecta } from './pelicula'

/** Todo lo que dice, entero y en corto. */
const TEXTOS: readonly (readonly [string, string?])[] = [
  ['¡Te quiero!'], ['¡Un abrazo!'], ['¡Ay, nya~!'], ['Mira esto'], ['¿Te ayudo?'], ['Nya~'],
  ['Un ratito de código', 'Programando'], ['¡Aquí estoy!', '¡Aquí!'], ['Administrando'],
  ['Planeando lo que sigue', 'Planeando'], ['Anotando los avances', 'Anotando'],
  ['Revisando los avances', 'Revisando'], ['¡Ánimo, equipo!', '¡Ánimo!'],
  ['Ejecutando un comando', 'Ejecutando'], ['Editando código', 'Editando'],
  ['Escribiendo un archivo', 'Escribiendo'], ['Editando un notebook', 'Editando'],
  ['Leyendo archivos', 'Leyendo'], ['Buscando archivos', 'Buscando'],
  ['Buscando en el código', 'Buscando'], ['Buscando en la web', 'En la web'],
  ['Leyendo una página', 'En la web'], ['¡Refuerzos!', 'Pide ayuda'], ['¡Ultracode!', '¡Ultracode!'],
  ['Dando instrucciones', 'Dirigiendo'], ['Usando un conector', 'Un conector'],
  ['Usando una herramienta', 'Usando algo'], ['Tac, tac, tac…', 'Tac, tac…'],
  ['¡Buenos días!', '¡Hola!'], ['¡Buenas tardes!', '¡Hola!'], ['¡Buenas noches!', '¡Hola!'],
  ['¿Me das permiso?', 'Esperando'], ['Te toca a ti', 'Esperando'], ['¡Listo!'],
  ['¡Ay! Ya paro', '¡Ya paro!'], ['Algo salió mal…', 'Algo falló'],
]
const VISTAS = ['completa', 'asomada'] as const
const PARADAS = (Object.keys(POSES) as Pose[]).filter(p => p !== 'camina')

/** Cuando la cola y el vaivén llegan a cada extremo, en ms: por los ritmos de `ESTILO`. */
const EXTREMOS = [0, 250, 700, 1_500, 2_150, 4_000]
const medidas = new Map<Pose, readonly [number, number]>()
/** Entre qué columnas del lienzo se la ve, con todo lo que se mueve. */
const ocupa = (pose: Pose): readonly [number, number] => {
  const ya = medidas.get(pose)
  if (ya) {
    return ya
  }
  // Las marcas de la lista van dentro de la tabla, y `proyecta` no las entiende.
  const source = svg({ pose, encuadre: 'completa', ancho: 200, x: 0 })
  const cuadro = proyecta(source.replace(/<path class="vb[^>]*>/g, ''))
  // Las teclas que saltan tampoco las cuenta: se miran aparte.
  const margen = Math.floor((ANCHO - POSES[pose][0]) / 2)
  const teclas = [...source.matchAll(/<path fill="#EF8C64" d="([^"]*)"/g)]
    .flatMap(([, d]) => [...d!.matchAll(/M(\d+) \d+h(\d+)/g)])
    .map(([, x, n]) => [margen + Number(x), margen + Number(x) + Number(n)] as const)
  let desde = Math.min(...teclas.map(t => t[0]))
  let hasta = Math.max(...teclas.map(t => t[1]))
  for (const t of EXTREMOS) {
    for (const [x] of cuadro(t).values()) {
      desde = Math.min(desde, x)
      hasta = Math.max(hasta, x + 1)
    }
  }
  medidas.set(pose, [desde, hasta])
  return [desde, hasta]
}

/** El globo dibujado, borde y pico incluidos, en píxeles CSS. */
const enDibujo = (source: string) => {
  const caja = /stroke-width="1.6" d="M(-?[\d.]+) 8H(-?[\d.]+)V/.exec(source)
  const pico = /<path fill="#EF916B" d="M(-?[\d.]+) 17h(-?4)v/.exec(source)
  if (!caja || !pico) {
    return null
  }
  const punta = Number(pico[1]) + Number(pico[2])
  return {
    desde: Math.min(Number(caja[1]) - 3.8, punta),
    hasta: Math.max(Number(caja[2]) + 3.8, punta),
    texto: /<text[^>]*>([^<]*)</.exec(source)![1]!,
  }
}

/** Lo que tiene de malo el globo de un dibujo; `figura` son sus columnas en el lienzo. */
const estorba = (
  source: string, { encuadre, ancho, x }: { encuadre: Encuadre; ancho: number; x: number },
  [desde, hasta]: readonly [number, number],
): string => {
  const g = enDibujo(source)
  const escala = ESCALA[encuadre]
  return (
    !g ? ''
    : g.desde < 0 || g.hasta > Math.round(ancho * escala) ? `se corta: ${g.desde} a ${g.hasta}`
    : g.desde < (x + hasta) * escala && g.hasta > (x + desde) * escala ? `la tapa: ${g.desde} a ${g.hasta}`
    : ''
  )
}

test('el globo ni la tapa ni se corta: todos los anchos, sitios, poses, vistas y textos', RATO, () => {
  const formas = { derecha: 0, izquierda: 0, corto: 0, nada: 0 }
  const malos = new Set<string>()
  for (const pose of PARADAS) {
    const figura = ocupa(pose)
    for (const encuadre of VISTAS) {
      for (let ancho = ANCHO + 4; ancho <= 620; ancho += 40) {
        for (let x = 0; x <= ancho - ANCHO; x += 29) {
          for (const [texto, corto = texto] of TEXTOS) {
            const e = { pose, encuadre, ancho, x, texto, corto }
            const g = globo(e)
            formas[!g ? 'nada' : g.texto !== texto ? 'corto' : g.aLaDerecha ? 'derecha' : 'izquierda']++
            const escala = ESCALA[encuadre]
            const [antes, luego] = [(x + figura[0]) * escala, (x + figura[1]) * escala]
            // El pico sobresale 4 px hacia ella; el borde, uno por fuera.
            const mal =
              !g ? ''
              : g.x - (g.aLaDerecha ? 4 : 1) < 0 || g.x + g.w + (g.aLaDerecha ? 1 : 4) > Math.round(ancho * escala) ? 'se corta'
              : g.aLaDerecha ? (g.x - 4 < luego ? 'la tapa' : '')
              : g.x + g.w + 4 > antes ? 'la tapa'
              : ''
            // Con sitio de sobra a un lado, lo dice entero; sin globo, ni en corto cabía.
            const lado = Math.max(antes, ancho * escala - luego)
            const largo = (t: string) => t.length * 7.1 + 22 + 25
            const callada = !g ? lado >= largo(corto) : g.texto !== texto && lado >= largo(texto)
            if (mal !== '' || callada) {
              malos.add(`${pose} ${encuadre} ${ancho} ${x} «${texto}»: ${mal || 'cabía mejor'}`)
            }
          }
        }
      }
    }
  }
  expect([...malos].slice(0, 5)).toEqual([])
  expect(Object.values(formas).every(n => n > 100)).toBe(true)
})

test('lo que se dibuja es lo que decide, y caminando no dice nada', RATO, () => {
  for (const pose of ['teclea', 'shy', 'hug', 'helper'] as const) {
    const figura = ocupa(pose)
    for (const encuadre of VISTAS) {
      for (const ancho of [100, 185, 300, 380, 600]) {
        for (let x = 0; x <= ancho - ANCHO; x += 40) {
          const e = { pose, encuadre, ancho, x, texto: 'Ejecutando un comando', corto: 'Ejecutando' }
          const source = svg(e)
          const donde = `${pose} ${encuadre} ${ancho} ${x}: `
          expect(donde + estorba(source, e, figura)).toBe(donde)
          expect(enDibujo(source)?.texto).toBe(globo(e)?.texto)
          expect(globo({ ...e, paseo: { hasta: 0 } })).toBe(null)
          expect(globo({ ...e, texto: '' })).toBe(null)
        }
      }
    }
  }
})

/** Parada a media banda, a 65 columnas: ni a un lado ni al otro cabe el texto entero. */
const aMedias = async ($: any, on: any) => {
  const reloj = motor(on)
  const spawn = lanza($, on)
  on('tool.call', () => ({ result: {} }) as any)
  await empieza($)
  const { ui } = await monta($)
  await ui.redraw(conAncho(65))
  await reloj.advance(6_100)
  await $.command.run({ command: 'gatita', args: 'camina' })
  await reloj.advance(2_400)
  expect((await gatita(ui)).alt).toBe('Chica gato caminando')
  expect((await cuenta(ui)).textos).toBe('')
  await $.turn.start({ text: 'hola', turnId: 't1' })
  return { reloj, ui, spawn }
}

test('en la banda estrecha, el globo de la laptop no le tapa la cabeza', RATO, async ($, on) => {
  const { reloj, ui } = await aMedias($, on)
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  const { alt, source } = await gatita(ui)
  const { x, tope } = lee(source)
  expect(x > 100 && x < 160).toBe(true)
  expect(alt).toBe('Chica gato escribiendo en una laptop: Ejecutando un comando')
  expect(estorba(source, { encuadre: 'completa', ancho: tope + ANCHO, x }, ocupa('teclea'))).toBe('')
  expect(enDibujo(source)?.texto).toBe('Ejecutando')
  expect((await cuenta(ui)).textos).toBe('')
  // Quieta, el globo no cambia de lado: el dibujo es el mismo.
  await reloj.advance(1_000)
  expect((await gatita(ui)).source).toBe(source)
  await ui.unmount()
})

test('si no cabe ni en corto, lo que dice va sobre el botón, sin ensanchar la columna', RATO, async ($, on) => {
  const { ui } = await aMedias($, on)
  await ui.redraw(conAncho(43))
  expect((await cuenta(ui)).textos).toBe('')
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  const { alt, source } = await gatita(ui)
  expect(enDibujo(source)).toBe(null)
  expect(alt).toMatch(/: Ejecutando un comando$/)
  // Entero no cabe en los 150 px del botón.
  const [dicho]: any[] = await ui.findAll({ type: 'Text' })
  expect(dicho.text).toBe('Ejecutando')
  expect(dicho.props.wrap).toBe('truncate-end')
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  expect((await cuenta(ui)).textos).toBe('¿Me das permiso?')
  // Con sitio, vuelve al globo.
  await ui.redraw(conAncho(100))
  expect(enDibujo((await gatita(ui)).source)?.texto).toBe('¿Me das permiso?')
  expect((await cuenta(ui)).textos).toBe('')
  await ui.unmount()
})

test('dividida no hay globo ni se repite el texto sobre el botón', RATO, async ($, on) => {
  const { reloj, ui, spawn } = await aMedias($, on)
  await spawn()
  await empieza1($, 'a1')
  await reloj.advance(5_000)
  await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  expect(enDibujo((await gatita(ui)).source)).toBe(null)
  expect((await cuenta(ui)).textos).not.toMatch(/Ejecutando.*Ejecutando/)
  await ui.unmount()
})
