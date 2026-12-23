import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Animo, Copia, Gesto, Idioma, Pose, PorUltra, Vista } from '../types'
import {
  ALTO, ANCHO, CELDAS, DIVIDE_MS, ESCALA, MAX_COPIAS, PIE, SEPARACION, TRANCO,
  celdas, dura, globo, recorrido, separada, sitios, svg, svgCopia, svgDestello, svgFondo, svgLetreros,
} from './dibujo'
import type { Sitio } from './dibujo'
import { AYUDA, ordenDe, traduce } from './idioma'
import { SALE_MS, svgUltra } from './ultra'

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
const copias = atom({ plugin: 'mascot-v2', key: 'copias' } as const, [] as Copia[], {
  shape: 'copias-2',
})
const apretada = atom({ plugin: 'mascot-v2', key: 'apretada' } as const, false)
const ultra = atom({ plugin: 'mascot-v2', key: 'ultra' } as const, 'no')
const SIN_ULTRA: PorUltra = {
  ajuste: null, modo: false, palabra: false, flujos: 0, prueba: false,
}
const porUltra = atom({ plugin: 'mascot-v2', key: 'porUltra' } as const, SIN_ULTRA, {
  shape: 'porUltra-2',
})
const mimos = atom({ plugin: 'mascot-v2', key: 'mimos' } as const, 0)
const vista = atom({ plugin: 'mascot-v2', key: 'vista' } as const, 'completa')
const seMueve = atom({ plugin: 'mascot-v2', key: 'seMueve' } as const, true)
const idioma = atom({ plugin: 'mascot-v2', key: 'idioma' } as const, 'es')
/**
 * Al acabar el último turno quedaba algo de fondo, como un comando: con eso la sesión está libre.
 * Lo guarda el motor porque nadie lo repite al recargarse.
 */
const deFondo = atom({ plugin: 'mascot-v2', key: 'deFondo' } as const, false)

const GESTO_MS = 6_000
const SUENO_MS = 5 * 60_000
// Entre dos herramientas seguidas no vuelve a «pensando»: la pose no parpadea.
const SOSIEGO_MS = 1_500
// Sigue tecleando un momento tras la última tecla de la persona.
const TECLEO_MS = 2_500
const TIC_MS = 250
// Si se desprenden varias a la vez, cada una sale un poco después de su vecina.
const ESCALON_MS = 220
// Una copia no cambia de pose más a menudo: cada cambio es un dibujo que enviar.
const POSE_MS = 2_500
const DEMO_MS = 9_000
// Lo más largo que enseña de una tarea, y de cuántos agentes se acuerda.
const TAREA_MAX = 120
const LANZADOS_MAX = 200
// Lo que espera, tras recargarse, a saber si hay trabajo en marcha.
const RECUPERA_MS = 2_000
// Lo que dura la muestra de `/gatita ultra`.
const MUESTRA_MS = 12_000
// La línea de ultracode va por fuera de la banda, sin tocar a la gatita ni el botón: lo que se
// sale por cada lado, en columnas y en filas (de 20 px), y lo que crece por eso de alto.
const FUERA = { columnas: 1, filas: 0.4, alto: 16 }
// La app encoge el dibujo a lo que mida la banda.
const DE_SOBRA = 4_096
const HUECO = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'
// Lo que tarda en llamar a un agente antes de ponerse a administrar.
const LLAMADA_MS = 3_000
// Lo que ocupa una letra en la columna del botón, tirando a mucho: la fuente es de la app.
const LETRA_BOTON = 8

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
  { pose: 'teclea', texto: 'Un ratito de código', hace: 'Programando' },
  { pose: 'hug', texto: '¡Aquí estoy!', hace: '¡Aquí!' },
  { pose: 'shy', texto: 'Nya~' },
]

// Con agentes en marcha y nada suyo que hacer, lleva la lista de lo que hacen.
const AL_MANDO: Gesto = { pose: 'administra', texto: 'Administrando' }
// Y lo que se le ocurre entonces, en vez de lo de arriba.
const OCURRENCIAS_AL_MANDO: readonly Gesto[] = [
  { pose: 'think', texto: 'Planeando lo que sigue', hace: 'Planeando' },
  { pose: 'teclea', texto: 'Anotando los avances', hace: 'Anotando' },
  { pose: 'helper', texto: 'Revisando los avances', hace: 'Revisando' },
  { pose: 'hug', texto: '¡Ánimo, equipo!', hace: '¡Ánimo!' },
]

// `hace` va en el letrero: hasta once letras, o dos vecinos se pisarían.
const TAREAS: Readonly<Record<string, Required<Gesto>>> = {
  Bash: { pose: 'teclea', texto: 'Ejecutando un comando', hace: 'Ejecutando' },
  PowerShell: { pose: 'teclea', texto: 'Ejecutando un comando', hace: 'Ejecutando' },
  Edit: { pose: 'teclea', texto: 'Editando código', hace: 'Editando' },
  Write: { pose: 'teclea', texto: 'Escribiendo un archivo', hace: 'Escribiendo' },
  NotebookEdit: { pose: 'teclea', texto: 'Editando un notebook', hace: 'Editando' },
  Read: { pose: 'helper', texto: 'Leyendo archivos', hace: 'Leyendo' },
  Glob: { pose: 'helper', texto: 'Buscando archivos', hace: 'Buscando' },
  Grep: { pose: 'helper', texto: 'Buscando en el código', hace: 'Buscando' },
  WebSearch: { pose: 'helper', texto: 'Buscando en la web', hace: 'En la web' },
  WebFetch: { pose: 'helper', texto: 'Leyendo una página', hace: 'En la web' },
  Agent: { pose: 'hug', texto: '¡Refuerzos!', hace: 'Pide ayuda' },
  Workflow: { pose: 'hug', texto: '¡Ultracode!', hace: '¡Ultracode!' },
  SendMessage: { pose: 'administra', texto: 'Dando instrucciones', hace: 'Dirigiendo' },
}

// El nombre viene de fuera: con uno como `constructor`, `TAREAS[…]` daría lo que hereda todo objeto.
const tareaDe = (herramienta: string): Required<Gesto> =>
  (Object.hasOwn(TAREAS, herramienta) ? TAREAS[herramienta] : undefined) ??
  (herramienta.startsWith('mcp__') ?
    { pose: 'helper', texto: 'Usando un conector', hace: 'Un conector' }
  : { pose: 'helper', texto: 'Usando una herramienta', hace: 'Usando algo' })

const saludo = (hora: number) =>
  hora >= 5 && hora < 12 ? '¡Buenos días!'
  : hora >= 12 && hora < 19 ? '¡Buenas tardes!'
  : '¡Buenas noches!'

/** Lo que se ve de ella. Dividida (`manda`) no descansa: hay agentes a los que atender. */
const escena = (a: Animo, manda = false): Gesto =>
  a.gesto ? a.gesto
  : a.estado === 'espera' ? { pose: 'helper', texto: a.detalle, hace: 'Esperando' }
  : a.estado === 'trabaja' ? { pose: a.tarea, texto: a.detalle, hace: a.hace }
  : a.estado === 'piensa' ? { pose: 'think', texto: '', hace: 'Pensando' }
  : a.escribe ? { pose: 'teclea', texto: 'Tac, tac, tac…', hace: 'Tac, tac…' }
  : manda ? AL_MANDO
  : a.dormida ? { pose: 'sleep', texto: '' }
  : { pose: 'idle', texto: '' }

