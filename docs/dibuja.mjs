// Dibuja las imágenes de la portada con los mismos sprites y animaciones del mod.
// Para rehacerlas, desde la carpeta del repositorio: node docs/dibuja.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// El mod importa sin extensión, y Node la pide.
registerHooks({
  resolve: (que, donde, sigue) =>
    sigue(que.startsWith('.') && !/\.\w+$/.test(que) ? `${que}.ts` : que, donde),
})
const { ALTO, ANCHO, separada, sitios, svg, svgCopia, svgDestello, svgFondo, svgLetreros } =
  await import('../hooks/dibujo.ts')
const { traduce } = await import('../hooks/idioma.ts')
const { PALETA } = await import('../hooks/sprites.ts')
const { svgUltra } = await import('../hooks/ultra.ts')

const DIA = { pared: '#DCD5FA', repisa: '#B7ABEF', canto: '#7C69DB' }
const NOCHE = { pared: '#1E1547', repisa: '#2C2062', canto: '#5D45D2' }
const TINTA = '#3D2B1F'
const CREMA = '#FCEBD7'
const NARANJA = '#EF916B'
const LETRA = "font-family=\"system-ui,'Segoe UI',sans-serif\" font-weight=\"600\""
const FIJA =
  "font-family=\"ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace\" font-size=\"17\""

const r = n => +n.toFixed(4)
const escapa = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
/** Una caja con las esquinas mordidas, como los globos y los letreros del mod. */
const caja = (x, y, w, h, c = 4) =>
  `M${x + c} ${y}H${x + w - c}V${y + c}H${x + w}V${y + h - c}H${x + w - c}V${y + h}H${x + c}V${y + h - c}H${x}V${y + c}H${x + c}z`

/** Las reglas de primer nivel de un CSS: [selector, cuerpo]. */
const reglas = css => {
  const salen = []
  let [hondo, desde, abre] = [0, 0, 0]
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{' && hondo++ === 0) {
      abre = i
    } else if (css[i] === '}' && --hondo === 0) {
      salen.push([css.slice(desde, abre).trim(), css.slice(abre + 1, i)])
      desde = i + 1
    }
  }
  return salen
}

/**
 * Una imagen: junta dibujos del mod en un solo SVG. Cada uno lleva su propio CSS con los mismos
 * nombres, así que al meterlo se le pone apellido. Con `vuelta`, en segundos, todo se repite.
 */
