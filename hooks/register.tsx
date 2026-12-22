import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Animo, Gesto, Pose, Vista } from '../types'
import { ALTO, ANCHO, AVANCE, CELDAS, CUADRO_MS, ESCALA, TRANCO, celdas, svg } from './dibujo'

const CALMA: Animo = {
  estado: 'calma',
  tarea: 'helper',
  detalle: '',
  gesto: null,
  escribe: false,
  dormida: false,
  x: 0,
  volteada: false,
  paseo: null,
}

const animo = atom({ plugin: 'mascot-v2', key: 'animo' } as const, CALMA, {
  shape: 'animo-2',
})
const mimos = atom({ plugin: 'mascot-v2', key: 'mimos' } as const, 0)
const vista = atom({ plugin: 'mascot-v2', key: 'vista' } as const, 'completa')
const seMueve = atom({ plugin: 'mascot-v2', key: 'seMueve' } as const, true)

const GESTO_MS = 6_000
const SUENO_MS = 5 * 60_000
// Entre dos herramientas seguidas no vuelve a «pensando»: la pose no parpadea.
const SOSIEGO_MS = 1_500
// Sigue tecleando un momento tras la última tecla de la persona.
const TECLEO_MS = 2_500
const TIC_MS = 250

// Los mismos tres mimos del widget, por turnos.
const MIMOS: readonly Gesto[] = [
  { pose: 'heart', texto: '¡Te quiero!' },
  { pose: 'hug', texto: '¡Un abrazo!' },
  { pose: 'shy', texto: '¡Ay, nya~!' },
]

// Lo que se le ocurre sola cuando no hay nada que hacer, además de pasear.
const OCURRENCIAS: readonly Gesto[] = [
  { pose: 'think', texto: '' },
  { pose: 'helper', texto: 'Mira esto' },
  { pose: 'helper', texto: '¿Te ayudo?' },
  { pose: 'teclea', texto: 'Un ratito de código' },
  { pose: 'hug', texto: '¡Aquí estoy!' },
  { pose: 'shy', texto: 'Nya~' },
]

const TAREAS: Readonly<Record<string, Gesto>> = {
  Bash: { pose: 'teclea', texto: 'Ejecutando un comando' },
  PowerShell: { pose: 'teclea', texto: 'Ejecutando un comando' },
  Edit: { pose: 'teclea', texto: 'Editando código' },
  Write: { pose: 'teclea', texto: 'Escribiendo un archivo' },
  NotebookEdit: { pose: 'teclea', texto: 'Editando un notebook' },
  Read: { pose: 'helper', texto: 'Leyendo archivos' },
  Glob: { pose: 'helper', texto: 'Buscando archivos' },
  Grep: { pose: 'helper', texto: 'Buscando en el código' },
  WebSearch: { pose: 'helper', texto: 'Buscando en la web' },
  WebFetch: { pose: 'helper', texto: 'Leyendo una página' },
  Agent: { pose: 'hug', texto: '¡Refuerzos!' },
}

const tareaDe = (herramienta: string): Gesto =>
  TAREAS[herramienta] ??
  (herramienta.startsWith('mcp__') ?
    { pose: 'helper', texto: 'Usando un conector' }
  : { pose: 'helper', texto: 'Usando una herramienta' })

const saludo = (hora: number) =>
  hora >= 5 && hora < 12 ? '¡Buenos días!'
  : hora >= 12 && hora < 19 ? '¡Buenas tardes!'
  : '¡Buenas noches!'

const escena = (a: Animo): Gesto =>
  a.gesto ? a.gesto
  : a.estado === 'espera' ? { pose: 'helper', texto: a.detalle }
  : a.estado === 'trabaja' ? { pose: a.tarea, texto: a.detalle }
  : a.estado === 'piensa' ? { pose: 'think', texto: '' }
  : a.escribe ? { pose: 'teclea', texto: 'Tac, tac, tac…' }
  : a.dormida ? { pose: 'sleep', texto: '' }
  : { pose: 'idle', texto: '' }

