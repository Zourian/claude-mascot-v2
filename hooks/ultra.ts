// La línea morada de ultracode, alrededor de la banda: los píxeles, los colores y los
// tiempos de la casilla de la app móvil, solo en el borde.

/** Lo que tarda en recogerse al apagarse. */
export const SALE_MS = 320
const ENTRA = '.7s'

/** Cada píxel de la línea y su hueco, en px: al 125% caen en píxeles enteros. */
const LLENO = 3.2
const HUECO = 0.8
const REPOSO = '#3d298c'
/** Las dos luces que dan vueltas, de fuera a dentro: tono y qué % del contorno ocupa. */
const LUZ = [['#5d45d2', 16], ['#7c69db', 11], ['#aea1f0', 6], ['#f1ebfc', 2]] as const
const FLASH = '#f1ebfc'
/** Media vuelta; como hay dos luces, ahí se repite. */
const MEDIA = '5s'

// El contorno mide 100 y empieza arriba a la izquierda, así que el 50 es abajo a la derecha:
// de ahí salen los dos extremos, y ahí vuelven.
const NADA = '0 50 0 50'
const TODO = '0 0 100 0'

/**
 * El dibujo mide lo que mida su hueco: va en porcentajes, y así no hay que saber el ancho de la
 * banda ni volver a cargarlo cuando cambia. Encendido incluye la entrada y, detrás, el bucle.
 */
export const svgUltra = ({ fase, seMueve }: { fase: 'si' | 'sale'; seMueve: boolean }): string => {
  const marco = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"'
  if (fase === 'sale' && !seMueve) {
    return `${marco}/>`
  }
  const linea = (color: string, resto: string) =>
    `<rect class="r" stroke="${color}" ${resto}/>`
  const vueltas = LUZ.map(([color, largo]) =>
    linea(color, `pathLength="100" stroke-dasharray="0 ${LUZ[0][1] - largo} ${largo} ${50 - LUZ[0][1]}"`),
  ).join('')

  let css =
    `.r{x:2px;y:2px;width:calc(100% - 4px);height:calc(100% - 4px);rx:10px;fill:none;stroke-width:${LLENO}px}`
  let dentro = linea(REPOSO, 'pathLength="100"')
  if (seMueve && fase === 'si') {
    css +=
      `.b .r{animation:b ${ENTRA} ease-in both}@keyframes b{0%{stroke-dasharray:${NADA}}to{stroke-dasharray:${TODO}}}` +
      `.f .r{animation:f ${ENTRA} ease-in both}` +
      '@keyframes f{0%{stroke-dasharray:0 46 4 0 4 46}99%{opacity:1}to{stroke-dasharray:0 0 4 92 4 0;opacity:0}}' +
      // Las luces esperan a que la línea se cierre. A saltos, veinte por segundo como la caminata.
      `.l{animation:l ${ENTRA} step-end both}@keyframes l{0%{opacity:0}to{opacity:1}}` +
      `.l .r{animation:v ${MEDIA} steps(100) infinite}@keyframes v{to{stroke-dashoffset:-50px}}`
    dentro =
      `<g class="b">${dentro}</g><g class="l">${vueltas}</g>` +
      `<g class="f">${linea(FLASH, 'pathLength="100"')}</g>`
  } else if (seMueve) {
    css +=
      `.b .r{animation:b ${SALE_MS / 1000}s ease-out forwards}` +
      `@keyframes b{0%{stroke-dasharray:${TODO}}99%{opacity:1}to{stroke-dasharray:${NADA};opacity:0}}`
    dentro = `<g class="b">${dentro}</g>`
  }

  return (
    `${marco}><style>${css}</style>` +
    '<mask id="p" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">' +
    `${linea('#fff', `stroke-dasharray="${LLENO} ${HUECO}"`)}</mask>` +
    `<g mask="url(#p)">${dentro}</g></svg>`
  )
}
