// El paso por dentro: se proyecta el SVG cuadro a cuadro y se mira dónde pisa.
import { expect, test } from 'claude-code/testing'

import { ALTO, ANCHO, AVANCE, CUADRO_MS, dura, pixeles, recorrido, svg, TRANCO } from '../hooks/dibujo'
import type { Encuadre } from '../hooks/dibujo'
import { RATO } from './ayuda'
import { proyecta } from './pelicula'

const VISTAS: readonly Encuadre[] = ['completa', 'asomada']
const SENTIDOS = [1, -1] as const

const paseo = (trancos: number, sentido: 1 | -1, encuadre: Encuadre = 'completa') => {
  const px = trancos * TRANCO
  const x = sentido > 0 ? 0 : px
  return svg({
    pose: 'camina', encuadre, ancho: px + ANCHO, x,
    paseo: { hasta: x + sentido * px }, volteada: sentido > 0,
  })
}

/** Un instante en mitad de cada cuadro: cambia cuando avanza. */
const instantes = (px: number) => {
  const cortes = [0]
  for (let ms = 1; ms <= dura(px); ms++) {
    if (recorrido(px, ms) !== recorrido(px, ms - 1)) {
      cortes.push(ms)
    }
  }
  return cortes.slice(1).map((c, i) => (c + (cortes[i + 2] ?? c + 20)) / 2)
}

/** La fila más baja del dibujo, donde está el suelo. */
const SUELO = ALTO.completa - 2

/** De qué columna a qué columna va la suela, si ese pie toca el suelo. */
const huella = (ve: ReturnType<typeof proyecta>, t: number, pie: string) => {
  const suela = [...ve(t, pie).values()].filter(([, y]) => y >= SUELO - 2)
  const columnas = suela.map(([x]) => x)
  return suela.some(([, y]) => y === SUELO) ?
      { de: Math.min(...columnas), a: Math.max(...columnas) }
    : undefined
}

for (const sentido of SENTIDOS) {
  test(`el pie apoyado no patina, hacia la ${sentido > 0 ? 'derecha' : 'izquierda'}`, RATO, () => {
    const px = 4 * TRANCO
    const ve = proyecta(paseo(4, sentido))
    const pisadas: Record<string, number[]> = { zc: [], zl: [] }
    const antes: Record<string, ReturnType<typeof huella>> = {}
    const resbala: string[] = []
    // Cada 5 ms, y no uno por cuadro: también se ve si el cuerpo y las piernas van a destiempo.
    for (let t = 95; t < dura(px) - 160; t += 5) {
      let apoya = 0
      for (const pie of ['zc', 'zl']) {
        const h = huella(ve, t, pie)
        const a = antes[pie]
        if (h) {
          apoya++
          // Rueda del talón a la punta: uno de los dos cantos sigue donde estaba.
          if (a && a.de !== h.de && a.a !== h.a) {
            resbala.push(`${pie} a los ${t} ms: ${a.de}-${a.a} y ${h.de}-${h.a}`)
          }
          if (!a) {
            pisadas[pie]!.push(sentido > 0 ? h.de : h.a)
          }
        }
        antes[pie] = h
      }
      if (apoya === 0) {
        resbala.push(`a los ${t} ms no pisa con ninguno`)
      }
    }
    expect(resbala).toEqual([])
    // Cada pie vuelve a pisar dos trancos más allá, y los dos pasos miden casi lo mismo: no cojea.
    const [cerca, lejos] = [pisadas.zc!, pisadas.zl!]
    expect([cerca.length, lejos.length]).toEqual([3, 2])
    expect(sentido * (cerca[2]! - cerca[1]!)).toBe(2 * TRANCO)
    expect(sentido * (lejos[1]! - lejos[0]!)).toBe(2 * TRANCO)
    expect(Math.abs(Math.abs(cerca[1]! - lejos[0]!) - TRANCO) <= 2).toBe(true)
  })

  test(`sale y para con los dos pies plantados, hacia la ${sentido > 0 ? 'derecha' : 'izquierda'}`, RATO, () => {
    // Con trancos pares acaba en el cuadro del que salió; con impares, con el otro pie.
    for (const trancos of [1, 2, 3, 4, 5]) {
      const px = trancos * TRANCO
      const ve = proyecta(paseo(trancos, sentido))
      const pisa = (t: number, que: string) =>
        new Set([...ve(t, que).values()].filter(([, y]) => y === SUELO).map(([x]) => x))
      // El pie que ya pisaba sigue en su sitio al juntarlos y al echar a andar.
      const sigue = (juntos: number, andando: number) => {
        const apoyo = pisa(juntos, 'ju')
        const pies = ['zc', 'zl'].map(p => [...pisa(andando, p)]).filter(p => p.length > 0)
        expect(pies.length).toBe(1)
        expect(pies[0]!.every(x => apoyo.has(x))).toBe(true)
      }
      sigue(50, 120)
      sigue(dura(px) - 50, dura(px) - 130)
      // Al acabar se queda así, sin mover las piernas en el sitio, hasta que cambie de pose.
      const [ultimo, luego] = [ve(dura(px) - 1), ve(dura(px) + 5_000)]
      expect([...luego].join()).toBe([...ultimo].join())
      const primero = [...ve(0, 'ju').values()].map(([x, y, c]) => `${x + sentido * px},${y},${c}`)
      expect([...ve(dura(px), 'ju').values()].map(p => p.join())).toEqual(primero)
    }
  })
}