const ALT: Readonly<Record<Pose, string>> = {
  idle: 'Chica gato de pie, sonriendo',
  camina: 'Chica gato caminando',
  teclea: 'Chica gato escribiendo en una laptop',
  helper: 'Chica gato mostrando una tablet',
  think: 'Chica gato pensando',
  sleep: 'Chica gato dormida abrazando una almohada',
  heart: 'Chica gato haciendo un corazón con las manos',
  hug: 'Chica gato con los brazos abiertos',
  shy: 'Chica gato con las manos en las mejillas',
}

let finGesto: Timer | undefined
let siesta: Timer | undefined
let sosiego: Timer | undefined
let finTecleo: Timer | undefined
let vida: Timer | undefined
let reloj: Timer | undefined
let enCurso = 0
let tecleando = false
let paso = 0
/** Hasta dónde puede ir, en píxeles del sprite; lo mide cada dibujo. */
let tope = 0

/** Dónde va en este instante, a media caminata incluida. */
const donde = (a: Animo, ahora: number): number => {
  if (a.paseo === null) {
    return a.x
  }
  const parte = Math.min(1, Math.max(0, (ahora - a.paseo.desde) / a.paseo.ms))
  return Math.round(a.x + (a.paseo.hasta - a.x) * parte)
}

/** Cambia lo que hace; si iba caminando, se detiene donde esté. */
const cambia = async ($: EngineInterface, cambio: (a: Animo) => Partial<Animo>) => {
  const ahora = await $.clock.now()
  await update($, animo, (a): Animo => {
    const quieta: Animo =
      a.paseo ? { ...a, x: donde(a, ahora), paseo: null, gesto: null } : a
    return { ...quieta, ...cambio(quieta) }
  })
}

const aDormirLuego = ($: EngineInterface) => {
  siesta?.cancel()
  siesta = $.clock.after(SUENO_MS, () => {
    void cambia($, () => ({ dormida: true, gesto: null }))
  })
}

const gesto = async ($: EngineInterface, que: Gesto, ms = GESTO_MS) => {
  finGesto?.cancel()
  await cambia($, () => ({ gesto: que, dormida: false }))
  finGesto = $.clock.after(ms, () => void cambia($, () => ({ gesto: null })))
}

const camina = async ($: EngineInterface, destino: number) => {
  finGesto?.cancel()
  const desde = await $.clock.now()
  let ms = 0
  await cambia($, a => {
    // Pasos enteros: termina con los pies juntos, como la pose de pie.
    const pasos = Math.floor(Math.abs(destino - a.x) / TRANCO)
    const tramo = pasos * TRANCO
    ms = (tramo / AVANCE) * CUADRO_MS
    return tramo === 0 ?
        {}
      : {
          gesto: { pose: 'camina', texto: '' },
          paseo: { hasta: a.x + (destino > a.x ? tramo : -tramo), ms, desde },
          volteada: destino > a.x,
        }
  })
  finGesto = $.clock.after(ms, () => void cambia($, () => ({ gesto: null })))
}

/** Algo por su cuenta: pasear, sobre todo, o una ocurrencia. */
const vive = async ($: EngineInterface) => {
  const a = await read($, animo)
  const estaOcupada =
    a.gesto !== null ||
    a.dormida ||
    a.escribe ||
    a.estado === 'trabaja' ||
    a.estado === 'espera'
  const puede = (await read($, seMueve)) && (await read($, vista)) !== 'oculta'
  if (!estaOcupada && puede) {
    const pasea = a.estado === 'piensa' || Math.random() < 0.6
    if (pasea && tope >= 60) {
      // Pensando da vueltas cortas; en calma cruza la barra.
      const corto = a.estado === 'piensa'
      const tramo = corto ? 60 + Math.random() * 60 : 80 + Math.random() * tope * 0.6
      const sentido = a.x > tope / 2 ? -1 : 1
      const hasta = Math.round(a.x + sentido * tramo)
      await camina($, Math.min(tope, Math.max(0, hasta)))
    } else if (a.estado === 'calma') {
      const cual = Math.floor(Math.random() * OCURRENCIAS.length)
      await gesto($, OCURRENCIAS[cual]!, 5_000)
    }
  }
  viveLuego($)
}

function viveLuego($: EngineInterface) {
  vida?.cancel()
  vida = $.clock.after(8_000 + Math.random() * 9_000, () => void vive($))
}

