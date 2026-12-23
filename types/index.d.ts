export type Pose =
  | 'idle'
  | 'camina'
  | 'teclea'
  | 'helper'
  | 'administra'
  | 'think'
  | 'sleep'
  | 'heart'
  | 'hug'
  | 'shy'

/** Lo que hace Claude: nada, pensar, usar una herramienta o esperar a la persona. */
export type Estado = 'calma' | 'piensa' | 'trabaja' | 'espera'

/** `hace` es lo mismo que `texto`, en corto, para el letrero; sin él vale `texto`. */
export type Gesto = { pose: Pose; texto: string; hace?: string }

export type Animo = {
  estado: Estado
  /** Con qué pose trabaja, según la herramienta, y qué dice. */
  tarea: Pose
  detalle: string
  hace?: string
  /** Algo breve (un mimo, una ocurrencia suya) que tapa el estado un momento. */
  gesto: Gesto | null
  /** La persona está escribiendo en la barra. */
  escribe: boolean
  dormida: boolean
  /** Dónde está, en píxeles del sprite, y hacia dónde camina desde `desde`. */
  x: number
  volteada: boolean
  paseo: { hasta: number; ms: number; desde: number } | null
}

/** Una copia de la gatita: hay una por cada agente en marcha. */
export type Copia = {
  /** El agente al que representa. */
  id: string
  /** Lo lanzó un workflow, que es como trabaja ultracode. */
  esUltra: boolean
  /** Qué hueco ocupa, contando desde la gatita; los que no caben no se dibujan. */
  hueco: number
  pose: Pose
  /** Lo que dice su letrero, eso mismo entero, y la tarea que le encargaron. */
  hace: string
  detalle: string
  tarea: string
  /**
   * `pasa`: ya estaba, y se juntan todas más. `corre`: ya estaba, y ocupa el hueco que dejó una de
   * su lado al irse.
   */
  fase: 'llega' | 'aqui' | 'pasa' | 'corre' | 'sale'
  /** El hueco de la copia de la que se desprende, o si se corre, el que deja; -1, la gatita. */
  origen: number
  /** Cuándo empieza a desprenderse, y cuánto esperó para ello. */
  nace: number
  retraso: number
}

/** La línea morada de ultracode: apagada, encendida o apagándose. */
export type Ultra = 'no' | 'si' | 'sale'

/** Por qué está puesta la línea; también la ponen las copias de un workflow. */
export type PorUltra = {
  /** Lo último que se vio en el ajuste `ultracode`; `null`, sin poner. */
  ajuste: boolean | null
  /** El modo está encendido en la sesión. */
  modo: boolean
  /** El turno en curso lleva la palabra clave. */
  palabra: boolean
  /** Cuántos `Workflow` tiene Claude en marcha. */
  flujos: number
  /** Lo pidió la persona con `/gatita ultra`. */
  prueba: boolean
}

/** Las dos variantes: la española, que es la de siempre, y la inglesa. */
export type Idioma = 'es' | 'en'

export type Vista = 'completa' | 'asomada' | 'oculta'

declare module 'claude-code' {
  interface PluginState {
    'mascot-v2': {
      animo: Shaped<Animo>
      copias: Shaped<Copia[]>
      /** No cupieron todas con letrero: van juntas hasta que no quede ninguna. */
      apretada: boolean
      ultra: Ultra
      porUltra: Shaped<PorUltra>
      mimos: number
      vista: Vista
      seMueve: boolean
      idioma: Idioma
      deFondo: boolean
    }
  }
}
