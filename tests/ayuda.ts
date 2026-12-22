// Lo que comparten las pruebas: un motor de mentira y formas de mirar la banda.
import { mock } from 'claude-code/testing'

import { ANCHO, AVANCE, dura, TRANCO } from '../hooks/dibujo'
import { POSES } from '../hooks/sprites'
import type { Pose } from '../types'

export const BANDA = {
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

/** Con el equipo ocupado, los 5 s de fábrica no bastan a las que simulan minutos. */
export const RATO = { timeoutMs: 20_000 }

export const SUPERFICIES = ['terminal', 'desktop', 'vscode', 'mobile'] as const

export const motor = (on: any, enLista: any[] = []) => {
  const reloj = mock.clock(on)
  mock.store(on)
  on('agent.list', () => ({ value: enLista }))
  on('command.register', () => ({ value: { command: 'gatita' } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('session.state', (_: any, e: any) => ({ status: e.status }))
  on('turn.start', (_: any, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('ui.blit', () => ({ value: undefined }))
  on('prompt.edit', (_: any, e: any) => ({ text: e.text + e.inputText, cursor: 0 }))
  return reloj
}

/**
 * Como si el mod se acabara de recargar: el módulo empieza de cero y el motor aún guarda lo que
 * escribió el de antes. Va antes de `empieza`.
 */
export const recargado = (on: any, guardado: Record<string, unknown>) =>
  on('state.get', async (_: any, e: any, next: any) => {
    const leido = await next(e)
    const sinEscribir = leido.value.version === 0 && e.key in guardado
    return sinEscribir ? { value: { value: guardado[e.key], version: 0 } } : leido
  })

export const empieza = ($: any) =>
  $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

export const monta = async ($: any) => {
  const ui: any = await $.ui.mount({ ...BANDA, surface: 'desktop' })
  const svg = async () => ((await ui.find({ type: 'Svg' })) as any)?.props
  return { ui, svg, alt: async (): Promise<string> => (await svg())?.alt }
}

export const tecla = ($: any) =>
  $.prompt.edit({
    origin: { kind: 'composer' }, text: 'hol', cursor: 3, start: 3, end: 3, inputText: 'a',
  })

export const lanza = ($: any, on: any) => {
  let n = 0
  on('agent.spawn', () => ({ model: 'm', agentId: `a${++n}` }))
  return (workflow?: { runId: string; agentIndex: number }, description = 'x') =>
    $.agent.spawn({ prompt: 'x', description, subagentType: 'general-purpose', workflow })
}
export const empieza1 = ($: any, agentId: string) =>
  $.turn.start({ text: '', turnId: `t-${agentId}`, agentId })
export const acaba1 = ($: any, agentId: string) =>
  $.turn.complete({ reason: 'answer', turnId: `t-${agentId}`, answer: 'ok', agentId })

export const cuenta = async (ui: any) => {
  const dibujos: any[] = await ui.findAll({ type: 'Svg' })
  const copias = dibujos.filter(d => d.props.alt.startsWith('Copia'))
  const textos: any[] = await ui.findAll({ type: 'Text' })
  return {
    copias: copias.map(d => d.props),
    textos: textos.map(t => t.text).join(' | '),
    total: dibujos.reduce((n, d) => n + d.props.source.length, 0),
  }
}

export const usa1 = ($: any, agentId: string, tool: string) =>
  $.tool.call({ tool, file_path: 'a', agentId })

/** Los letreros a la vista, y la tarjeta que sale al pasar el ratón por cada una. */
export const letreros = async (ui: any) => {
  // La línea de ultracode sobresale, así que no cuenta.
  const dibujos = ((await ui.findAll({ type: 'Svg' })) as any[]).filter(d => d.props.alt !== 'Ultracode')
  const capa = dibujos.find(d => d.props.alt.startsWith('Letreros'))
  const cajas: any[] = await ui.findAll({ type: 'Box' })
  return {
    alto: dibujos[0].props.height as number,
    aLaVista: [...(capa?.props.source ?? '').matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1]),
    placas: [...(capa?.props.source ?? '').matchAll(/<path[^>]* d="M(\d+) \d+H(\d+)/g)]
      .map(m => [Number(m[1]) - 3, Number(m[2]) + 3] as const),
    zonas: cajas.filter(c => String(c.key).startsWith('mira-')),
    tarjeta: async (id: string) => {
      const zona: any = await ui.find({ key: `mira-${id}` })
      return { ...zona.children[0], text: zona.text as string }
    },
  }
}

/** Los mismos datos de la banda con otro ancho, para `redraw`. */
export const conAncho = (bodyColumns: number) => ({ ...BANDA.props, bodyColumns })

/** Lo que cuenta un dibujo de la gatita: dónde está y, si camina, cuánto y en cuánto. */
export const lee = (source: string) => {
  const escala = Number(/scale\(([\d.]+)\)/.exec(source)?.[1])
  const ancho = Math.round(Number(/width="(\d+)"/.exec(source)?.[1]) / escala)
  const [, enLienzo, pose] = /translate\((-?\d+) \d+\)" class="(\w+)"/.exec(source) ?? []
  // El primer tranco y el último van más despacio: hasta tres partes, cada una con sus saltos.
  const viaje = /animation:viaje (\d+)ms [^@]*@keyframes viaje{(.*?)}<\/style>/.exec(source)
  const partes = [...(viaje?.[2] ?? '').matchAll(/steps\((\d+)\)/g)].map(m => Number(m[1]))
  const llega = /to{transform:translateX\((-?\d+)px\)}$/.exec(viaje?.[2] ?? '')?.[1]
  return {
    pose: pose as Pose,
    tope: ancho - ANCHO,
    // Cada pose va centrada en el lienzo: sin ese margen, es la `x` del estado.
    x: Number(enLienzo) - Math.floor((ANCHO - POSES[pose as Pose][0]) / 2),
    viaje: viaje && {
      ms: Number(viaje[1]), saltos: partes.reduce((a, b) => a + b, 0), px: Number(llega),
    },
  }
}

/** Qué tiene de malo un dibujo; vacío si pisa bien y no se sale. */
export const tropiezos = (source: string): string[] => {
  const { pose, tope, x, viaje } = lee(source)
  const px = Math.abs(viaje?.px ?? 0)
  const llega = x + (viaje?.px ?? 0)
  return [
    x < 0 || x > tope ? `está en ${x} y el tope es ${tope}` : '',
    (pose === 'camina') !== (viaje !== null) ? `${pose} ${viaje ? 'con' : 'sin'} viaje` : '',
    llega < 0 || llega > tope ? `va a ${llega} y el tope es ${tope}` : '',
    px % TRANCO !== 0 ? `${px} px no son trancos enteros` : '',
    viaje && viaje.ms !== dura(px) ? `${px} px en ${viaje.ms} ms` : '',
    viaje && viaje.saltos !== px / AVANCE ? `${px} px en ${viaje.saltos} saltos` : '',
  ].filter(t => t !== '')
}

/** En qué columna de la terminal empieza lo dibujado. */
export const columnaDe = (cells: string, total: number): number => {
  const bytes = Uint8Array.from(atob(cells), c => c.charCodeAt(0))
  const palabras = new Uint32Array(bytes.buffer)
  let columna = total
  for (let i = 0; i < palabras.length; i += 3) {
    if (palabras[i] !== 0x20) {
      columna = Math.min(columna, (i / 3) % total)
    }
  }
  return columna
}

/** La gatita misma, también cuando está dividida y no es el primer dibujo. */
export const gatita = async (ui: any): Promise<{ alt: string; source: string }> =>
  ((await ui.findAll({ type: 'Svg' })) as any[])
    .map(d => d.props)
    .find(p => p.alt.startsWith('Chica gato'))

/** Las poses por las que pasa en esos segundos, sin lo que dice. */
export const poses = async (reloj: any, ui: any, segundos: number) => {
  const vistas = new Set<string>()
  for (let s = 0; s < segundos; s++) {
    await reloj.advance(1_000)
    vistas.add((await gatita(ui)).alt.split(':')[0]!)
  }
  return [...vistas]
}

/** Provoca carreras: hace algo justo antes de la próxima lectura o escritura de un valor. */
export const cuela = (on: any) => {
  let trampa: { que: string; haz: () => Promise<unknown> } | undefined
  const vigila = (tipo: string) => async (_: any, e: any, next: any) => {
    if (trampa?.que === `${tipo} ${e.key}`) {
      const { haz } = trampa
      trampa = undefined
      await haz()
    }
    return next(e)
  }
  on('state.get', vigila('lee'))
  on('state.set', vigila('escribe'))
  return {
    antesDe: (que: string, haz: () => Promise<unknown>) => { trampa = { que, haz } },
    salto: () => trampa === undefined,
  }
}