/** Solo sabe que hubo una tecla: el texto de la barra no se lee. */
const tecla = async ($: EngineInterface) => {
  finTecleo?.cancel()
  finTecleo = $.clock.after(TECLEO_MS, () => {
    tecleando = false
    void cambia($, () => ({ escribe: false }))
  })
  if (!tecleando) {
    tecleando = true
    await cambia($, a => ({
      escribe: true,
      dormida: false,
      // Lo suyo puede esperar; un mimo o un «¡Listo!» durante el turno, no estorba.
      gesto: a.estado === 'calma' ? null : a.gesto,
    }))
    aDormirLuego($)
  }
}

const mima = async ($: EngineInterface) => {
  const n = await read($, mimos)
  await update($, mimos, () => n + 1)
  await gesto($, MIMOS[n % MIMOS.length]!)
  aDormirLuego($)
  await $.store.set('mimos', n + 1)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const empezo = await next(e)
    await $.command.register({
      name: 'gatita',
      description:
        'La gatita: completa, asomada, oculta, quieta, animada, camina o mimo',
      argumentHint: '[completa|asomada|oculta|quieta|animada|camina|mimo]',
      immediate: true,
    })
    const guardados = await $.store.get('mimos')
    const guardada = await $.store.get('vista')
    const animada = await $.store.get('seMueve')
    await update($, mimos, () => (typeof guardados === 'number' ? guardados : 0))
    await update($, vista, () =>
      guardada === 'asomada' || guardada === 'oculta' ? guardada : 'completa',
    )
    await update($, seMueve, () => animada !== false)
    await update($, animo, (a): Animo => ({ ...CALMA, x: a.x }))
    const hora = new Date(await $.clock.now()).getHours()
    await gesto($, { pose: 'hug', texto: saludo(hora) })
    aDormirLuego($)
    viveLuego($)

    return empezo
  })

  on('prompt.edit', ($, e, next) => {
    // Un movimiento del cursor también llega aquí, y no es escribir.
    if (e.inputText !== '' || e.end > e.start) {
      void tecla($)
    }

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      siesta?.cancel()
      finGesto?.cancel()
      enCurso = 0
      await cambia($, () => ({
        estado: 'piensa',
        detalle: '',
        gesto: null,
        escribe: false,
        dormida: false,
      }))
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.agentId !== undefined) {
      return next(e)
    }
    sosiego?.cancel()
    enCurso += 1
    const { pose, texto } = tareaDe(String(e.tool))
    await cambia($, () => ({ estado: 'trabaja', tarea: pose, detalle: texto }))
    try {
      return await next(e)
    } finally {
      enCurso = Math.max(0, enCurso - 1)
      if (enCurso === 0) {
        sosiego?.cancel()
        sosiego = $.clock.after(SOSIEGO_MS, () => {
          void cambia($, a =>
            a.estado === 'trabaja' ? { estado: 'piensa', detalle: '' } : {},
          )
        })
      }
    }
  })

  // Un permiso o una pregunta pendientes: la gatita avisa de que toca responder.
  on('session.state', async ($, e, next) => {
    if (e.status === 'waiting') {
      finGesto?.cancel()
      const detalle =
        e.waitingFor === 'permission prompt' ? '¿Me das permiso?' : 'Te toca a ti'
      await cambia($, () => ({
        estado: 'espera',
        detalle,
        gesto: null,
        dormida: false,
      }))
    } else {
      const { estado } = await read($, animo)
      if (e.status === 'idle' && estado !== 'calma') {
        await cambia($, () => ({ estado: 'calma', detalle: '' }))
      } else if (e.status === 'busy' && estado === 'espera') {
        await cambia($, () => ({ estado: 'piensa', detalle: '' }))
      }
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      sosiego?.cancel()
      enCurso = 0
      await cambia($, () => ({ estado: 'calma', detalle: '' }))
      await gesto(
        $,
        e.reason === 'answer' ? { pose: 'heart', texto: '¡Listo!' }
        : e.reason === 'aborted' ? { pose: 'shy', texto: '¡Ay! Ya paro' }
        : { pose: 'shy', texto: 'Algo salió mal…' },
      )
      aDormirLuego($)
      viveLuego($)
    }

    return next(e)
  })

  on('command.run', { command: 'gatita' }, async ($, e) => {
    const orden = e.args.trim().toLowerCase()
    const pon = async (v: Vista) => {
      await update($, vista, () => v)
      await $.store.set('vista', v)
    }

    switch (orden) {
      case 'completa':
      case 'asomada':
        await pon(orden)
        return { text: `Gatita ${orden}.` }
      case 'oculta':
        await pon('oculta')
        return { text: 'Gatita escondida. Vuelve con /gatita.' }
      case 'quieta':
      case 'animada':
        await update($, seMueve, () => orden === 'animada')
        await $.store.set('seMueve', orden === 'animada')
        return { text: `Gatita ${orden}.` }
      case 'camina': {
        const { x } = await read($, animo)
        await camina($, x > tope / 2 ? 0 : tope)
        return { text: 'La gatita sale de paseo.' }
      }
      case 'mimo':
        await mima($)
        return { text: '♥' }
      case '':
        await pon((await read($, vista)) === 'oculta' ? 'completa' : 'oculta')
        return {
          text:
            (await read($, vista)) === 'oculta' ?
              'Gatita escondida. Vuelve con /gatita.'
            : 'Aquí está la gatita.',
        }
      default:
        return {
          text: 'Usa /gatita completa, asomada, oculta, quieta, animada, camina o mimo.',
        }
    }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const modo = await read($, vista)
    if (e.props.hasSurvey || modo === 'oculta') {
      reloj?.cancel()
      reloj = undefined
      return next(e)
    }

    const a = await read($, animo)
    const cuantos = await read($, mimos)
    const mueve = await read($, seMueve)
    const { pose, texto } = escena(a)
    const boton = `♥ Dar mimo · ${cuantos}`

    if (e.surface === 'terminal') {
      const { Box, Button, Raster, Text } = $.ui.resolve(e)
      const total = Math.min(300, e.props.bodyColumns - 24)
      const cabe = e.props.maxRows >= CELDAS.filas + 1 && total >= CELDAS.columnas
      tope = Math.max(0, total - CELDAS.columnas) * 3
      const cuadro = (ahora: number) =>
        celdas(
          pose,
          mueve ? paso >> 1 : 0,
          total,
          Math.min(total - CELDAS.columnas, Math.round(donde(a, ahora) / 3)),
        )

      reloj?.cancel()
      reloj = undefined
      let ahora = await $.clock.now()
      if (cabe && mueve && !e.props.isCollapsed) {
        const { requestId } = e
        reloj = $.clock.every(TIC_MS, () => {
          paso += 1
          ahora += TIC_MS
          // El dibujo puede haberse ido entre dos pasos: el siguiente render lo repone.
          $.ui
            .blit({ requestId, key: 'gatita', cells: cuadro(ahora) })
            .catch(() => {})
        })
      }

      return (
        <Box flexDirection="column">
          {texto !== '' && <Text bold color="claude">{texto}</Text>}
          <Box alignItems="flex-end" gap={2}>
            {cabe && (
              <Raster
                key="gatita"
                columns={total}
                rows={CELDAS.filas}
                cells={cuadro(ahora)}
              />
            )}
            <Button key="mimo" plain label={boton} onPress={() => mima($)} />
          </Box>
        </Box>
      )
    }

    const { Box, Button, Svg } = $.ui.resolve(e)
    const escala = ESCALA[modo]
    // Una columna mide unos 7 px o más; el botón se queda con el extremo derecho.
    const cabe = Math.floor((e.props.bodyColumns * 7 - 150) / escala)
    // Múltiplo de 5, por lo mismo que ALTO.
    const ancho = Math.max(ANCHO + 4, cabe - (cabe % 5))
    tope = ancho - ANCHO

    return (
      <Box alignItems="flex-end" justifyContent="space-between" gap="sm">
        <Svg
          source={svg({
            pose,
            texto,
            encuadre: modo,
            ancho,
            x: Math.min(a.x, tope),
            paseo: a.paseo ? { ...a.paseo, hasta: Math.min(a.paseo.hasta, tope) } : undefined,
            volteada: a.volteada,
            seMueve: mueve,
          })}
          alt={texto === '' ? ALT[pose] : `${ALT[pose]}: ${texto}`}
          width={Math.round(ancho * escala)}
          height={Math.round(ALTO[modo] * escala)}
        />
        <Button key="mimo" label={boton} onPress={() => mima($)} />
      </Box>
    )
  })
}