const ALT: Readonly<Record<Pose, string>> = {
  idle: 'Chica gato de pie, sonriendo',
  camina: 'Chica gato caminando',
  teclea: 'Chica gato escribiendo en una laptop',
  helper: 'Chica gato mostrando una tablet',
  administra: 'Chica gato repasando una lista en su tabla',
  think: 'Chica gato pensando',
  sleep: 'Chica gato dormida abrazando una almohada',
  heart: 'Chica gato haciendo un corazón con las manos',
  hug: 'Chica gato con los brazos abiertos',
  shy: 'Chica gato con las manos en las mejillas',
}

/**
 * Dónde responde cada una al ratón, y cuánto mide su tarjeta. En % del ancho, que
 * es lo que cuadra con los dibujos: cuánto mide una celda no se sabe. La app solo
 * admite % enteros, así que se redondean los bordes y no los anchos, que sumarían error.
 */
const enFranjas = <G extends { x: number; tarea: string; detalle: string }>(
  gatitas: readonly G[], separacion: number, ancho: number, escala: number,
) => {
  const pct = (x: number) => Math.round((Math.min(ancho, Math.max(0, x)) * 100) / ancho)
  let llevo = 0
  return [...gatitas].sort((p, q) => p.x - q.x).map(g => {
    const centro = g.x + ANCHO / 2
    const desde = Math.max(llevo, pct(centro - separacion / 2))
    const hasta = Math.max(desde + 1, pct(centro + separacion / 2))
    const hueco = `${desde - llevo}%`
    llevo = hasta
    // Las de la mitad derecha crecen hacia la izquierda: fuera de la banda se corta.
    const aLaDerecha = centro > ancho / 2
    const libre = aLaDerecha ? hasta : 100 - desde
    const letras = Math.min(240, Math.max(g.tarea.length * 8, g.detalle.length * 7.5) + 30)
    const tarjeta = Math.min(libre, (letras * 100) / (ancho * escala))
    return {
      ...g, hueco, aLaDerecha,
      ancho: `${hasta - desde}%`,
      tarjeta: `${Math.floor((tarjeta * 100) / (hasta - desde))}%`,
    }
  })
}

let finGesto: Timer | undefined
let siesta: Timer | undefined
let sosiego: Timer | undefined
let finTecleo: Timer | undefined
let vida: Timer | undefined
let reloj: Timer | undefined
let enCurso = 0
/** Lo que hace con la última herramienta: tras un permiso, vuelve a ello. */
let faena: Pick<Animo, 'tarea' | 'detalle' | 'hace'> = CALMA
let tecleando = false
let paso = 0
/** Cuántas veces se ha dividido: lo nota quien iba a echar a andar mientras tanto. */
let divisiones = 0
/** Hasta dónde puede ir, en píxeles del sprite; lo mide cada dibujo. */
let tope = 0
/** La separación con letreros, que depende de la escala; la pone también el dibujo. */
let ancha = SEPARACION
/** Lo que cabe en cada superficie: la app y la terminal, a la vez, no miden igual. */
const topes = new Map<string, number>()

/** Los agentes que se han lanzado, si fue un workflow quien los lanzó y para qué. */
const lanzados = new Map<string, Pick<Copia, 'esUltra' | 'tarea'>>()
/** Los que tienen un turno en marcha: puede saberse antes que lo anterior. */
const enMarcha = new Set<string>()
/** Las copias de antes de recargarse, hasta saber si la sesión sigue ocupada. */
let deAntes: Copia[] = []
/** Y si entonces estaba a mitad de un turno. */
let aMedias = false
/** La sesión hace algo, aunque el turno haya acabado: esperar a un workflow, por ejemplo. */
let ocupada = false
let olvido: Timer | undefined
const relevos = new Map<string, Timer>()
const ultimaPose = new Map<string, number>()
/** Las copias que aún no podían cambiar de pose, y cuándo se mira otra vez. */
const repasos = new Map<string, Timer>()
let demos: Timer[] = []
let finUltra: Timer | undefined
let finMuestra: Timer | undefined
let repasoAjuste: Timer | undefined

/** Dónde va en este instante, a media caminata incluida. */
const donde = (a: Animo, ahora: number): number => {
  if (a.paseo === null) {
    return a.x
  }
  const falta = a.paseo.hasta - a.x
  return a.x + Math.sign(falta) * recorrido(Math.abs(falta), ahora - a.paseo.desde)
}

/** Parada donde esté, si iba caminando. */
const detenida = (a: Animo, ahora: number): Animo =>
  a.paseo ? { ...a, x: donde(a, ahora), paseo: null, gesto: null } : a

/** Nadie la necesita ni está a otra cosa: puede hacer algo por su cuenta. */
const estaLibre = (a: Animo) =>
  a.estado === 'calma' && a.gesto === null && !a.dormida && !a.escribe
/** Espera a los agentes que lanzó: eso también le deja ratos para lo suyo. */
const estaAlMando = (a: Animo) =>
  a.estado === 'trabaja' && a.tarea === 'administra' && a.gesto === null && !a.escribe

/**
 * Cambia lo que hace; si iba caminando, se detiene donde esté. Con `si`, solo cuando
 * lo permite lo que hay al escribir, que ya puede no ser lo que se leyó. Dice si cambió.
 */
const cambia = async (
  $: EngineInterface,
  cambio: (a: Animo) => Partial<Animo>,
  si: (a: Animo) => boolean = () => true,
): Promise<boolean> => {
  const ahora = await $.clock.now()
  let puede = true
  await update($, animo, (a): Animo => {
    puede = si(a)
    if (!puede) {
      return a
    }
    const quieta = detenida(a, ahora)
    return { ...quieta, ...cambio(quieta) }
  })
  return puede
}

/**
 * Apunta lo que cabe en una superficie. Si ha cambiado a mitad de un paseo, o el paseo
 * no cabe, lo da por acabado: un dibujo de otro ancho lo empezaría de cero.
 */
const mide = async (
  $: EngineInterface, superficie: string, suyo: number, a: Animo,
): Promise<Animo> => {
  const sigue =
    a.paseo === null ||
    (topes.get(superficie) === suyo && Math.max(a.x, a.paseo.hasta) <= suyo)
  topes.set(superficie, suyo)
  // El paseo es uno para todas: tiene que caber en la más estrecha.
  const antes = tope
  tope = Math.min(...topes.values())
  if (tope !== antes) {
    // Con otro ancho los huecos caen en otros sitios, y podría quedar uno vacío en medio.
    $.clock.after(0, () => void cierraFilas($))
  }
  if (sigue) {
    return a
  }
  // Mientras se dibuja no se puede escribir el estado; en cuanto acabe, sí.
  $.clock.after(0, () => void cambia($, () => ({})))
  return detenida(a, await $.clock.now())
}

const aDormirLuego = ($: EngineInterface) => {
  siesta?.cancel()
  siesta = $.clock.after(SUENO_MS, () => void seDuerme($))
}

/** Se duerme, salvo que haya algo en marcha, también de fondo: entonces, más tarde. */
async function seDuerme($: EngineInterface) {
  const antes = divisiones
  const vela = (await read($, copias)).length > 0 || (await read($, deFondo))
  // Puede dividirse justo ahora: por eso se mira otra vez al escribir, como en `camina`.
  const puede = (a: Animo) => a.estado === 'calma' && !ocupada && divisiones === antes
  const seDurmio = !vela && (await cambia($, () => ({ dormida: true, gesto: null }), puede))
  if (!seDurmio) {
    aDormirLuego($)
  }
}

