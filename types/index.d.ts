export type Pose =
  | 'idle'
  | 'camina'
  | 'teclea'
  | 'helper'
  | 'think'
  | 'sleep'
  | 'heart'
  | 'hug'
  | 'shy'

/** Lo que hace Claude: nada, pensar, usar una herramienta o esperar a la persona. */
export type Estado = 'calma' | 'piensa' | 'trabaja' | 'espera'

export type Gesto = { pose: Pose; texto: string }

export type Animo = {
  estado: Estado
  /** Con qué pose trabaja, según la herramienta, y qué dice. */
  tarea: Pose
  detalle: string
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

export type Vista = 'completa' | 'asomada' | 'oculta'

declare module 'claude-code' {
  interface PluginState {
    'mascot-v2': {
      animo: Shaped<Animo>
      mimos: number
      vista: Vista
      seMueve: boolean
    }
  }
}