const imagen = (ancho, alto, vuelta = 0) => {
  let css = ''
  let cuerpo = ''
  let n = 0
  const cien = s => `${r((s * 100) / vuelta)}%`

  /** Lo que pasa una vez, a partir de `desde`, se repite en cada vuelta. */
  const repite = (nombre, decl, pasos, desde) => {
    const [, dura, unidad, resto] = /^\S+ ([\d.]+)(ms|s) step-end ?(.*)$/.exec(decl)
    const seg = Number(dura) / (unidad === 'ms' ? 1000 : 1)
    const espera = Number(/([\d.]+)ms both/.exec(resto)?.[1] ?? 0) / 1000
    const veces = Number(/^\d+$/.exec(resto)?.[0] ?? 1)
    const valores = reglas(pasos).flatMap(([cuando, v]) =>
      cuando.split(',').map(c => [c === 'to' ? 100 : Number.parseFloat(c), v]))
    let sale = `0%{${valores[0][1]}}`
    for (let k = 0; k < veces; k++) {
      for (const [p, v] of valores) {
        sale += `${cien(desde + espera + (k + p / 100) * seg)}{${v}}`
      }
    }
    return [`animation:${nombre} ${vuelta}s step-end infinite`, sale]
  }

  /** Un dibujo del mod, en píxeles del sprite. `desde`: cuándo pasa lo que pasa una vez. */
  const mete = (dibujo, desde) => {
    const id = `d${n++}`
    let suyo = ''
    const dentro = dibujo
      .replace(/^<svg[^>]*>|<\/svg>$/g, '')
      .replace(/<style>([\s\S]*?)<\/style>/g, (_, c) => {
        suyo += c.startsWith('.A{stroke') ? '' : c
        return ''
      })
      .replace('<g transform="scale(0.8)">', '<g>')
      .replaceAll('id="p"', `id="p${id}"`).replaceAll('url(#p)', `url(#p${id})`)
    const todas = reglas(suyo.replace(/\/\*.*?\*\//g, ''))
    const pasos = new Map(todas.filter(([s]) => s.startsWith('@')).map(([s, c]) => [s.slice(11), c]))
    const usados = new Set()
    for (const [selector, decl] of todas.filter(([s]) => !s.startsWith('@'))) {
      const suya = selector.split(',').map(s => `.${id} ${s}`).join()
      const nueva = decl
        .replace(/animation:([\w-]+) ([^;]*)/, (entera, nombre, resto) => {
          usados.add(nombre)
          if (desde === undefined || resto.includes('infinite') || !pasos.has(nombre)) {
            return `animation:${nombre}${id} ${resto}`
          }
          const [a, k] = repite(`${nombre}${id}`, entera.slice(10), pasos.get(nombre), desde)
          pasos.set(nombre, k)
          return a
        })
        .replace(/animation-name:([\w,-]+)/, (_, nombres) =>
          `animation-name:${nombres.split(',').map(v => (usados.add(v), v + id)).join()}`)
      css += `${suya}{${nueva}}`
    }
    for (const nombre of usados) {
      css += `@keyframes ${nombre}${id}{${pasos.get(nombre)}}`
    }
    // La línea de ultracode usa letras sueltas para otra cosa: a ella no le tocan las tintas.
    return `<g class="${id}${dibujo.includes('.A{stroke') ? ' px' : ''}">${dentro}</g>`
  }

  /** Se ve solo en esos ratos de la vuelta, cada uno [desde, hasta]. */
  const ratos = (cuando, contenido, siempre = false) => {
    const id = `r${n++}`
    let pasos = '0%{visibility:hidden}'
    for (const [a, b] of cuando) {
      pasos += `${cien(a)}{visibility:visible}` + (b < vuelta ? `${cien(b)}{visibility:hidden}` : '')
    }
    // Sin animación (quien pide menos movimiento) queda solo lo marcado con `siempre`.
    css += `.${id}{visibility:${siempre ? 'visible' : 'hidden'};animation:${id} ${vuelta}s step-end infinite}@keyframes ${id}{${pasos}}`
    return `<g class="${id}">${contenido}</g>`
  }

  return {
    mete, ratos, cien,
    css: mas => { css += mas },
    pon: mas => { cuerpo += mas },
    /** Los dibujos del mod van a `escala` px por píxel, con el suelo a `ALTO` de `arriba`. */
    escena: (escala, arriba, contenido) => {
      cuerpo += `<g transform="translate(0 ${arriba}) scale(${escala})">${contenido}</g>`
    },
    guarda: nombre => {
      const tintas = Object.entries(PALETA).map(([l, c]) => `.px .${l}{stroke:${c}}`).join('')
      const todo =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" shape-rendering="crispEdges">` +
        `<style>${tintas}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
        `<clipPath id="marco"><path d="${caja(0, 0, ancho, alto, 8)}"/></clipPath>` +
        `<g clip-path="url(#marco)">${cuerpo}</g></svg>\n`
      writeFileSync(new URL(`img/${nombre}.svg`, import.meta.url), todo)
      console.log(nombre.padEnd(16), `${ancho}x${alto}`, `${Math.round(todo.length / 1024)} KB`)
    },
  }
}

/** La pared y la repisa donde pisa; en su canto van los letreros. */
const cuarto = (ancho, alto, suelo, repisa, { pared, repisa: tabla, canto }) =>
  `<path fill="${pared}" d="M0 0h${ancho}v${alto}h-${ancho}z"/>` +
  `<path fill="${tabla}" d="M0 ${suelo}h${ancho}v${repisa}h-${ancho}z"/>` +
  `<path fill="${canto}" d="M0 ${suelo}h${ancho}v4h-${ancho}z"/>`

const estrellas = (ancho, alto, cuantas) => {
  let sale = ''
  for (let i = 0; i < cuantas; i++) {
    const [x, y] = [(i * 137 + 23) % (ancho - 20), 16 + ((i * 61) % (alto - 30))]
    sale += `<path fill="${i % 3 ? '#7C69DB' : '#AEA1F0'}" d="M${x + 2} ${y}h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/>`
  }
  return sale
}

/** Lo que dice, junto a la cabeza: el globo del mod, a la medida de estas imágenes. */
const anchoGlobo = (texto, tamano = 17) => Math.ceil(texto.length * tamano * 0.545 + tamano * 1.5)
const globo = (x, y, texto, tamano = 17) => {
  const [w, h] = [anchoGlobo(texto, tamano), tamano * 2]
  return (
    `<path fill="${CREMA}" stroke="${NARANJA}" stroke-width="2" d="${caja(x, y, w, h)}"/>` +
    `<path fill="${NARANJA}" d="M${x} ${y + h / 2 - 4}h-7v7h7z"/>` +
    `<text x="${x + w / 2}" y="${y + h / 2 + tamano * 0.35}" text-anchor="middle" ${LETRA} font-size="${tamano}" fill="${TINTA}">${escapa(texto)}</text>`
  )
}

const COMPLETA = { encuadre: 'completa', seMueve: true }

/** Un turno entero, en bucle: lo que pasa sale en la barra y ella hace lo suyo. */
const portada = idioma => {
  const t = texto => traduce(idioma, texto)
  const [di, W, K, V] = [(en, es) => (idioma === 'en' ? en : es), 800, 2, 28]
  const [ancho, x, arriba] = [W / K, 152, 8]
  const suelo = arriba + ALTO.completa * K
  const im = imagen(W, suelo + 50 + 76, V)
  im.pon(cuarto(W, suelo + 126, suelo, 50, DIA))

  const una = (pose, desde) => im.mete(svg({ ...COMPLETA, pose, ancho, x }), desde)
  const huecos = sitios(x, ancho - ANCHO, separada('completa'))
  const [PARTE, CAMBIA, JUNTA] = [12, 14.4, 19]
  const agentes = ['teclea', 'helper'].map((pose, i) => {
    const copia = (como, fase, desde) =>
      im.mete(svgCopia({
        ...COMPLETA, pose: como, fase, ancho, x: huecos[i].x, origen: x, turno: i + 1,
        retraso: fase === 'llega' ? i * 220 : 0,
      }), desde)
    const parte = CAMBIA + i * 0.6
    return {
      x: huecos[i].x,
      dibujo:
        im.ratos([[PARTE, parte]], copia('think', 'llega', PARTE)) +
        im.ratos([[parte, JUNTA]], copia(pose, 'aqui'), true) +
        im.ratos([[JUNTA, JUNTA + 0.7]], copia(pose, 'sale', JUNTA)),
    }
  })

  // Pasea: va, se da la vuelta y vuelve. Tres píxeles cada 50 ms, lo que pisa cada cuadro.
  const [SALE, LEJOS] = [22, 150]
  const tarda = LEJOS / 60
  im.css(
    `.va{animation:va ${V}s step-end infinite}@keyframes va{0%{transform:none}` +
    `${im.cien(SALE)}{transform:none;animation-timing-function:steps(${LEJOS / 3})}` +
    `${im.cien(SALE + tarda)}{transform:translateX(${LEJOS}px);animation-timing-function:steps(${LEJOS / 3})}` +
    `${im.cien(SALE + 2 * tarda)}{transform:none}}` +
    `.gira{animation:gira ${V}s step-end infinite}@keyframes gira{0%{transform:none}` +
    `${im.cien(SALE + tarda)}{transform:translateX(${2 * x + ANCHO}px) scaleX(-1)}}`,
  )
  const paseo = im.mete(svg({ ...COMPLETA, pose: 'camina', ancho, x, volteada: true }))

  im.escena(K, arriba,
    agentes.map(a => a.dibujo).join('') +
    im.ratos([[0, 3], [7.5, 10]], una('teclea')) +
    im.ratos([[3, 5]], una('think')) +
    im.ratos([[5, 7.5]], una('helper')) +
    im.ratos([[10, PARTE]], una('hug', 10)) +
    im.ratos([[PARTE, JUNTA + 0.7]], una('administra'), true) +
    im.ratos([[PARTE, PARTE + 0.7]], im.mete(svgDestello({ ...COMPLETA, pose: 'administra', ancho, x }), PARTE)) +
    im.ratos([[JUNTA + 0.7, SALE]], una('heart', JUNTA + 0.7)) +
    im.ratos([[SALE, SALE + 2 * tarda]], `<g class="va"><g class="gira">${paseo}</g></g>`) +
    im.ratos([[SALE + 2 * tarda, V]], una('idle')) +
    [
      [PARTE, PARTE + 0.9, []],
      [PARTE + 0.9, CAMBIA, ['Pensando', 'Pensando']],
      [CAMBIA, CAMBIA + 0.6, ['Ejecutando', 'Pensando']],
      [CAMBIA + 0.6, JUNTA, ['Ejecutando', 'Buscando']],
    ].map(([a, b, dicen], i) =>
      im.ratos([[a, b]], im.mete(svgLetreros({
        encuadre: 'completa', ancho,
        letreros: [{ x, texto: t('Administrando') }, ...dicen.map((dice, k) => ({ x: agentes[k].x, texto: t(dice) }))],
      })), i === 3)).join(''))

  const gx = (x + ANCHO) * K - 4
  for (const [a, b, dice] of [
    [0, 3, 'Tac, tac, tac…'], [5, 7.5, 'Leyendo archivos'], [7.5, 10, 'Editando código'],
    [10, PARTE, '¡Refuerzos!'], [JUNTA + 0.7, SALE, '¡Listo!'],
  ]) {
    im.pon(im.ratos([[a, b]], globo(gx, 34, t(dice), 19)))
  }

  // La barra dice qué está pasando, y al principio se escribe sola.
  const by = suelo + 64
  im.pon(`<path fill="#fff" stroke="${DIA.canto}" stroke-width="3" d="${caja(20, by, W - 40, 48, 6)}"/>`)
  im.pon(`<path fill="${NARANJA}" d="M38 ${by + 16}h4v4h4v4h4v4h-4v4h-4v4h-4v-4h4v-4h4v-4h-4v-4h-4z"/>`)
  const linea = (texto, color = TINTA) =>
    `<text x="66" y="${by + 30}" ${FIJA} fill="${color}" textLength="${texto.length * 9.6}">${escapa(texto)}</text>`
  const pide = di('fix the login test', 'arregla la prueba del login')
  const [EMPIEZA, CADA] = [0.4, 2 / pide.length]
  let teclas = ''
  for (const [i, letra] of [...pide].entries()) {
    if (letra !== ' ') {
      teclas += im.ratos([[EMPIEZA + i * CADA, 3]],
        `<text x="${r(66 + i * 9.6)}" y="${by + 30}" ${FIJA} fill="${TINTA}">${letra}</text>`)
    }
  }
  im.css(
    `.cur{animation:cur ${V}s step-end infinite}@keyframes cur{0%{transform:none}` +
    [...pide].map((_, i) => `${im.cien(EMPIEZA + i * CADA)}{transform:translateX(${r((i + 1) * 9.6)}px)}`).join('') +
    `${im.cien(3)}{transform:none}}`,
  )
  im.pon(teclas + im.ratos([[0, 3]], `<path class="cur" fill="${NARANJA}" d="M67 ${by + 14}h9v20h-9z"/>`))
  for (const [a, b, que] of [
    [3, 5, di('Claude is thinking', 'Claude está pensando')],
    [5, 7.5, di('Claude is reading files', 'Claude está leyendo archivos')],
    [7.5, 10, di('Claude is editing code', 'Claude está editando código')],
    [10, PARTE, di('Claude launches two agents', 'Claude lanza dos agentes')],
    [PARTE, JUNTA, di('Two agents at work, one copy for each', 'Dos agentes trabajando, una copia por cada uno')],
    [JUNTA, SALE, di('Claude is done', 'Claude terminó')],
    [SALE, V, di('Nothing to do, so she goes for a walk', 'Nada que hacer, así que sale a pasear')],
  ]) {
    im.pon(im.ratos([[a, b]], linea(que), a === PARTE))
  }
  im.guarda(`portada.${idioma}`)
}

/** Una pose con lo que dice. */
const ficha = (nombre, idioma, pose, dice, { tema = DIA, detras = '', extra = () => '' } = {}) => {
  const [W, K, arriba, V] = [384, 2, 8, 5]
  const suelo = arriba + ALTO.completa * K
  const im = imagen(W, suelo + 22, V)
  im.pon(cuarto(W, suelo + 22, suelo, 22, tema) + detras)
  // Ella y su globo, juntos en el centro.
  const texto = traduce(idioma, dice)
  const x = Math.round((W / K - ANCHO - (dice === '' ? 0 : anchoGlobo(texto) / K)) / 2)
  im.escena(K, arriba, im.mete(svg({ ...COMPLETA, pose, ancho: W / K, x }), 0.4))
  if (dice !== '') {
    im.pon(globo((x + ANCHO) * K - 2, 30, texto))
  }
  im.pon(extra(idioma))
  im.guarda(dice === '' ? nombre : `${nombre}.${idioma}`)
}

const boton = idioma => {
  const texto = idioma === 'en' ? '♥ Pet · 12' : '♥ Dar mimo · 12'
  const w = texto.length * 9 + 26
  return (
    `<path fill="#fff" stroke="${DIA.canto}" stroke-width="2" d="${caja(368 - w, 224, w, 34)}"/>` +
    `<text x="${368 - w / 2}" y="247" text-anchor="middle" ${LETRA} font-size="16" fill="${TINTA}">${texto}</text>`
  )
}

/** Dividida, con un letrero para cada una. */
const agentes = idioma => {
  const [W, K, arriba] = [800, 1.5, 9.5]
  const [ancho, suelo] = [W / K, arriba + ALTO.completa * K]
  const im = imagen(W, suelo + 44, 0)
  im.pon(cuarto(W, suelo + 44, suelo, 44, DIA))
  const x = 218
  const hacen = [
    ['teclea', 'Editando'], ['helper', 'Leyendo'], ['think', 'Pensando'], ['teclea', 'Ejecutando'],
  ].map(([pose, hace], i) => ({ pose, hace, x: sitios(x, ancho - ANCHO, separada('completa'))[i].x }))
  im.escena(K, arriba,
    hacen.map((c, i) => im.mete(svgCopia({
      ...COMPLETA, pose: c.pose, fase: 'aqui', ancho, x: c.x, origen: x, turno: i + 1, retraso: 0,
    }))).join('') +
    im.mete(svg({ ...COMPLETA, pose: 'administra', ancho, x })) +
    im.mete(svgLetreros({
      encuadre: 'completa', ancho,
      letreros: [{ x, texto: 'Administrando' }, ...hacen.map(c => ({ x: c.x, texto: c.hace }))]
        .map(l => ({ ...l, texto: traduce(idioma, l.texto) })),
    })))
  im.guarda(`agentes.${idioma}`)
}

/** Ocho copias, las estrellas y la línea morada. */
const ultracode = () => {
  const [W, K, arriba] = [800, 1.25, 26.25]
  const [ancho, suelo] = [W / K, arriba + ALTO.completa * K]
  const H = suelo + 30
  const im = imagen(W, H, 0)
  im.pon(cuarto(W, H, suelo, 30, NOCHE))
  const x = 272
  const poses = ['teclea', 'helper', 'think', 'teclea', 'helper', 'teclea', 'think', 'helper']
  const lugares = sitios(x, ancho - ANCHO)
  im.escena(K, arriba,
    im.mete(svgFondo({ ...COMPLETA, ancho, conEstrellas: true })) +
    poses.map((pose, i) => im.mete(svgCopia({
      ...COMPLETA, pose, fase: 'aqui', ancho, x: lugares[i].x, origen: x, turno: i + 1, retraso: 0,
    }))).reverse().join('') +
    im.mete(svg({ ...COMPLETA, pose: 'administra', ancho, x })))
  const linea = svgUltra({ fase: 'si', seMueve: true })
  im.pon(im.mete(linea).replace(/^(<g[^>]*>)/, `$1<svg x="6" y="6" width="${(W - 12) / 2}" height="${(H - 12) / 2}">`)
    .replace(/<\/g>$/, '</svg></g>').replace(/^/, '<g transform="translate(-6 -6) scale(2)">') + '</g>')
  im.guarda('ultracode')
}

/** Cruza la repisa de lado a lado. */
const paseo = () => {
  const [W, K, arriba, V] = [800, 1.5, 4.5, 11]
  const suelo = arriba + ALTO.completa * K
  const im = imagen(W, suelo + 16, V)
  im.pon(cuarto(W, suelo + 16, suelo, 16, DIA))
  im.css(`.va{animation:va ${V}s steps(${V * 20}) infinite}@keyframes va{0%{transform:translateX(-318px)}to{transform:translateX(342px)}}`)
  im.escena(K, arriba,
    `<g class="va">${im.mete(svg({ ...COMPLETA, pose: 'camina', ancho: W / K, x: 212, volteada: true }))}</g>`)
  im.guarda('paseo')
}

mkdirSync(new URL('img/', import.meta.url), { recursive: true })
for (const idioma of ['en', 'es']) {
  portada(idioma)
  ficha('teclea', idioma, 'teclea', 'Tac, tac, tac…')
  ficha('lee', idioma, 'helper', 'Leyendo archivos')
  ficha('listo', idioma, 'heart', '¡Listo!')
  ficha('mimo', idioma, 'shy', '¡Ay, nya~!', { extra: boton })
  agentes(idioma)
}
// Sin texto: valen para los dos idiomas.
ficha('piensa', '', 'think', '')
ficha('duerme', '', 'sleep', '', { tema: NOCHE, detras: estrellas(384, 200, 14) })
ultracode()
paseo()