const gesto = async (
  $: EngineInterface,
  que: Gesto,
  ms = GESTO_MS,
  si?: (a: Animo) => boolean,
) => {
  if (await cambia($, () => ({ gesto: que, dormida: false }), si)) {
    finGesto?.cancel()
    finGesto = $.clock.after(ms, () => void cambia($, () => ({ gesto: null })))
  }
}

/** Echa a andar, salvo que esté trabajando o dividida; dice si lo hizo. */
const camina = async (
  $: EngineInterface,
  destino: number,
  si: (a: Animo) => boolean = () => true,
): Promise<boolean> => {
  const antes = divisiones
  if ((await read($, copias)).length > 0) {
    return false
  }
  // Puede dividirse tras leer las copias, y dentro del `update` no se leen otra vez.
  const puede = (a: Animo) => a.estado === 'calma' && divisiones === antes && si(a)
  const desde = await $.clock.now()
  let ms = 0
  const sale = await cambia($, a => {
    // Sale de donde se la ve: si la vista encogió, `a.x` puede haber quedado fuera.
    const x = Math.min(a.x, tope)
    // Pasos enteros: termina con los pies juntos, como la pose de pie.
    const pasos = Math.floor(Math.abs(destino - x) / TRANCO)
    const tramo = pasos * TRANCO
    ms = dura(tramo)
    return tramo === 0 ?
        {}
      : {
          gesto: { pose: 'camina', texto: '' },
          x,
          paseo: { hasta: x + (destino > x ? tramo : -tramo), ms, desde },
          volteada: destino > x,
        }
  }, puede)
  if (sale) {
    // Solo si salió: si no, el gesto que hubiera se quedaría sin quien lo acabe.
    finGesto?.cancel()
    finGesto = $.clock.after(ms, () => void cambia($, () => ({ gesto: null })))
  }
  return sale
}

/** Algo por su cuenta: pasear, sobre todo, o una ocurrencia. */
const vive = async ($: EngineInterface) => {
  const a = await read($, animo)
  const puede = (await read($, seMueve)) && (await read($, vista)) !== 'oculta'
  // Dividida no pasea: las copias salen de donde está, y ella las administra.
  const sola = (await read($, copias)).length === 0
  if (!sola && puede) {
    const cual = Math.floor(Math.random() * OCURRENCIAS_AL_MANDO.length)
    await gesto($, OCURRENCIAS_AL_MANDO[cual]!, 5_000, b => estaLibre(b) || estaAlMando(b))
  } else if (estaLibre(a) && puede) {
    if (Math.random() < 0.6 && tope >= 60) {
      const tramo = 80 + Math.random() * tope * 0.6
      const sentido = a.x > tope / 2 ? -1 : 1
      const hasta = Math.round(Math.min(a.x, tope) + sentido * tramo)
      await camina($, Math.min(tope, Math.max(0, hasta)), estaLibre)
    } else {
      const cual = Math.floor(Math.random() * OCURRENCIAS.length)
      await gesto($, OCURRENCIAS[cual]!, 5_000, estaLibre)
    }
  }
  viveLuego($)
}

function viveLuego($: EngineInterface) {
  vida?.cancel()
  vida = $.clock.after(8_000 + Math.random() * 9_000, () => void vive($))
}

/** Pone o quita la línea morada, según quede o no algún motivo. */
async function alDiaUltra($: EngineInterface) {
  // Tras escribir da otra vuelta: el motivo puede haber cambiado entretanto.
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const { modo, palabra, flujos, prueba } = await read($, porUltra)
    const toca =
      modo || palabra || flujos > 0 || prueba ||
      (await read($, copias)).some(c => c.esUltra && c.fase !== 'sale')
    const esta = await read($, ultra)
    if (toca) {
      finUltra?.cancel()
      finUltra = undefined
    } else if (esta === 'sale') {
      // Si se recargó a medio apagar, tampoco había quien lo acabara.
      finUltra ??= $.clock.after(SALE_MS, () => void acabaUltra($))
    }
    if (toca === (esta === 'si')) {
      return
    }
    await update($, ultra, u => (toca ? 'si' : u === 'si' ? 'sale' : u))
  }
}

/** Ya se ha deshecho; y si entretanto volvió algún motivo, vuelve la línea. */
async function acabaUltra($: EngineInterface) {
  finUltra = undefined
  await update($, ultra, u => (u === 'sale' ? 'no' : u)).catch(() => {})
  await apuntaUltra($)
}

/** Apunta un motivo de la línea. Si algo falla se queda sin ella, no sin gatita. */
const apuntaUltra = async (
  $: EngineInterface, cambio: (p: PorUltra) => Partial<PorUltra> = () => ({}),
) => {
  try {
    await update($, porUltra, p => {
      const nuevo = { ...p, ...cambio(p) }
      const igual = (Object.keys(nuevo) as (keyof PorUltra)[]).every(k => nuevo[k] === p[k])
      return igual ? p : nuevo
    })
    await alDiaUltra($)
  } catch {}
}

/** El ajuste `ultracode`, el único que mira: `null` si no está puesto. */
const ajusteUltra = async ($: EngineInterface): Promise<boolean | null | undefined> => {
  try {
    const ajuste = await $.settings.read({ key: 'ultracode' })
    return typeof ajuste === 'boolean' ? ajuste : null
  } catch {
    return undefined
  }
}

/**
 * Solo cuenta si ha cambiado: si no, desharía lo que se diga con `/effort`, que no lo toca. Y
 * por eso mismo, si la app avisa y está apagado, se apaga aunque ya lo estuviera.
 */
const miraAjuste = async ($: EngineInterface, avisa = false) => {
  const ajuste = await ajusteUltra($)
  if (ajuste !== undefined) {
    await apuntaUltra($, p => {
      if (p.ajuste === ajuste && !(avisa && ajuste === false)) {
        return {}
      }
      return ajuste ? { ajuste, modo: true } : { ajuste, modo: false, prueba: false }
    })
  }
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
    await miraAjuste($)
  }
}

/** Con letreros no caben `n` copias, y más juntas se verían más. */
const noCaben = (x: number, n: number, hasta = tope): boolean => {
  const caben = (separacion: number) => sitios(Math.min(x, hasta), hasta, separacion).length
  return Math.min(n, caben(SEPARACION)) > caben(ancha)
}

/** Los huecos, tan juntos como toque ahora: también si al estrecharse las juntó solo el dibujo. */
const lugaresAhora = async ($: EngineInterface) => {
  const { x } = await read($, animo)
  const activas = (await read($, copias)).filter(c => c.fase !== 'sale').length
  const juntas = (await read($, apretada)) || noCaben(x, activas)
  return sitios(Math.min(x, tope), tope, juntas ? SEPARACION : ancha)
}

/** Al cabo de `ms` la copia ya está en su sitio. */
const aterriza = ($: EngineInterface, id: string, ms: number) => {
  relevos.get(id)?.cancel()
  relevos.set(id, $.clock.after(ms, () => {
    relevos.delete(id)
    void update($, copias, todas =>
      todas.map(c => (c.id === id && c.fase !== 'sale' ? { ...c, fase: 'aqui' } : c)),
    ).then(() => cierraFilas($))
  }))
}

/**
 * A qué hueco va cada copia para que no quede ninguno vacío entre ella y la gatita. Nadie cambia de
 * lado ni adelanta a otra, y las que aún se mueven se esperan: al pararse se mira otra vez.
 */