/** Lo que se mueve por su cuenta. El brazo de allá no está: casi siempre lo tapa el abrigo. */
const PARTES = { la: 'cola', pies: 'piernas', ho: 'brazo', bc: 'cabeza' }

/** A cuántos píxeles de lo que había está lo más alejado de lo que hay ahora, y al revés. */
const salta = (a: ReadonlySet<string>, b: ReadonlySet<string>): number => {
  const lejos = (de: ReadonlySet<string>, hasta: ReadonlySet<string>) =>
    Math.max(0, ...[...de].filter(k => !hasta.has(k)).map(k => {
      const [x, y] = k.split(',').map(Number) as [number, number]
      for (let r = 1; r < 30; r++) {
        for (let i = -r; i <= r; i++) {
          if ([[i, -r], [i, r], [-r, i], [r, i]].some(([dx, dy]) => hasta.has(`${x + dx!},${y + dy!}`))) {
            return r
          }
        }
      }
      return 30
    }))
  return Math.max(lejos(a, b), lejos(b, a))
}

test('el ciclo se cierra sin dar un salto', RATO, () => {
  const px = 8 * TRANCO
  const ve = proyecta(paseo(8, 1))
  // Ya a su paso, y desde un cuadro 0. La cola tarda cuatro trancos en volver, y las piernas dos.
  const ciclo = (4 * TRANCO) / AVANCE
  const cuando = instantes(px).slice(ciclo / 2, ciclo / 2 + ciclo + 1)
  expect(cuando.length).toBe(ciclo + 1)
  for (const [clase, parte] of Object.entries(PARTES)) {
    // La silueta, vista desde el cuerpo.
    const siluetas = cuando.map(t =>
      new Set([...ve(t, clase).values()].map(([x, y]) => `${x - recorrido(px, t)},${y}`)))
    expect([parte, siluetas[0]!.size > 0, salta(siluetas[0]!, siluetas[ciclo]!)]).toEqual([parte, true, 0])
    const saltos = siluetas.slice(1).map((s, i) => salta(siluetas[i]!, s))
    // Al empezar otra vuelta nada se mueve más que en medio de ella, que es poco: 6 px cada 33 ms.
    const cierre = (i: number) => (i + 2) % (ciclo / 2) < 2
    const enMedio = Math.max(...saltos.filter((_, i) => !cierre(i)))
    const alCerrar = Math.max(...saltos.filter((_, i) => cierre(i)))
    expect([parte, enMedio <= (6 * CUADRO_MS) / 33, alCerrar <= enMedio]).toEqual([parte, true, true])
  }
})

test('los brazos van al contrario que las piernas, y cada uno al contrario que el otro', RATO, () => {
  const px = 6 * TRANCO
  const ve = proyecta(paseo(6, 1))
  const vuelta = (2 * TRANCO) / AVANCE
  // Hasta dónde llega por delante cada cosa, vista desde el cuerpo.
  const llegan = instantes(px).slice(vuelta, 2 * vuelta).map(t => {
    const delante = (que: string) =>
      Math.max(0, ...[...ve(t, que).values()].map(([x]) => x - recorrido(px, t)))
    return { brazo: delante('ho'), otro: delante('hl'), pie: delante('zc'), otroPie: delante('zl') }
  })
  const con = (elige: (l: (typeof llegan)[number]) => number) =>
    llegan.reduce((a, b) => (elige(b) > elige(a) ? b : a))
  const pasoDeAqui = con(l => l.pie - l.otroPie)
  const pasoDeAlla = con(l => l.otroPie - l.pie)
  expect(pasoDeAlla.brazo - pasoDeAqui.brazo >= 10).toBe(true)
  expect(pasoDeAqui.otro - pasoDeAlla.otro >= 10).toBe(true)
})

test('cabe en lo que admite la app, en las dos vistas y los dos sentidos', RATO, () => {
  for (const vista of VISTAS) {
    for (const sentido of SENTIDOS) {
      for (const trancos of [1, 2, 3, 28, 101]) {
        const { length } = paseo(trancos, sentido, vista)
        expect([vista, sentido, trancos, length > 50_000 && length < 125_000])
          .toEqual([vista, sentido, trancos, true])
      }
    }
  }
})

test('quieta, el dibujo es un cuadro entero: el mismo que enseña la terminal', RATO, () => {
  const quieto = svg({ pose: 'camina', encuadre: 'completa', ancho: ANCHO, x: 0, volteada: true, seMueve: false })
  expect(/animation|@keyframes/.test(quieto)).toBe(false)
  const { columnas, filas, letras } = pixeles('camina')
  const margen = Math.floor((ANCHO - columnas) / 2)
  const foto = [...letras].flatMap((c, i) =>
    c === '.' ? [] : [`${margen + (i % columnas)},${ALTO.completa - filas - 1 + Math.floor(i / columnas)},${c}`])
  expect([...proyecta(quieto)(0).values()].map(p => p.join()).sort()).toEqual(foto.sort())
})