const corridas = (todas: readonly Copia[], lugares: readonly Sitio[]): Map<string, number> => {
  const van = new Map<string, number>()
  for (const primero of lugares.keys()) {
    if (lugares[primero]!.vecina !== -1) {
      continue
    }
    // Los huecos de ese lado, de más cerca a más lejos.
    const fila: number[] = []
    for (let h = primero; h !== -1; h = lugares.findIndex(l => l.vecina === h)) {
      fila.push(h)
    }
    let libre = 0
    fila.forEach((hueco, i) => {
      const copia = todas.find(c => c.hueco === hueco)
      if (copia?.fase === 'aqui' && libre < i) {
        van.set(copia.id, fila[libre]!)
        libre += 1
      } else if (copia) {
        libre = i + 1
      }
    })
  }
  return van
}

/** Si al irse una quedó un hueco en medio, las de más allá se corren hacia la gatita. */
async function cierraFilas($: EngineInterface) {
  const lugares = await lugaresAhora($)
  if (corridas(await read($, copias), lugares).size === 0) {
    return
  }
  const ahora = await $.clock.now()
  await update($, copias, todas => {
    const van = corridas(todas, lugares)
    return todas.map((c): Copia => {
      const hueco = van.get(c.id)
      return hueco === undefined ? c
        // La que salga de ella espera a que se pare.
        : { ...c, hueco, origen: c.hueco, fase: 'corre', nace: ahora + DIVIDE_MS - ESCALON_MS }
    })
  })
  for (const c of await read($, copias)) {
    if (c.fase === 'corre' && !relevos.has(c.id)) {
      aterriza($, c.id, DIVIDE_MS)
    }
  }
}

/** Quita los letreros y junta más a las copias. Las que aún venían salen otra vez. */
const arrima = async ($: EngineInterface) => {
  const ahora = await $.clock.now()
  const lugares = sitios(Math.min((await read($, animo)).x, tope), tope)
  await update($, copias, todas =>
    todas.map((c): Copia => {
      if (c.fase === 'sale') {
        return c
      }
      if (c.fase !== 'llega') {
        // La que salga de ella espera a que se pare.
        return { ...c, fase: 'pasa', nace: ahora + DIVIDE_MS - ESCALON_MS }
      }
      const vecina = todas.find(
        v => v.hueco === lugares[c.hueco]?.vecina && v.fase !== 'sale',
      )
      const nace = Math.max(ahora, c.nace)
      return { ...c, origen: vecina?.hueco ?? -1, nace, retraso: Math.round(nace - ahora) }
    }),
  )
  await update($, apretada, () => true)
  for (const c of await read($, copias)) {
    if (c.fase === 'llega' || c.fase === 'pasa') {
      aterriza($, c.id, (c.fase === 'llega' ? c.retraso : 0) + DIVIDE_MS)
    }
  }
}

/** El primer hueco sin copia, contando de más cerca a más lejos. */
const huecoLibre = (todas: readonly Copia[]): number => {
  let hueco = 0
  while (todas.some(c => c.hueco === hueco)) {
    hueco++
  }
  return hueco
}

/**
 * La descripción de un agente la escribe el modelo, quizá con texto de una web o de un archivo. Se
 * enseña en una línea corta y sin caracteres invisibles, que moverían el cursor de la terminal o
 * darían la vuelta al texto.
 */
const limpia = (descripcion: unknown): string => {
  const letras = Array.from(
    String(descripcion ?? '').slice(0, 1_000).replace(/[\p{C}\p{Zl}\p{Zp}\s]+/gu, ' ').trim(),
  )
  return letras.length > TAREA_MAX ? `${letras.slice(0, TAREA_MAX - 1).join('')}…` : letras.join('')
}

/** Se acuerda de lo último que se lanzó, sin crecer sin fin en una sesión larga. */
const apuntaLanzado = (id: string, lanzado: Pick<Copia, 'esUltra' | 'tarea'>) => {
  lanzados.delete(id)
  lanzados.set(id, lanzado)
  for (const viejo of lanzados.keys()) {
    if (lanzados.size <= LANZADOS_MAX) {
      break
    }
    if (!enMarcha.has(viejo)) {
      lanzados.delete(viejo)
    }
  }
}

type Quehacer =
  Pick<Copia, 'esUltra' | 'tarea'> & Partial<Pick<Copia, 'pose' | 'hace' | 'detalle'>>

/** Se divide: una copia más, que sale de su vecina o de la gatita. */
const divide = async (
  $: EngineInterface, id: string,
  { esUltra, tarea, pose = 'think', hace = 'Pensando', detalle = hace }: Quehacer,
) => {
  if ((await read($, copias)).some(c => c.id === id && c.fase !== 'sale')) {
    return
  }
  if ((await read($, animo)).paseo !== null) {
    finGesto?.cancel()
    await cambia($, () => ({}))
  }
  const otrasActivas = (await read($, copias)).filter(c => c.fase !== 'sale').length
  if (!(await read($, apretada)) && noCaben((await read($, animo)).x, otrasActivas + 1)) {
    await arrima($)
  }
  const ahora = await $.clock.now()
  const lugares = await lugaresAhora($)
  let retraso = 0
  await update($, copias, todas => {
    const otras = todas.filter(c => c.id !== id)
    const hueco = huecoLibre(otras)
    const vecina = otras.find(
      c => c.hueco === lugares[hueco]?.vecina && c.fase !== 'sale',
    )
    const nace = Math.max(ahora, vecina ? vecina.nace + ESCALON_MS : ahora)
    retraso = Math.round(nace - ahora)
    const copia: Copia = {
      id, esUltra, hueco, hace, detalle, tarea, pose, fase: 'llega',
      origen: vecina?.hueco ?? -1, nace, retraso,
    }
    return [...otras, copia]
  })
  // Si echó a andar entretanto, se para; y si estaba a punto, ve que ya no está sola.
  divisiones += 1
  await cambia($, () => ({ dormida: false }))
  aterriza($, id, retraso + DIVIDE_MS)
  await apuntaUltra($)
}

/** El agente terminó: su copia vuelve a juntarse con la gatita. */
const junta = async ($: EngineInterface, id: string) => {
  const activas = (await read($, copias)).filter(c => c.fase !== 'sale')
  if (!activas.some(c => c.id === id)) {
    return
  }
  repasos.get(id)?.cancel()
  // Si fue al estrechar la ventana cuando dejaron de caber, el dibujo ya las juntó.
  if (!(await read($, apretada)) && noCaben((await read($, animo)).x, activas.length)) {
    await update($, apretada, () => true)
  }
  await update($, copias, todas =>
    todas.map(c => (c.id === id ? { ...c, fase: 'sale', retraso: 0 } : c)),
  )
  relevos.get(id)?.cancel()
  relevos.set(id, $.clock.after(DIVIDE_MS, () => void despide($, id)))
  await apuntaUltra($)
}

/** Quita la copia ya junta y, si alguna no cabía, le da su hueco. */
async function despide($: EngineInterface, id: string) {
  relevos.delete(id)
  repasos.delete(id)
  ultimaPose.delete(id)
  await update($, copias, todas => todas.filter(c => c.id !== id))
  await cierraFilas($)
  const quedan = await read($, copias)
  if (quedan.length === 0) {
    if (await read($, apretada)) {
      await update($, apretada, () => false)
    }
    // Ha estado al mando hasta ahora: el sueño empieza a contar aquí.
    aDormirLuego($)
  }
  const caben = (await lugaresAhora($)).length
  const fuera = quedan.find(c => c.hueco >= caben && c.fase !== 'sale')
  const libre = quedan.filter(c => c.hueco < caben).length < caben
  if (fuera && libre) {
    await update($, copias, todas => todas.filter(c => c.id !== fuera.id))
    await divide($, fuera.id, fuera)
  }
}

const juntaTodas = async ($: EngineInterface) => {
  for (const { id } of await read($, copias)) {
    if (!id.startsWith('demo-')) {
      await junta($, id)
    }
  }
}

/**
 * Tras recargarse a mitad de un trabajo, sigue con él y las copias vuelven a su hueco. Los agentes
 * de un workflow no salen en `$.agent.list()`: solo se sabe de ellos por lo que ya se veía.
 */
const recupera = async ($: EngineInterface) => {
  if (!ocupada) {
    return
  }
  if (aMedias) {
    aMedias = false
    await cambia($, a => (a.estado === 'calma' ? { estado: 'piensa', dormida: false } : {}))
  }
  if (deAntes.length === 0) {
    return
  }
  const vuelven = deAntes
  deAntes = []
  for (const { id, esUltra, tarea } of vuelven) {
    enMarcha.add(id)
    apuntaLanzado(id, { esUltra, tarea })
  }
  await update($, copias, todas => {
    const juntas = [...todas]
    for (const v of vuelven.filter(v => !todas.some(c => c.id === v.id))) {
      // Su hueco puede tenerlo ya otra, que se dividió antes de saberse que esta seguía.
      const hueco = juntas.some(c => c.hueco === v.hueco) ? huecoLibre(juntas) : v.hueco
      juntas.push({ ...v, hueco, fase: 'aqui', retraso: 0 })
    }
    return juntas
  })
  await cierraFilas($)
  await cambia($, () => ({ dormida: false }))
  await apuntaUltra($)
}

/** Un agente empieza un turno. Las tareas internas (compactar) no son agentes. */
const empiezaAgente = async ($: EngineInterface, id: string) => {
  enMarcha.add(id)
  if (!lanzados.has(id)) {
    const agente = (await $.agent.list()).find(a => a.id === id)
    if (agente) {
      apuntaLanzado(id, { esUltra: false, tarea: limpia(agente.description) })
    }
  }
  const lanzado = lanzados.get(id)
  if (lanzado) {
    await divide($, id, lanzado)
  }
}

/** Cada copia hace lo que hace su agente, según la herramienta que usa. */
const trabajaCopia = async ($: EngineInterface, id: string, herramienta: string) => {
  const { pose, hace, texto: detalle } = tareaDe(herramienta)
  const copia = (await read($, copias)).find(c => c.id === id)
  const ahora = await $.clock.now()
  // Lo que falta para que pueda cambiar: antes tiene que llegar, y no hacerlo muy seguido.
  const falta =
    copia?.fase === 'aqui' ? (ultimaPose.get(id) ?? -POSE_MS) + POSE_MS - ahora : DIVIDE_MS
  const quiere = copia !== undefined && copia.fase !== 'sale' && copia.pose !== pose
  const cambiaPose = quiere && falta <= 0
  repasos.get(id)?.cancel()
  if (cambiaPose) {
    ultimaPose.set(id, ahora)
  } else if (quiere) {
    repasos.set(id, $.clock.after(falta, () => void trabajaCopia($, id, herramienta)))
  }
  // El letrero es ligero: ese no espera.
  if (copia && (cambiaPose || copia.hace !== hace || copia.detalle !== detalle)) {
    await update($, copias, todas =>
      todas.map(c => (c.id === id ? { ...c, hace, detalle, pose: cambiaPose ? pose : c.pose } : c)),
    )
  }
}

const DEMO: readonly (readonly [tarea: string, ...herramientas: string[]])[] = [
  ['Arreglar la pared', 'Read', 'Edit', 'Bash'],
  ['Dibujar los letreros', 'Edit', 'Write', 'Read'],
  ['Pedir refuerzos', 'Agent', 'Grep', 'Agent'],
  ['Buscar documentación', 'WebSearch', 'WebFetch', 'Write'],
  ['Pasar las pruebas', 'Bash', 'Read', 'Bash'],
  ['Revisar los cambios', 'Grep', 'Read', 'Edit'],
  ['Mirar el calendario', 'mcp__calendario', 'Write', 'mcp__calendario'],
  ['Ordenar los sprites', 'Glob', 'Bash', 'Edit'],
]

/** Para verla dividirse sin gastar agentes: `/gatita divide 5`. */
const demuestra = async ($: EngineInterface, cuantas: number) => {
  demos.forEach(t => t.cancel())
  demos = []
  // Las que sobran de la muestra anterior se han quedado sin quien las junte.
  for (const { id } of await read($, copias)) {
    if (id.startsWith('demo-') && Number(id.slice('demo-'.length)) >= cuantas) {
      await junta($, id)
    }
  }
  for (let i = 0; i < cuantas; i++) {
    const id = `demo-${i}`
    const [tarea, ...herramientas] = DEMO[i % DEMO.length]!
    await divide($, id, { esUltra: true, tarea })
    demos.push(
      ...herramientas.map((h, k) =>
        $.clock.after(2_700 + i * 200 + k * 2_600, () => void trabajaCopia($, id, h)),
      ),
      $.clock.after(DEMO_MS + (cuantas - i) * 250, () => void junta($, id)),
    )
  }
}

const mima = async ($: EngineInterface) => {
  // La cuenta es de todas las sesiones: otra puede haberla subido desde que esta la leyó.
  const guardados = await $.store.get('mimos').catch(() => undefined)
  const n = Math.max(await read($, mimos), typeof guardados === 'number' ? guardados : 0)
  await update($, mimos, () => n + 1)
  await gesto($, MIMOS[n % MIMOS.length]!)
  aDormirLuego($)
  await $.store.set('mimos', n + 1)
}

const registra = ($: EngineInterface, cual: Idioma) => {
  const { description, argumentHint } = AYUDA[cual]
  return $.command.register({ name: 'gatita', description, argumentHint, immediate: true })
}

/**
 * Ella solo mira. Si algo suyo falla, lo que hacía Claude sigue igual: `next` repite lo que ya
 * salió, sin hacerlo dos veces, o lo hace si aún no había empezado.
 */
const siFalla = <E, V>(_: EngineInterface, e: E, next: (e: E) => V): V => next(e)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const empezo = await next(e)
    const hablaba: Idioma = (await $.store.get('idioma')) === 'en' ? 'en' : 'es'
    await update($, idioma, () => hablaba)
    await registra($, hablaba)
    const guardados = await $.store.get('mimos')
    const guardada = await $.store.get('vista')
    const animada = await $.store.get('seMueve')
    await update($, mimos, () => (typeof guardados === 'number' ? guardados : 0))
    await update($, vista, () =>
      guardada === 'asomada' || guardada === 'oculta' ? guardada : 'completa',
    )
    await update($, seMueve, () => animada !== false)
    const { estado } = await read($, animo)
    await update($, animo, (a): Animo => ({ ...CALMA, x: a.x }))
    const habia = await read($, copias)
    await update($, copias, () => [])
    await update($, apretada, () => false)
    // También al recargarse: del modo se acuerda; de lo demás ya no hay quien avise.
    await apuntaUltra($, () => ({ palabra: false, flujos: 0, prueba: false }))
    await miraAjuste($)
    const hora = new Date(await $.clock.now()).getHours()
    await gesto($, { pose: 'hug', texto: saludo(hora), hace: '¡Hola!' })
    aDormirLuego($)
    viveLuego($)
    const corren = (await $.agent.list()).filter(a => a.status === 'running').map(a => a.id)
    deAntes = habia.filter(
      c => c.fase !== 'sale' && !c.id.startsWith('demo-') && (c.esUltra || corren.includes(c.id)),
    )
    aMedias = estado !== 'calma'
    // Si al recargarse sigue ocupada, el motor lo repite enseguida; si no, ya no trabaja nadie.
    olvido?.cancel()
    olvido = $.clock.after(RECUPERA_MS, () => {
      deAntes = []
      aMedias = false
    })
    await recupera($)
    for (const id of corren) {
      await empiezaAgente($, id)
    }

    return empezo
  })

  on('prompt.edit', ($, e, next) => {
    // Un movimiento del cursor también llega aquí, y no es escribir.
    if (e.inputText !== '' || e.end > e.start) {
      void tecla($)
    }

    return next(e)
  })

  on('agent.spawn', async ($, e, next) => {
    const empezado = await next(e)
    if (empezado.deny === undefined && empezado.agentId !== undefined) {
      const id = empezado.agentId
      const lanzado = { esUltra: e.workflow !== undefined, tarea: limpia(e.description) }
      apuntaLanzado(id, lanzado)
      if (enMarcha.has(id)) {
        await divide($, id, lanzado)
      }
    }

    return empezado
  }).catch(siFalla)

  on('turn.start', async ($, e, next) => {
    if (e.agentId !== undefined) {
      await empiezaAgente($, e.agentId)
    } else {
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
      await miraAjuste($)
    }

    return next(e)
  })

  // Al encender o apagar ultracode la app relee los ajustes: se mira justo después, que en el
  // momento aún trae los de antes. Si quien lee es otro plugin no cuenta: se avisarían sin fin.
  on('settings.read', async ($, e, next) => {
    const ajustes = await next(e)
    if (e.source === undefined && next.origin.plugin === 'engine') {
      repasoAjuste?.cancel()
      repasoAjuste = $.clock.after(50, () => void miraAjuste($, true))
    }
    return ajustes
  }).catch(siFalla)

  // De cada nota que el motor mete en la conversación mira el tipo, nunca el contenido.
  on('session.append', { door: 'attachment' }, async ($, e, next) => {
    const nota = e.agentId === undefined ? e.message.name : undefined
    if (nota === 'ultra_effort_enter' || nota === 'ultra_effort_exit') {
      await apuntaUltra($, () => ({ modo: nota === 'ultra_effort_enter' }))
    } else if (nota === 'workflow_keyword_request') {
      await apuntaUltra($, () => ({ palabra: true }))
    }

    return next(e)
  }).catch(siFalla)

  // Así cambia en el acto, sin esperar al próximo mensaje: manda lo que responde.
  on('command.run', { command: 'effort' }, async ($, e, next) => {
    const hecho = await next(e)
    const dice = hecho.text ?? ''
    const pide = dice === '' ? /^\s*ultracode(?:\s+(on|off))?\s*$/i.exec(e.args) : null
    if (pide !== null || /\bUltracode (on|off)\b/.test(dice)) {
      const modo = pide ? pide[1]?.toLowerCase() !== 'off' : /\bUltracode on\b/.test(dice)
      await apuntaUltra($, () => ({ modo }))
    }

    return hecho
  }).catch(siFalla)

  // Con /clear o /resume sigue el proceso, pero la sesión es otra.
  on('session.end', { reason: ['clear', 'resume'] }, async ($, e, next) => {
    const ajuste = (await ajusteUltra($)) ?? null
    await apuntaUltra($, () => ({ ...SIN_ULTRA, ajuste, modo: ajuste === true }))
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.agentId !== undefined) {
      void trabajaCopia($, e.agentId, String(e.tool))
      return next(e)
    }
    sosiego?.cancel()
    enCurso += 1
    const tarea = tareaDe(String(e.tool))
    const esFlujo = e.tool === 'Workflow'
    if (esFlujo) {
      await apuntaUltra($, p => ({ flujos: p.flujos + 1 }))
    }
    if (e.tool === 'Agent' || e.tool === 'Workflow') {
      // Los llama y, si se queda esperándolos, los administra.
      faena = { tarea: AL_MANDO.pose, detalle: AL_MANDO.texto, hace: undefined }
      await cambia($, () => ({ estado: 'trabaja', ...faena }))
      await gesto($, tarea, LLAMADA_MS)
    } else {
      faena = { tarea: tarea.pose, detalle: tarea.texto, hace: tarea.hace }
      await cambia($, () => ({ estado: 'trabaja', ...faena }))
    }
    try {
      return await next(e)
    } finally {
      if (esFlujo) {
        await apuntaUltra($, p => ({ flujos: Math.max(0, p.flujos - 1) }))
      }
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
  }).catch(siFalla)

  // Un permiso o una pregunta pendientes: la gatita avisa de que toca responder.
  on('session.state', async ($, e, next) => {
    ocupada = e.status !== 'idle'
    if (ocupada) {
      await recupera($)
    } else {
      deAntes = []
      aMedias = false
      // El sueño cuenta desde que no queda nada en marcha.
      aDormirLuego($)
    }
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
      // Con un agente en marcha la sesión no queda libre: si lo está, no hay ninguno.
      if (e.status === 'idle') {
        enMarcha.clear()
        await juntaTodas($)
        await apuntaUltra($, () => ({ palabra: false, flujos: 0 }))
      }
      const { estado } = await read($, animo)
      if (e.status === 'idle' && estado !== 'calma') {
        await cambia($, () => ({ estado: 'calma', detalle: '' }))
      } else if (e.status === 'busy' && estado === 'espera') {
        // Con una herramienta en marcha, suya o de un agente al que espera, sigue con ella.
        await cambia($, () =>
          enCurso > 0 ? { estado: 'trabaja', ...faena } : { estado: 'piensa', detalle: '' },
        )
      }
    }

    return next(e)
  })

  // De las tareas de fondo solo mira si queda alguna. Cuando una acaba empieza otro turno. Si uno
  // se interrumpe no pasa por aquí: vale lo último que se supo.
  on('classic.Stop', async ($, e, next) => {
    const queda = (e.background_tasks ?? []).some(t => t.status === 'running')
    await update($, deFondo, () => queda)
    return next(e)
  }).catch(siFalla)

  on('turn.complete', async ($, e, next) => {
    if (e.agentId !== undefined) {
      enMarcha.delete(e.agentId)
      deAntes = deAntes.filter(c => c.id !== e.agentId)
      await junta($, e.agentId)
    } else {
      sosiego?.cancel()
      aMedias = false
      enCurso = 0
      await cambia($, () => ({ estado: 'calma', detalle: '' }))
      await gesto(
        $,
        e.reason === 'answer' ? { pose: 'heart', texto: '¡Listo!' }
        : e.reason === 'aborted' ? { pose: 'shy', texto: '¡Ay! Ya paro', hace: '¡Ya paro!' }
        : { pose: 'shy', texto: 'Algo salió mal…', hace: 'Algo falló' },
      )
      aDormirLuego($)
      viveLuego($)
      await apuntaUltra($, () => ({ palabra: false }))
    }

    return next(e)
  })

  // Una superficie que ya no está no estrecha el paseo de las demás.
  on('session.detach', ($, e, next) => {
    topes.delete(e.surface)
    return next(e)
  })

  on('command.run', { command: 'gatita' }, async ($, e) => {
    const [dicha = '', numero = ''] = e.args.trim().toLowerCase().split(/\s+/)
    const orden = ordenDe(dicha)
    const habla = await read($, idioma)
    const di = (es: string, en: string) => ({ text: habla === 'en' ? en : es })
    const pon = async (v: Vista) => {
      await update($, vista, () => v)
      await $.store.set('vista', v)
    }

    switch (orden) {
      case 'completa':
      case 'asomada':
        await pon(orden)
        return di(`Gatita ${orden}.`, orden === 'completa' ? 'Full kitty.' : 'Peeking kitty.')
      case 'oculta':
        await pon('oculta')
        return di('Gatita escondida. Vuelve con /gatita.', 'Kitty hidden. Bring her back with /gatita.')
      case 'quieta':
      case 'animada':
        await update($, seMueve, () => orden === 'animada')
        await $.store.set('seMueve', orden === 'animada')
        return di(`Gatita ${orden}.`, orden === 'animada' ? 'Kitty animated.' : 'Kitty still.')
      case 'english':
      case 'español': {
        const nuevo: Idioma = orden === 'english' ? 'en' : 'es'
        await update($, idioma, () => nuevo)
        await $.store.set('idioma', nuevo)
        await registra($, nuevo)
        return {
          text:
            nuevo === 'en' ?
              'The kitty speaks English now. Go back with /gatita español.'
            : 'La gatita habla español. Para el inglés, /gatita english.',
        }
      }
      case 'divide': {
        const n = Math.min(MAX_COPIAS, Math.max(1, Math.round(Number(numero)) || 4))
        await demuestra($, n)
        return di(
          `Así se divide con ${n === 1 ? 'un agente' : `${n} agentes`} (es una demostración).`,
          `This is how she splits with ${n === 1 ? 'one agent' : `${n} agents`} (just a demo).`,
        )
      }
      case 'ultra': {
        finMuestra?.cancel()
        if ((await read($, ultra)) !== 'si') {
          await apuntaUltra($, () => ({ prueba: true }))
          finMuestra = $.clock.after(MUESTRA_MS, () => void apuntaUltra($, () => ({ prueba: false })))
          return di(
            'Así se ve la línea de ultracode (es una muestra, se quita sola).',
            'This is the ultracode line (just a preview, it goes away by itself).',
          )
        }
        await apuntaUltra($, () => ({ modo: false, palabra: false, prueba: false }))
        return (await read($, ultra)) === 'si' ?
            di(
              'Hay un workflow en marcha: la línea se quita cuando acabe.',
              'A workflow is running: the line goes away when it ends.',
            )
          : di('Línea de ultracode quitada.', 'Ultracode line removed.')
      }
      case 'camina': {
        if ((await read($, copias)).length > 0) {
          return di(
            'Ahora está dividida: pasea cuando vuelva a ser una.',
            'She is split right now: she walks once she is one again.',
          )
        }
        if (tope < TRANCO) {
          return di('Aquí no hay sitio para pasear.', 'There is no room to walk here.')
        }
        // Desde donde va ahora: a mitad de un paseo, `x` es el sitio del que salió.
        const x = donde(await read($, animo), await $.clock.now())
        const sale = await camina($, x > tope / 2 ? 0 : tope)
        return sale ?
            di('La gatita sale de paseo.', 'The kitty goes for a walk.')
          : di(
              'Ahora está trabajando: pasea cuando termine.',
              'She is working right now: she walks when she is done.',
            )
      }
      case 'mimo':
        await mima($)
        return { text: '♥' }
      case '':
        await pon((await read($, vista)) === 'oculta' ? 'completa' : 'oculta')
        return (await read($, vista)) === 'oculta' ?
            di('Gatita escondida. Vuelve con /gatita.', 'Kitty hidden. Bring her back with /gatita.')
          : di('Aquí está la gatita.', 'Here is the kitty.')
      default:
        return { text: AYUDA[habla].usa }
    }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const modo = await read($, vista)
    if (e.props.hasSurvey || modo === 'oculta') {
      reloj?.cancel()
      reloj = undefined
      return next(e)
    }

    const leido = await read($, animo)
    const cuantos = await read($, mimos)
    const mueve = await read($, seMueve)
    const todas = await read($, copias)
    const activas = todas.filter(c => c.fase !== 'sale')
    const conUltra = activas.some(c => c.esUltra)
    const habla = await read($, idioma)
    const ingles = habla === 'en'
    const t = (dicho: string) => traduce(habla, dicho)
    // La tarea de un agente es de quien la escribió: solo se traducen las de la demostración.
    const tareaDeCopia = (c: Copia) => (c.id.startsWith('demo-') ? t(c.tarea) : c.tarea)
    const varios = `${activas.length} ${ingles ? 'agents' : 'agentes'}`
    const agentes =
      activas.length === 0 ? ''
      : `${conUltra ? 'Ultracode · ' : ''}${activas.length > 1 ? varios : ingles ? '1 agent' : '1 agente'}`
    const alCargo =
      ingles ? `Managing ${activas.length === 1 ? 'one agent' : varios}`
      : `Administrando a ${activas.length === 1 ? 'un agente' : varios}`
    const boton = `♥ ${ingles ? 'Pet' : 'Dar mimo'} · ${cuantos}`

    if (e.surface === 'terminal') {
      const { Box, Button, Raster, Text } = $.ui.resolve(e)
      const total = Math.min(300, e.props.bodyColumns - 24)
      const lineas = activas.length > 0 ? 2 : 1
      const cabe = e.props.maxRows >= CELDAS.filas + lineas && total >= CELDAS.columnas
      const suyo = Math.max(0, total - CELDAS.columnas) * 3
      const a = await mide($, e.surface, suyo, leido)
      const visto = escena(a, activas.length > 0)
      const { pose } = visto
      const texto = t(visto.texto)
      const hace = t(visto.hace ?? visto.texto)
      // Aquí no hay letreros a los que dejar sitio (lo que hacen va en una línea), pero
      // si la app también está mirando, manda la suya.
      if (topes.size === 1) {
        ancha = SEPARACION
      }
      const lugares = sitios(Math.min(a.x, suyo), suyo)
      const cuadro = (ahora: number) =>
        celdas(
          [
            ...activas
              .filter(c => c.hueco < lugares.length)
              .sort((p, q) => q.hueco - p.hueco)
              .map(c => ({
                pose: c.pose,
                columna: Math.round(lugares[c.hueco]!.x / 3),
              })),
            {
              pose,
              columna: Math.min(total - CELDAS.columnas, Math.round(donde(a, ahora) / 3)),
            },
          ],
          mueve ? paso >> 1 : 0,
          total,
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
          {(texto !== '' || agentes !== '') && (
            <Text bold color="claude">
              {[agentes === '' ? texto : texto || hace, agentes].filter(t => t !== '').join(' · ')}
            </Text>
          )}
          {activas.length > 0 && (
            <Text dimColor wrap="truncate-end">
              {activas
                .map(c => (c.tarea === '' ? t(c.hace) : `${tareaDeCopia(c)}: ${t(c.hace)}`))
                .join(' · ')}
            </Text>
          )}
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

    const { Box, Button, Svg, Text } = $.ui.resolve(e)
    const escala = ESCALA[modo]
    // Una columna mide unos 7 px o más; el botón se queda con el extremo derecho.
    const cabe = Math.floor((e.props.bodyColumns * 7 - 150) / escala)
    // Múltiplo de 5, por lo mismo que ALTO.
    const ancho = Math.max(ANCHO + 4, cabe - (cabe % 5))
    const suyo = ancho - ANCHO
    const a = await mide($, e.surface, suyo, leido)
    const visto = escena(a, activas.length > 0)
    const { pose } = visto
    const texto = t(visto.texto)
    const hace = t(visto.hace ?? visto.texto)
    ancha = separada(modo)

    const x = Math.min(a.x, suyo)
    const tamano = {
      width: Math.round(ancho * escala),
      height: Math.round(ALTO[modo] * escala),
    }
    const juntas = (await read($, apretada)) || noCaben(x, activas.length, suyo)
    const separacion = juntas ? SEPARACION : ancha
    const lugares = sitios(x, suyo, separacion)
    const xDe = (hueco: number) => lugares[hueco]?.x ?? x
    const xAntes = (hueco: number) => sitios(x, suyo, ancha)[hueco]?.x ?? xDe(hueco)
    // Las más lejanas, primero: al volver pasan por detrás de las cercanas.
    const visibles = todas
      .filter(c => c.hueco < lugares.length)
      .sort((p, q) => q.hueco - p.hueco)
    const dividida = todas.length > 0
    const seDivide = mueve && visibles.some(c => c.fase === 'llega' && c.origen < 0)
    const conLetreros = dividida && separacion === ancha
    const puestas = visibles.filter(c => c.fase === 'aqui' || c.fase === 'pasa' || c.fase === 'corre')
    const letreros = [{ x, texto: hace }, ...puestas.map(c => ({ x: xDe(c.hueco), texto: t(c.hace) }))]
      .filter(l => conLetreros && l.texto !== '')
    // Solo crecen las estrellas y los letreros: los demás dibujos no se vuelven a cargar.
    const crecida = { ...tamano, height: Math.round((ALTO[modo] + PIE[modo]) * escala) }
    const alto = (dividida ? crecida : tamano).height
    const zonas = dividida ?
        enFranjas(
          [
            {
              id: 'gatita', x, tarea: '',
              detalle:
                visto.texto === AL_MANDO.texto && activas.length > 0 ? alCargo
                : texto || hace || t('Descansando'),
            },
            ...puestas.map(c => ({
              ...c, x: xDe(c.hueco), tarea: tareaDeCopia(c), detalle: t(c.detalle),
            })),
          ],
          separacion, ancho, escala,
        )
      : []
    // Dividida, el globo taparía a la de al lado: lo que dice va en su letrero.
    const dibujo = {
      pose, encuadre: modo, ancho, x, volteada: a.volteada, seMueve: mueve,
      texto: dividida ? '' : texto, corto: hace,
      paseo: a.paseo ?? undefined,
    }
    // Si el globo no cabe, lo que dice va sobre el botón, en corto si entero no cabe ahí.
    const sinGlobo = !dividida && !a.paseo && globo(dibujo) === null
    const libre = e.props.bodyColumns * 7 - tamano.width - 8
    const aparte = texto.length * LETRA_BOTON <= libre ? texto : hace
    const morado = await read($, ultra)

    // Lo flotante se pinta encima de lo demás, en orden. La línea va primero y todo lo otro flota
    // después: así ni tapa a la gatita ni se queda con los clics. El alto lo pone un hueco vacío.
    return (
      <Box width="100%">
        <Box
          position="absolute" top={-FUERA.filas} bottom={-FUERA.filas}
          left={-FUERA.columnas} right={-FUERA.columnas}
        >
          {morado !== 'no' && (
            <Svg
              source={svgUltra({ fase: morado, seMueve: mueve })}
              alt="Ultracode"
              width={DE_SOBRA}
              height={alto + FUERA.alto}
            />
          )}
        </Box>
        <Box
          position="absolute" top={0} bottom={0} left={0} right={0}
          alignItems="flex-end" justifyContent="space-between" gap="sm"
        >
          <Box flexShrink={0}>
            {dividida && (
              <Svg
                source={svgFondo({ encuadre: modo, ancho, seMueve: mueve, conEstrellas: conUltra })}
                alt={agentes}
                {...crecida}
              />
            )}
            {visibles.map(c => (
              <Box key={`copia-${c.id}`} position="absolute" top={0} left={0}>
                <Svg
                  source={svgCopia({
                    pose: c.pose,
                    encuadre: modo,
                    ancho,
                    x: xDe(c.hueco),
                    origen:
                      c.fase === 'sale' ? x
                      : c.fase === 'pasa' ? xAntes(c.hueco)
                      : xDe(c.origen),
                    fase: c.fase === 'corre' ? 'pasa' : c.fase,
                    retraso: c.retraso,
                    turno: c.hueco + 1,
                    seMueve: mueve,
                  })}
                  alt={`${ingles ? 'Copy' : 'Copia'}: ${t(ALT[c.pose])}`}
                  {...tamano}
                />
              </Box>
            ))}
            <Box key="gatita" {...(dividida ? { position: 'absolute', top: 0, left: 0 } : {})}>
              <Svg
                source={svg(dibujo)}
                alt={texto === '' ? t(ALT[pose]) : `${t(ALT[pose])}: ${texto}`}
                {...tamano}
              />
            </Box>
            {seDivide && (
              <Box key="destello" position="absolute" top={0} left={0}>
                <Svg source={svgDestello(dibujo)} alt="" {...tamano} />
              </Box>
            )}
            {letreros.length > 0 && (
              <Box key="letreros" position="absolute" top={0} left={0}>
                <Svg
                  source={svgLetreros({ encuadre: modo, ancho, letreros })}
                  alt={`${ingles ? 'Signs' : 'Letreros'}: ${letreros.map(l => l.texto).join(', ')}`}
                  {...crecida}
                />
              </Box>
            )}
            {zonas.length > 0 && (
              <Box position="absolute" top={0} left={0} width="100%" height="100%">
                {zonas.flatMap(z => [
                  <Box width={z.hueco} height="100%" flexShrink={0} />,
                  <Box key={`mira-${z.id}`} width={z.ancho} height="100%" flexShrink={0}>
                    <Box
                      position="absolute" top={0} {...(z.aLaDerecha ? { right: 0 } : { left: 0 })}
                      width={z.tarjeta} flexDirection="column" paddingX={1}
                      borderStyle="round" borderColor="#EF916B" backgroundColor="#FCEBD7"
                      display="none" hover={{ display: 'flex' }}
                    >
                      {z.tarea !== '' && <Text weight="bold" color="#3D2B1F" maxLines={2}>{z.tarea}</Text>}
                      <Text color="#3D2B1F" wrap="truncate-end">{z.detalle}</Text>
                    </Box>
                  </Box>,
                ])}
              </Box>
            )}
          </Box>
          <Box flexDirection="column" alignItems="flex-end">
            {dividida && texto !== '' && (!conLetreros || a.estado === 'espera') && (
              <Text bold>{texto}</Text>
            )}
            {agentes !== '' && <Text bold color="claude">{agentes}</Text>}
            {sinGlobo && texto !== '' && <Text bold wrap="truncate-end">{aparte}</Text>}
            <Button key="mimo" label={boton} onPress={() => mima($)} />
          </Box>
        </Box>
        <Svg source={HUECO} alt="" width={1} height={alto} />
      </Box>
    )
  })
}
