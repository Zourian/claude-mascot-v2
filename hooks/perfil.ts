// La gatita de perfil, mirando a la derecha: un ciclo de caminata por capas.
// Adaptada de la lámina de referencia «Walk cycle» a las proporciones, el píxel
// y la paleta de los sprites del widget.
// Cada capa: [x, y, ancho, alto, píxeles], con las letras de PALETA.

export type Capa = readonly [number, number, number, number, string]

/** Un zapato: un dibujo por giro, y en cada cuadro cuál toca y dónde va. */
export type Zapato = {
  formas: readonly Capa[]
  cual: readonly number[]
  x: readonly number[]
  y: readonly number[]
}

type Perfil = {
  cabeza: Capa
  torso: Capa
  /** El faldón del abrigo del otro lado: va detrás de las piernas. */
  panel: Capa
  /** Las piernas sin zapato, un dibujo por cuadro; en el 0 y el 14 se cruzan. */
  cerca: readonly Capa[]
  lejos: readonly Capa[]
  zapatoCerca: Zapato
  zapatoLejos: Zapato
  /** Los brazos, de un extremo del balanceo al otro, y cuál toca en cada cuadro. */
  cercanos: readonly Capa[]
  lejanos: readonly Capa[]
  balanceo: readonly number[]
  /** La cola, de levantada a baja; su vaivén dura dos ciclos. */
  colas: readonly Capa[]
  coleo: readonly number[]
  /** Cuánto baja el cuerpo en cada cuadro. */
  botes: readonly number[]
}

export const PERFIL: Perfil = {
  cabeza: [14, 0, 46, 46, '.22uy.43uefy.13y.27yd3ry.10yugu.25ugdoj2y.8urjdgr.24yoZoecgr.6yujaZpjr.23yrZdpc2goy.4uoaSZfpdr.23rbRgjc2gfu5rgdadogar.21yugR2rcYWcfpgZ2g2proprT2r.19yr3aRdrLCTcf2oZSR2ZaorukUt.17yufdrgS2glF2CFcdoaSR3S2agu3.16yrbSjpZS2oiLCAFed2ZSR3S4Zou.15yrbSbogRS2pVLF3WaS4Zf2S3RSer.14rdS2dodR2SpVFCIWZS4ZgdS3RS2Zdu.12ubOS2foaR3pU2WafdS4adS9gu.10yoM2S2fodR3oVQZd2S3RSaZS8R2ju.9rVGMP2ZdaSR2dZRafNRS3d2S4daS2ZOZVp.8yjM5S6R2SdWIOP2ZgaRPRSg2ZPZMNOcu.7ucOZNPNS2ZOS3RbdMG2M2dgOMON2opaMNMNRNu.7rbS4R3MNZS3fWMN2WNgdM2PRPorfZPMNZOpu.6oS4R4PRS3afPOQ2PWoaPRZSdp2jZ2SRSabu.6oS3R4S6dfR5ZgZS2aSoecpZS4gbu.5uoSR7SR2S2gaRS3RdfS2d2arVUpdZS2Zgbu.5yfSdR9SdgaS5fdSaodjphVjdfaSdogu.5ub2fR9ZfgZS4ZodZorgrh2ejg2aSfuou.5ufgdSR8djpZS4ZpfgrorUEI2ejga2oupu.5ug2aS2R7forS5ZpouojUFX2TVpoafrtu.5upfdS7R2aforS5Zr2YITnsy2sYprgry.y.5ugfZS5dZR2doprS5ZrUEUuytuyuhpmuy.7ugdS6adR2Sr4ZS3RSpGhysLXrYqTIYu.7uogoZSdR3d2R2orUerS4RSpHu2LFLuTlD2Yu.5urgpuoZafR2ZfZS2rhcjrS3R3rGXsC2Lr2jEDYu.5yu3ra2f2S2d2RS2rYWerSR2SaRpTHhCALg2eEDXu.8ujZdgdSZfdS2ariIgpSR2SfQjcE2BAHdfeEDEYt.7rZag2aRdgZS2douXcrZR2SfdbpHG2EFbgGE2D2Ut.5ujSfg2aRfgaSZfgrqhraR3dodoYG6E5it.5ufaorgaZg2a3gfgrurZdR2SjromTG3E6Hy.6uf2u2fdZg2fdaf4jrbfS3dpijUDE2DEGE3Xy.6yg2u2f2dg3daf4grdfaS2dqE3D5XU2It.8rgyuog5faf4grof2S2aqE2D6EH2iy.8uoyurg3orgdfg2fgr2fgaSZrWGED4ED2Hu.10uy.yog2r2f3p2fgpuo2dSRocVIED2E3Hqr.14yogruof2pug2pyroraSgoWciYHG3iro.15ypr.ypfpurgpu.r2pafpcr3u4rjp.16yu.2u2ruyr2y.2op2ap2uro2uxujoy.22y.2ru.5jr3u3y.2uou.34ceq.6u2.8'],
  torso: [18, 43, 34, 55, '.19n.29usqnks3o.24ynYhsL2kYVs3ns.17vtltYUYnACXkmkLvs2.15vkXiuXJ2kYA2XlhXnuns.13tkXkXlYJ2TsFClhk3run.13tlYUJkhJK2hnY2Llknrqt.13tiYKUhnliX2slLFYXktrtv.12thYKUTYhltlhkA2FL2r2ty.12tYXK2UJTl2K2sA3XLr2nv.12qYXK2UTlhKJ2nFA2LXr2Ys.12nYXK2T2sUJ3Y2A2CkpuYs.12nYXK4hnJ3XnA3kouXs.12nYXK4TqYJ2KsCA2lotks.12sYXK3XJYtUJ2lXAFtpklJn.11sYXK2XYJUmkJ2kXAXpuLsTn.11sYXKUiUJKYsTJikFsgsFnXn.10tlYXKiYKJ2TlkKihYuplFnYu.10tmhUkhXKJ3YtTihnpuXLnlu.10urqikYXJ4UnYilupvXLn2u.10uruyh2XK2J3klkypukL2vst.10tmyxihYK3J2YtlupsXLXvn2.10tny2lh2UK2J2XsupyXLFLvnm.10svxylh2YK2J2TnrpnFLCLns.10tvxu2h3YK2J2XuouXLXLXv.11uy3vY3hUJKTsr2sYknkvm.11y4lhYTY2JKkupz7s.10ty2xuh3KJUJUupyz2xwxz2s.10uy3lh2YUJ2Kqpuyz7s.10yr2uytkXUJ2lrptvz7n.9yuojejpruynhuouhyz3wz3xs.8yrogec2egjuyprlYxwz2w2z2xs.7uypje6uyr2tYkzwz2w2z3m.7urpg2e4ouyuyiUszwxzw2z3s.6tyrjGIe4uru2yYTxzwz2w2z3s.6tuylG2egegypuytUhz5w3z2v.6uprqhmy2uyuopumTlz2wz2w3z2xm.4uroju3p2rupopuhTvzw2xzw3z3s.4pojeg3eg2upopuUXz2w3z2w2z3m.4rpge6gup2rsJkz2w3z2w2z3v.4yupjge3forp2ukJtz2w3z2w3z2x.3tvtyuroge2up3yXTxz2w4zw3z3.3tmhinuyururp2utKiz3w4z2w2z3v.2tih4imty5YKsz3w4z2w2z4.xlh4Yh6YXKTyz3w4z2w2z4.th4YKJKTK3J3Yzwz2w5z2w2z3ylh4UJ10lzwz2w5z2w2z3yih3YKJ10vzwz2w5z2w2z2v.tih2UJ10Xyw2z2w6z4n.3ylhJ11kxw2z7y2xt.6ysXKJ8Kszyx2s3vy.13ysXKJ5KTu.24vnYJ4KYu.26xynkYUm.30rt2q.18'],
  panel: [48, 66, 8, 30, '.2q.6m2.6ns.6nmn.5tnm.5tlu.5uYu.6s2.6skv.5shx.5sXv.5tJn.5tXs.6s2.6mXt.5nKs.5tTn.5uUs.5tXYv.5sJt.5sHn.5sHs.5nHs.5sHKv.4sHJu.3s2J2u.tslsJKus.v2tJYx.4tTs.5tn.2'],
  cerca: [
    [35, 92, 10, 26, '.9r.rN7r.rG7r.rG7r.rGB6r.rGB6r.rGB6r.rGN6r.rGB5r.2rGB5r.2rGB5r.2rGB5r.2rGB5r.2rGB5r.2rGB4r.3rGn3Br.3n2L3nr.3nL5n.3nC5n.3nC5n.3nC5n.3nC5n.2nC6n.2nC.8n.9n.9'],
    [33, 92, 12, 27, '.11r.2rN8r.2rG8r.2rG7r.3rGB6r.3rGB6r.3rGB6r.3rGN6r.3rGB5r.4rGB5r.4rGB5r.4rGB5r.4rGB4r.5rGB4r.4rG2B4r.4rGn3B2r.4rnL3nBr.4nL5n.5nC5n.5nC5n.5nC5n.5nC5n.4nC6n.4nC.10n.11n.11n.11'],
    [31, 93, 13, 26, '.4N8r.3rG8r.3rG8r.3rG2B5r.4rGB6r.4rGB6r.4rGN6r.4rGB5r.5rGB5r.5rGB5r.4rG2B4r.5rGB5r.5rGB5r.5rGB5r.5rn3B2r.6nL3n2r.6nL4nr.5nC5n.6nC5n.6nC5n.6nC5n.5nC6n.5nC.11n.12n.12n.12'],
    [29, 94, 14, 25, '.6G7r.5rG7r.5G2B6r.4rG2B6r.4rGB6r.5rGB3N2Br.5rGN5Br.5rGB5r.5rG2B5r.5rGB5r.6rGB5r.6rGB5r.6rGB4r.6rGn3B2r.6n2L3nBr.6nL4nr.7nC4Ln.6nC6n.6nC5n.7nC5n.6nC6n.6nC.12n.13n.13n.13'],
    [28, 94, 15, 22, '.7G7r.6G8r.6GB6r.6rGB6r.5rG2B6r.5rG2BN4r.6rGBN5r.6rGB5r.7rGB5r.6rG2B5r.6rGB5r.7rGB5r.7rn2B3r.7rnL2n2Br.7nCL4nr.7nC4Ln.7nC6n.7nC5n.8nC5n.8nC5n.7n.14n.14'],
    [26, 94, 19, 22, '.18r.9rG8r.9rG2B6r.9rG2B5r.10rG2B5r.10rGB6r.9rG2B6r.9rG2N5Br.8rG2B6r.9rG2B5r.9rG2B6r.9rGB6r.9n5B3r.9nCL3nB2r.10nC3L2nr.10nC5Lnr.9nC7n.10nC6n.10nC6n.11n.6n.10nC.17n.18'],
    [26, 94, 19, 22, '.18r.9rG8r.9rG2B6r.9rG2B5r.10rG2B5r.10rGB6r.9rG2B6r.9rG2N5Br.8rG2B6r.9rG2B5r.9rG2B6r.9rGB6r.9n5B3r.9nCL3nB2r.10nC3L2nr.10nC5Lnr.9nC7n.10nC6n.10nC6n.11n.4C2n.10n.18n.18'],
    [25, 94, 20, 20, '.19r.10rG8r.10rG3B5r.10rG3B5r.10rG2B5r.11rG2B5r.10rG2B6r.10rG2BN5r.9rG2B7r.8rG3B6r.9rG2B6r.9n3B6r.9nCL2n2B3r.9nC3L2nB2r.9nC5LnBr.10nC6nr.10nC7n.10n.2C5n.10n.5C2n.11n.19'],
    [26, 94, 19, 20, '.18r.9rG8r.9rG3B5r.9rG3B5r.9rG2B5r.10rG2B5r.9rG2B6r.9rG2BN5r.8rG2B7r.7rG3B6r.8rG2B6r.8n3B6r.8nCL2n2B3r.8nC3L2nB2r.8nC5LnBr.9nC6nr.9nC7n.9n.2C5n.15C2n.17n.12'],
    [27, 94, 19, 19, '.17Gr.9rG8r.9rBG2B5r.9rG3B5r.9rG3B4r.10rG2B5r.9rG3B5r.8rG3BN5r.7rG3B2NB4r.7rG2B7r.7rnGB6r2.7n2Ln2B4r.8nC2L2nB3r.8nC4L2nBr.8nC6Lnr.8nC7nr.12C5n.14C3n.16n2.12'],
    [27, 93, 18, 20, '.17r.8rG8r.8rG8r.8rG3B5r.8rG2B5r.9rG2B5r.8rG2B6r.8rG2BN5r.7rG2B7r.6rG3B6r.7rG2B6r.7n3B6r.7nCL2n2B3r.7nC3L2nB2r.7nC5LnBr.8nC6nr.8nC7n.12C4n.14C2n.16n.12'],
    [29, 93, 17, 20, '.15Nr.8rG7r.8rG7r.8rG3B4r.8rG2B5r.8rG2B5r.7rG3B5r.7rG2BN5r.6rG2B2NB4r.5rG3B6r.6rG2B6r.6n3B6r.6nCL2n2B3r.6nC3L2nB2r.6nC5LnBr.7nC6nr.7n.C6n.11C4n.13C2n.14Cn.11'],
    [30, 92, 17, 20, '.14N2r.7rN8r.7rG8r.8rG7r.8rG2B5r.8rG2B5r.7rG3B5r.7rG2N6r.6rG2B7r.5rG3B6r.6rG2B6r.6n3B6r.6nCL2n2B3r.6nC3L2nB2r.6nC5LnBr.7nC6nr.7n.C6n.11C4n.13C2n.14Cn.11'],
    [32, 92, 17, 20, '.12N3r.7rN8r.8rG7r.8rG7r.8rG3B5r.7rG2B6r.7rG2B3N2Br.6rG3N5r.7rG2B6r.6rG2B6r.6rG3B5r.7n3B5r.7nL3n2B2r.7nC3L2nBr.7nC5Lnr.8nC6n.8n.C6n.11C4n.13C2n.14Cn.11'],
    [34, 92, 16, 20, '.10N4r.6rN8r.7rG8r.6rG8r.6rBG2B5r.7rG2B5r.6rG3N5r.6rG2BN3B2r.5rG2B6r.6rG2B5r.6rG2B5r.6rn4B4r.6nL4nB2r.6nC3L2nBr.6nC5Lnr.7nC6n.7nC6n.11C4n.12C2n.14n.10'],
    [35, 91, 17, 21, '.14r.11N5r.7rN8r.8rG8r.7rG8r.8rG2B5r.8rG2B4NBr.7rG2N5r.7rG2B6r.6rG3B5r.7rG2B5r.7rG3B4r.8n4B4r.7nCL3nB2r.8nC3L2nr.8nC5Lnr.7nC7n.8nC6n.8n.2C4n.14C2n.15n.10'],
    [38, 91, 15, 20, '.11Nr.8N7r.4rN9r.5rG9r.5rG8r.5rG3B5r.6rGN6r.5rG2B6r.5rG2B5r.5rG3B4r.6rG2B5r.6rG2B4r.6rn4B2r.7nL4nBr.6nC3L2nr.7nC5nr.6nC6n.7nC6n.6n.2C4n.12C2n.7'],
    [40, 90, 15, 21, '.11r.14r.12N3r.6N9r.4rG9r.5rG9r.5rG3B5r.5rG2N6r.5rG2B5r.6rG2B4r.6rG2B5r.6rG2B4r.7rG2B4r.6rn4B2r.7nL4nBr.6nC4Lnr.7nC5nr.6nC6n.7nC6n.6nC6n.7n.4C2n.7'],
    [42, 90, 13, 23, '.9r.12r.10N3r.4N8r.3rG9r.2rG9r.3rBG2B6r.3rG2N5r.4rG2NB4r.4rG2B5r.4rG2B4r.5rG2B4r.5rGB4r.5rGn2B3r.5rnL2n2Br.5nCL3nr.6nC4Ln.5nC6n.5nC5n.6nC5n.6nC5n.5n.12n.12'],
    [43, 91, 12, 25, '.8r.11Nr.8N3r.3G9r.rG10r.rBG2B6r.2rG3B3N2r.3rGN6r.3rG2B4r.4rG2B4r.4rG2B4r.4rG2B4r.4rGB4r.5rn3B2r.4rnL3nBr.4rnL4nr.4nC5n.5nC5n.5nC5n.5nC5n.4nC6n.4nC.10n.11n.11n.10'],
    [42, 92, 12, 24, '.9r.9N2r.4G8r.rG9r.2rG3B6r.2rG2B6r.2rG3N5r.3rGN5Br.3rG2B5r.3rG2B4r.4rG2B4r.4rG2B4r.4rG2B4r.5rn4Br.5nL4nr.5nL4nr.5nC5n.5nC5n.4nC6n.4nC6n.4nC6n.4nC.10nC.10n.8'],
    [39, 94, 14, 25, '.5G4r.4rG8r.5rGB6r.5rG2B6r.4rG2B6r.5rGB6r.5rG2N5r.6rGN3B3r.5rGB6r.6rGB5r.6rGB5r.6rGB5r.7rGB4r.7rGBn3Br.6rGnL3nr.7rnL4n.7nLC4n.7nC6n.7nC5n.7nC5n.7nC5.8nC2.12n.13n.13n.5'],
    [39, 94, 14, 23, '.5G4r.4rG8r.5rGB6r.5rG2B6r.4rG2B6r.5rGB6r.5rG2N5r.6rGN3B3r.5rGB6r.6rGB5r.6rGB5r.6rGB5r.7rGB4r.7rGBn3Br.6rGnL3nr.7rnL4n.7nLC4n.7nC6n.7nC5n.7nC5n.7nC5n.7nC.13n.5'],
    [39, 94, 13, 22, '.5G4r.3rG8r.3rG2B6r.4rGB6r.4rG2B6r.3rG2B6r.4rGN5Br.4rGN5Br.5rGB5r.5rGB5r.5rGB5r.6rGB5r.5rGB5r.5rGBn3Br.6rnL3n2.6rnL4n.6nLC4n.7nC5n.6nC5n.6nC5n.6nC5n.6nC.5'],
    [38, 93, 12, 23, '.6N3r.2rG8r.3rG7r.3rGB6r.3rG2B6r.3rGB6r.3rGB3N2Br.3rGN5Br.3rG2B5r.4rGB5r.4rGB5r.4rGB5r.4rG2B4r.5rGB4r.5rGBn3r.5rn2L3n.5rnL4nr.5nC5n.5nC5n.5nC5n.5nC5n.5nC5n.5nC.5'],
    [38, 93, 10, 23, '.6N2r.rG7r.rG7r.rG2B5r.rG2B6r.rGB6r.rGB6r.rGN5Br.rG2B5r.2rGB5r.2rGB5r.2rGB5r.2rGB5r.2rGB5r.2rG2n3Br.3rnL3nr.3nL5n.3nC5n.3nC5n.3nC5n.3nC5n.3nC5n.3nC.5'],
    [37, 92, 10, 25, '.7N2r2N8r2G8r2G8r2G2B6r.rGB6r.rGB6r.rGN5Br.rGB6r.rGB6r.rG2B5r.2rGB4r.3rGB4r.3rGB4r.3rGB4r.3rGn3Br.3rnL3n2.3nL5n.3nC5n.3nC5n.3nC5n.3nC5n.3nC5n.3nC.8n.7'],
    [36, 92, 10, 26, '.8Nr2N8r2G8r.rG7r.rGB6r.rGB6r.rGB6r.rGN6r.rGB5r.2rGB5r.2rGB5r.2rGB5r.2rGB5r.2rG2B4r.2rG2B4r.2rGn4Br.2rnL4nr.3nL4nr.2nC6n.2nC6n.2nC6n.2nC6n.2nC6n.2nC.8n.9n.8'],
  ],
  lejos: [
    [42, 82, 12, 30, '.8r.11r.11r.24r.11r.11r.11r.11cr.8c3r.4c7r.3c8r.3rW8r.2rW8r.2rVc2V5r.3rc2V5r.2rc8r.2rc2Vc3V2r.rc2V6r.2rc2V5r.3c2V5r.4l3V4r.4Y3lV2r.5XY2lVr.5X3Ylr.6X4l.7X3l.8X3l.8X2l.10l.10'],
    [41, 82, 15, 30, '.9r.14r.14r.15r.14r.14r.14Vr.13Vr.13cr.11c4r.6c8r.5rc8r.6rW8r.5rW8r.6rc2V5r.6rc2V4cVr.5rc7r.5rc2V6r.4rc3V5r.5rc2V5r.5rc3V4r.6l4V4r.5lXY3lV2r.6lX3Y2lr.6lX5Ylr.6X7l.7X6l.9X4l.12X2l.13l.10'],
    [42, 82, 15, 29, '.8r.14r.14Vr.14r.14Vr.13Vr.13V2r.12V2r.12c3r.9c5r.5rc9r.4rc9r.5rW9r.5rW8r.5rc3V5r.6rc7r.5rc2V6r.5rc2V5r.5rc3V4r.6rc2V5r.6rc2V4r.6rl4V2r.7lY4lVr.6lX3Y2lr.7lX5lr.6lX6l.7lX6l.6l.2X4l.12X2l.7'],
    [44, 82, 15, 29, '.6r.14r.14Vr.13V2r.13Vr.13V2r.12V3r.11V3r.11c4r.10c4r.8c7r.4rc10r.4rW9r.5rW9r.5rc3V5r.5rc8r.5rc2V5r.6rc2V4r.6rc2V5r.6rc2V4r.7rc2V4r.6rl4V2r.7lY4lVr.6lX4Ylr.7lX5lr.6lX6l.7lX6l.6lX6l.7l.4X2l.7'],
    [46, 82, 13, 31, '.4r.12r.12Vr.11Vr.12Vr.11V2r.10V2r.10V3r.9c4r.8c4r.6c7r.2rc9r.3rW9r.2rW9r.3rVc2V6r.3rc7r.4rc3V4r.4rc2V5r.4rc2V4r.5rc2V4r.5rcV4r.5rcl2V3r.5rlY2l2Vr.5lXY3lr.6lX4Yl.5lX6l.5lX5l.6lX5l.6lX5l.5l.12l.12'],
    [46, 83, 13, 33, '.4r.12r.12Vr.11V2r.11Vr.11V2r.10V3r.9c3r.9c4r.8c5r.5c7r.2rW10r.2rW10r.2rVc2V6r.3rc3V3c2r.4rc7r.4rc2V4r.5rc2V4r.5rc2V4r.5rc2V4r.5rcV4r.6rl3V2r.5rlY3lVr.5rlY4lr.5lX5l.6lX5l.6lX5l.6lX5l.5lX6l.5lX.11l.12l.12l.10'],
    [45, 83, 13, 33, '.5r.12r.12Vr.11Vr.12Vr.11Vr.11V2r.10c2r.10c3r.9c4r.6c6r.2rW10r.2rW9r.3rc3V6r.3rc2V6r.3rc8r.4rc6Vr.4rc2V5r.4rc2V4r.5rc2V4r.5rc2V4r.5rc2V4r.6rl4Vr.6lY4lr.6lY4lr.6lX5l.6lX5l.5lX6l.5lX6l.5lX6l.5lX.11lX.11l.8'],
    [44, 84, 13, 35, '.6r.12r.12r.26r.12r.12r.12r.12r.10c3r.5W7r.4W8r.4rcV6r.4rc2V6r.3rc2V6r.4rcV6r.4rc7r.5rc4V3r.4rcV6r.5rcV5r.5rcV5r.5rcV5r.6rcV4r.6rcVl3Vr.5rclY3lr.6rlY4l.6lYX4l.6lX6l.6lX5l.6lX5l.6lX5.7lX2.11l.12l.12l.5'],
    [44, 84, 13, 33, '.6r.12r.12r.26r.12r.12r.12r.12r.10c3r.5W7r.4W8r.4rcV6r.4rc2V6r.3rc2V6r.4rcV6r.4rc7r.5rc4V3r.4rcV6r.5rcV5r.5rcV5r.5rcV5r.6rcV4r.6rcVl3Vr.5rclY3lr.6rlY4l.6lYX4l.6lX6l.6lX5l.6lX5l.6lX5l.6lX.12l.5'],
    [44, 84, 12, 32, '.6r.11r.11r.36r.11r.11r.11r.9c2r.6W6r.4W7r.4cV6r.4cV6r.3rc2V6r.2rc2V6r.3rc6Vr.3rc6Vr.4rcV5r.4rcV5r.4rcV5r.5rcV5r.4rcV5r.4rcVl3Vr.5rlY3l2.5rlY4l.5lYX4l.6lX5l.5lX5l.5lX5l.5lX5l.5lX.5'],
    [43, 83, 11, 33, '.7r.10r.10r.55r.10r.8c2r.4c6r.3W7r.3W7r.3cV6r.2rc2V6r.2rcV6r.2rcV3c2Vr.2rc6Vr.2rc2V5r.3rcV5r.3rcV5r.3rcV5r.3rc2V4r.4rcV4r.4rcVl3r.4rl2Y3l.4rlY4lr.4lX5l.4lX5l.4lX5l.4lX5l.4lX5l.4lX.5'],
    [44, 83, 8, 33, '.6r.7r.7r.54cr.3c4r.2W5r.2W5r.2V5r.2V6r.V6r.V6r.c5Vr.cV5r2cV5r2cV5r2cV5r2cV5r2cV5r2c2l3Vr.rlY3lr.lY5l.lX5l.lX5l.lX5l.lX5l.lX5l.lX.5'],
    [43, 82, 8, 35, '.7r.7r.7r.54cr.4c3r.3c4r.3W4r.3W4r.3V4r.3V4r.3V4r.3c3Vr.3V4r.2V5r.cV5r2cV4r.rcV4r.rcV4r.rcV4r.rcl3Vr.rlY3l2.lY5l.lX5l.lX5l.lX5l.lX5l.lX5l.lX.6l.7'],
    [41, 82, 10, 36, '.9r.9r.78r.8cr.7c2r.7W2r.7W2r.8Vr.8Vr.8Vr.7c2r.7Vr.7V2r.6V3r.5V4r.4V5r.3c2V4r.2rc2V4r.2rcl4Vr.2rlY4lr.3lY4lr.2lX6l.2lX6l.2lX6l.2lX6l.2lX6l.2lX.8l.9l.9'],
    [40, 82, 11, 33, '.10r.10r.86r.9r.10r.2r.10r.10r.10rc.9r.10r.28r.9Vr.9Vr.8V2r.7V3r.6V3r.6l3Vr.5lY3lr.5Y5l.4lX5l.4lX5l.4lX5l.4lX5l.5X5l.4'],
    [39, 82, 12, 33, '.11r.11r.108rc.10rW2.9rW2.9rcV2.8rcV2.8rcV2.8rc2.9rc.10rc.10r.11r.29r.11r.10Vr.9lVr.8Y2l.9X2l.8X3l.9X2l.9X2l.10Xl.6'],
    [35, 82, 16, 37, '.15r.15r.147rc3.12rW4.11rW5.10rc2V3.10rcV5.9rcV4.10rc5.10rcV3.11rcV3.11rcV3.10rc2V2.11rcV3.11rcV2.12rcV2.12rl2.13lY2.13lY.13lX.14lX.14l.30l.63l.15'],
    [33, 83, 18, 36, '.17r.17r.167rW5.12rW6.10rc2V6.9rc2V6.9rcV6r.9rcV3c2Vr.9rc6V.10rcV5r.9rc2V5r.9rcV5r.10rcV5r.10rcV5.11rcV4r.10rcl3V2.11l2Y3lV.11lY4l.12lX4Y.11lX5.12lX5.12lX4.12lX4.13lX.16l.17l.17l.17'],
    [32, 83, 19, 33, '.18r.18r.176rW5.13rW6.12rcV6.11rcV6r.9rc2V6r.9rc2Vc4r.10rc7r.10rcV5r.11rcV5r.10rc2V5r.10rcV5r.11rcV5r.11rl2V3r.11rlY2l2Vr.11lXY4lr.11lX4Yl.11lX6l.11lX5l.12lX5l.12lX5l.11l.18l.18'],
    [30, 84, 21, 32, '.20r.20r.198rW4.16rc2V3.15rc2V4.14rc2V5.13rcV6.12rc2V6.12rc7V.11rc2V6r.11rc2V5r.11rc2V6r.11rcV6r.11l5V3r.11lXY3lV2r.12lX3Y2lr.12lX5Ylr.11lX7l.12lX6l.12lX6l.13l.6l.12lX.19l.20'],
    [30, 84, 21, 32, '.20r.20r.198rW3.17rc2V2.16rc2V3.15rc2V3.15rcV5.13rc2V5.13rc7.12rc2V6.12rc2V5r.11rc2V6r.11rcV6r.11l5V3r.11lXY3lV2r.12lX3Y2lr.12lX5Ylr.11lX7l.12lX6l.12lX6l.13l.4X2l.12l.20l.20'],
    [29, 84, 22, 30, '.21r.21r.195r.12r.8r.12rc.7r.12rc.20rc.20rc2.18rc2V.18rc2Vc.16rc2V3.15rc3V4.14rc2V5.13l3V6.12lXY2l2V3r.11lX3Y2lV2r.11lX5YlVr.12lX6lr.12lX7l.12l.2X5l.12l.5X2l.13l.21'],
    [30, 84, 21, 30, '.20r.20r.186r.11r.8r.11rc.7r.11rc.19rc.19rc2.17rc2V.17rc2Vc.15rc2V3.14rc3V4.13rc2V5.12l3V6.11lXY2l2V3r.10lX3Y2lV2r.10lX5YlVr.11lX6lr.11lX7l.11l.2X5l.17X2l.19l.14'],
    [31, 84, 20, 29, '.19r.19r.158r.18Wr.18Wr.18Vr.10r.7Vr.10r.19r.18rc2.16rc3.15rc3V2.14rc2V3.13rlcV4.12l2Yl2V4.10lX2Y2lV3r.9lX4Y2lVr.9lX6Ylr.9lX7lr.13X5l.15X3l.17l2.13'],
    [31, 83, 20, 30, '.19r.19r.177r.18Wr.10r.7Wr.10r.7Vr.10r.19rc.17rc2.17rc2.16rc2V.15rc3V2.14rc2V3.13l3V4.12lXY2l2V2.11lX3Y2lV2r.9lX5YlVr.10lX6lr.10lX7l.14X4l.16X2l.18l.14'],
    [33, 83, 18, 30, '.17r.17r.17r.124r.15c2r.14W3r.14W3r.14V3r.15V2r.15V2r.15V2r.15c2r.7r.7V2r.6rc2.6Vr.7rc2.6r.7l3V.13lXY2l.12lX3Y2.11lX5Y.11lX6l.9l.X6l.12X4l.14X2l.15Xl.12'],
    [34, 82, 17, 29, '.16r.16r.16r.117cr.13c3r.12c4r.12W4r.12W4r.12V4r.12V4r.12V4r.12c4r.12V4r.12V3r.13V2r.6l2.5V2r.6lXY.5Vr.6lX3.5r.6lX4.12lX4.11l.X4.14X3.15X.12'],
    [36, 82, 17, 27, '.14r.16r.16r.85r.16r.14c2r.11c5r.10c6r.10W6r.10W6r.10c2V5r.9cV6r.9cV3c2Vr.9c6r.9cV6r.9V6r.10V5r.11V4r.12lV2r.13lVr.7l.6lr.8l.6l.8l.7l.8'],
  ],
  zapatoCerca: {
    formas: [
      [39, 107, 19, 14, '.5Cy2.13A2Lr2oy.10jLACqgZ2qy.9yYCAj2agYq2y2.y2u.2yuXYro2XYXjYquL2qy.uorgbae2jeYeXA4Yu2gbZ5abgeLA3LYy2ogaZ5a2bC2LXL2y2rg2aZ2a2b2eYL2CLuq2uo2jge2Y2XLCLu2y.3yY3C2X2Yu3y.6yqXYqy4.10quyuq.15q.16'],
      [38, 108, 19, 12, '.2LA2CXy2.11qLA2qrgeu.10yYA2qbZbry.8yu2XYuoeY2quy.6yo3gbgjXjXjqyu2y.2yogZ4bgejXjLC2Yy.yogbZ5ag2YA4Xyurg2aZ4a2bLA3CXyquo2gb2e2babXLX2L2y.uYjYL2XLY2XLC3Lu2.yjY3jqYu4quy3.2quyu2q2u.10'],
      [37, 108, 19, 13, '.2jLA3Cq.12qLACYuruy.9y2XACubZby.9urqYjub2ju.9rg5oYLjqy.7rgaZ2ae2jXeqy.6rg2Z4bejY2jq2uq.urjgaZ4ag2eCA2Lu.u2qogba2Za2bLA4XyuqY2X2Yg2ebeLC3LYyqyjY2X2LCX3L5Xyq2u5yu8Yyq.16yq.'],
      [36, 108, 19, 14, '.3qLA4.12yuLACXju.11yuLALrg2ry.8yorqYqoZ2ey.8yje2g2oe2qy.8ug2Z2ae2XYjy.6u2g2Z4ejXYqy.5u2ogaZ4ejY2qy3.2ujqogaZ3aegeC2Lqu.yqX2LXe2ba2bCA3Lu.qyuqYXL2e3YCA4Yu.2q2u2yYLCL2X3LXq.8u2qu2LC3Xu.13y2u2yq.'],
      [34, 107, 19, 17, '.5u.18qLA2.14yuLACL2j.10yruCAXuruy.9ugrqYueZar.8yogZagogber.8yjgaZaboYXq.7qujoaZ3e2jYu.6yq2oaZ4gYjqy.5yY2j2bZ3ajY2qy.3q2uYLCXgba2bgYCXqy.3quyqXLYga2XCA3q.6qyqLXe2LA4Ly.7u3C2L6y.10uquC2L2Yu.13yqYqy.16yuq.'],
      [33, 107, 18, 18, '.6uY.15yuLA2.12yuqLAC3.10rouCAYury.8yjgorjrbery.6urgeZagoaZey.6yojbZ2aogjry.5uq2oaZ3eX2jy.5yY2qeZ3ajX2q.4q3XLYeZ3bjejy.5uyYCXgaZage2uy.5qu2YLga3bLCYy.6qyYLe2YCA3Yy.7yuCLXLA3Cy.9quCLXLC2u.11u2CLXYu.13uYju.15yuq.'],
      [32, 107, 17, 19, '.7uY.13y2uLA2.10yurqCACA.9ujoqCAYqX.7yogagrqogry.5yrg2Z2boeZ2r.4uq2jgZ3gje2u.3qyY2obZ3eYLjy.3q3X2jZ3ajY2u.5u2L2eaZ2e3q.6qyXLgaZbeYjy.6qyXLga2e3y.8uX2ebXCALqy.7qCLYCA3Ly.8uXCXLA2Cu.9yjCL3Cu.11uLCLqu.12yq2y.14q2.2'],
      [31, 107, 16, 19, '.7y2YL.11yu2LCA.9uorqCACA.6u2og2qC2Y2C.4u2ogeZeruo2u.3uq2ogaZaeoZ2oy.q3YqgZ3boebgy.2quXYjZ3aYLju.4quLXeZ3j2ey.5quCebZ2gYXq.6u2Lga2gY2u.7yX2ea2gjq.8uCYb2LCXu.8jCYLA3Xy.8jCXLA2Cy.9qCXLACu.10qCLXLy.11qX2u2.11y3.2'],
      [31, 106, 14, 20, '.9u.10y3YL.8yorqLCA.5u2ogoYA4.2qyujgbarCLYL.qyYqjgZ2gurou2qyXjoaZ2aoeZgy.yjXjaZ2aoga2u.2yXLbZ2aeLery.2quCeaZ2gjYu.4uqXeZagYXu.5qCja2jYjy.5yXYbaejYy.6qCebL3y.7uLXA3Xy.6uL3A3u.7uCXCACy.8qCXL2y.8yYLYu2.9y3.2'],
    ],
    cual: [2, 2, 2, 2, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8, 7, 6, 5, 4, 3, 2, 1, 0, 1, 2, 2, 2, 2, 2],
    x: [-3, -5, -7, -9, -10, -11, -11, -12, -12, -12, -12, -10, -9, -7, -5, -3, 0, 2, 4, 6, 7, 8, 8, 7, 5, 3, 1, -1],
    y: [6, 6, 6, 6, 5, 4, 4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 1, 1, 2, 3, 4, 6, 6, 6, 6, 6, 6, 6],
  },
  zapatoLejos: {
    formas: [
      [39, 107, 19, 14, '.5Xy2.13L2Xu2ry.10qXL2qoe2ry.9yYL2qoeojq2y2.y3.2y2Yjur2YjYqjrqX2qy.ur2og2j2qj2oYL4qy2oge5g2ojXL3XYy2roge7gL2XY2Xy2ro2ge3g3jY2XLXy4r2qoj4YXLXqy2.3yq2YL2Y3uqy2.6yqYquy4.10uy4.15q.16'],
      [38, 108, 19, 12, '.2XL3Yy2.11qXL2qrojy.10yYL2ugeguy.8y3Yjyrj2Yqy2.6yr2qogo2YqYq2y4.2yroe4gojqYqYL2jy.yroge5go2YL4Yy2uo2e8XL4Yy3r2oj5gjYXY4y.yYqYX2Y2jY2XL3Xy2.yqYjq2uYu3q2y4.2uy7.10'],
      [37, 108, 19, 13, '.2qXL4q.12uXL2jyuy2.9y2YL2ugegy.9yu2Yqug2qy.9uo5rjXquy.7uoge3j2qYjuy.6uo2e4gjqYjq3y2.yuo2e5go2jL3Xy.y2r2oge6XL4Yy2qYjY2eo2jgjXL3XYy3q2Y3XLY3X5Yyq2y7u7qy2.16yu.'],
      [36, 108, 19, 14, '.3qXL4.12y2XL2Yqy.11y2XLXuo2uy.8yruqjqre2jy.8yoj2o2rjoqy.8yo2e3j2Yjqy.6y2o2e4jqYjuy.5y2roge4joYeuy3.2yq2roge4jojL2Xuy.yqY2XYj2ge3L4Xy.qy2q2YX2j3eL5qy.2uy4qXLXY4XYq.8y2q2uXL3Yy.13y3uy2.'],
      [34, 107, 19, 17, '.5y.18qYL2.14y2XL2X2q.10yuyXLYyry2.9yorujuje2u.8yroegorogju.8yo2ge2gqY2u.7y2o2e4j2qju.6yqr2ge4ojqry.5yjYq2ge3goYjuy.3quyqXLYoge2gojLYqy.3y3qYXeoe2YL4u.6y2qXYj2XL4Xy.7y2uL2XY2X2Yy.10yquL2X2qy.13yujuy.16y2q.'],
      [33, 107, 18, 18, '.6yY.15y2YL2.12y2uXL4.10uryL2Yyuy.8yo2ququgjry.6yuojegore2jy.6yroge2groquy.5yuroge3jY2qy.5yYqrje4oY2u.4qyqYXj2e3gqjqy.5y2qLYogegoj2y2.5uy2YXoge2jXLqy.6uyYXj2eL4Yy.7yuLXYXL4y.9u2LXYXL2y.11yuLXYqy.13yjqy.15y3.'],
      [32, 107, 17, 19, '.7yY.13y3YL2.10yu2qL4.9yoruL2q2Y.7yroeouqrouy.5yuo2e2grje2u.4yu2o2e3o3ju.3qyq2rje3jYXqy.3qyuY2oe4oj2y.5y2X2jge2jq2u.6y2Y2ogegjYqy.6uyYXoe2jojy.8yY2jgYL2Xuy.7qLXjL4Xy.8yYLYXL3y.9yqLXYXLy.11yXLYqy.12yu2y.14yu.2'],
      [31, 107, 16, 19, '.7y2jX.11y3YL2.9yorqL4.6y2o3uL2qYL.4y2rojeju2qry.3yuqroge2jre2ry.qyqYroe3grjgoy.2y2Y2oe3gjYqy.4y2XYje3oqjy.5y2Ljge2ojYu.6y2Xogeoj2y.7yY2jegoqu.8yLj2eXLYy.8qLYXL3Yy.8qLYXL3y.9qLYXL2y.10qLY2Xy.11qY2y2.11y3.2'],
      [31, 106, 14, 20, '.9y.10y3qY.8yr2uXL2.5y2rorqL4.2y2uo2g2uLXYX.qyjro2e2ou2ruq2yYqrge2grjeoy.yqYqe4rogey.2yY2je3jYqry.2y2Lje3oqjy.4yqYje2ojYy.5uLoegoeqy.5yYjgejojy.6qLjeX2Yy.7uXYL3Yy.6yX3L3y.7yLYL3y.8qLYX2y.8yqY2y2.9y3.2'],
    ],
    cual: [7, 6, 5, 4, 3, 2, 1, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8],
    x: [-1, 1, 4, 6, 8, 10, 11, 12, 12, 11, 9, 7, 5, 3, 1, -1, -3, -5, -6, -7, -7, -8, -8, -8, -8, -6, -5, -3],
    y: [1, 1, 1, 1, 2, 3, 4, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 4, 4, 3, 3, 2, 2, 2, 1, 1],
  },
  cercanos: [
    [13, 48, 21, 40, '.17U.18hUYUJ.15sKJ2YKJ.14hJ4YJ.13sUJ4Us.13mJ5Ts.12sYJ6s.12sJ7s.11shJ7s.11sKJ6Ys.10shKJ5Kmq.10sKJ6Ys.10sYJ6Ts.11sJ6Ks.11shJ3UJKUs.11sKJ3YUTm.11rYJ2T2UYs.12sKJ2ThY2s.11rYJ4Yhs.12sTJ4Ks.12shJ5Um.12sTJ5s.13sJ5Ks.12sTJ4Ks.12rmKJ4Ks.11rmh2UJ3Us.11rhmUhYTKs.12smYJ2Uh2m.11rYUhYKJThm.11rhK2YhY2s.13rqYKJUhs.13rmrmY2s.13sBGNhmr2.12sB4GKr.13sGB3G2r.13mVGBGmUr.13rYVGqm2.15rhBrmrs.15rUr.19sr.16'],
    [17, 48, 18, 42, '.13T.14sY3KJ.12mJ2KYKJ.11hJ4YJ.10sYJ4Us.10sTJ4Ks.10mJ6s.9sYJ6s.9sTJ6s.9mJ6Kms.7sYJ6Us.8sKJ6mr.8sJ6Us.8sUJ5Ks.9sJ3TK2Us.9sJ3U2Ks.9sUJ3ThUs.9sJ3YUYs.10sJ3Uhs.10sUJ4Us.10sKJ4Ts.10mJ5Us.9sYJ5s.10sKJ5s.10mJ5Us.10sJ5r.10shUJ3Ks.9rh4YUTs.9rhmKTUhmq.9sh2UJ3hm.9sKUYh2Yhr.9sYTKJTYm.10r3mYUYm.11sVmq2r.11sB2G2Ur.10sB5Gr.10mGB3hUs.10rYTGJrYr.11mVTYrm.s.11mhYsr.14rmr.16r.13'],
    [21, 48, 14, 42, '.9K.10sY3KJ.8mJ2KYTJ.7hJ4YK.7sJ4Us.6sUJ5s.6sTJ5s.6sJ7s.5mJ6Us.4shJ6Ym.4sUJ5Khr.4sKJ5Ts.5mJ6Ys.5sJ5Km.5sTJ2K3Ts.5sJ3UYKs.6mJ4YUm.6sJ2U3s.6rYJ2ThYs.6sUJ3TYs.6sKJ4Um.6sKJ4Us.6mKJ4s.7sJ5s.7sJ4Ks.6rYJ4Ks.6rUJ4Ks.6sYUKJ2Ts.5rh7m.5rhmUJKTYm.5rmhUTKJYm.5rU2Y2h3s.5rhTK2J2Yq.6r2smhmq.8sYh3r.7sB2G3s.7sB4Km.6rJB3Uhm.6rhUJBm2q.7rhVGmqr.8rsYs.12rm.8'],
    [24, 48, 12, 42, '.6K.8sY2UKJ.6hKJTYTJ.5hJ4YK.5sJ4Ts.5sJ5s.4sYJ5Ks.3sUJ6s.3sTJ6hs.2sTJ5Km.3sKJ5Us.3sKJ5Yr.3mJ6s.4sJ5Km.3sYJ2K3Ts.3sTJ2UYTs.4sJ4Y2s.4sKJ2U2Ys.4sKJ2YhYs.4sKJ3UYs.4sJ5Um.4sKJ4Us.4sKJ4Ks.4sKJ4Ts.4sKJ4Us.4sKJ4Ts.4sKJ4Ts.4sKJ4Ts.4sh2Y3hm.3rh2YU3Ys.3rm2UJ3Us.3rsh6m.4mK4JTs.4rhY4ms.5rmrqmhr.6rJG3q.5sB4JVr.4mB4mUr.4sGB2GrYrs.3rhV2Grqr.5rmVJm.9rqmr.3'],
    [26, 48, 12, 42, '.4K.9Y2UJ2.6hKJU2TJ.5YJ3KYT.5sJ4Ks.5sJ5Ts.4sJ6s.4sJ6Us.3sJ6Ym.3mJ6Yr.3mJ6hr.3sJ6s.4sJ6m.4sJ5Kq.4sJ2K3Us.4sJ2TYUs.4sYJ3Ths.5sJ2TUYs.5sJ2TYhs.5mJ4Ts.5sJ5Um.4sJ5Ts.4rTJ5s.4sYJ5s.5sJ4Ks.5sJ5r.5mKJ4Us.4sKJ4Um.4rY4h2s.4sh2U2K2hs.3m2hJ2KUhs.3rmh4Y2m.3rhUTKJ2Yq.4mUY2hmsr.4r2q2mhNs.6sG3BVr.5rB3U2s.4rGB3Ym2.4rJG3hrm.5mYV2Js.7rmhUs.9r2s.'],
    [27, 48, 16, 41, '.3K.13Y2UJ2.10YK2UYTJ.9UJ3KU2.9sJ5s.9mJ6s.8mJ6Ks.7sJ6Km.7sKJ5Km.7sUJ5Kq.7sYJ6q.7sYJ5Ks.8sJ5Ks.8sJ4K2q.8sJ2KTKYs.8sJ3Y2Us.8sJ4Y2s.8mJ3Y3s.8sTJ2UY2s.8sYJ4Ks.9mJ5Us.8sKJ5s.8rUJ5s.9sJ5Us.8sKJ4Ks.8sUJ5s.9sJ5Um.8sKJKTYhm.8rh4YThq.7rYhTJ2KYm.7rhmU2YhYhs.6rsh2YUJ2hs.7rUK3Ymr.9mhmrqhNs.8r2hVKGBKs.9sB3Ghs.9sB3GrYr.8sB2G2rqr.8qV2UKUs.10rmshUm.13r3.'],
    [26, 48, 22, 39, '.4K.19YUTJ2.16YT2UYUJ.14sUJ3KUY.15sJ5Ts.14mJ6Ks.13sKJ6hs.12sUJ6hs.13sJ6Yr.13mJ6Ur.13sKJ5Us.13sTJ5Ts.13sYJ5Ts.14sJ4KYs.14mJ2KU3s.14sJ3UY2s.14sJ4TYs.14sUJ2Uh2s.15mJ3T2Us.14sTJ5s.15sJ6s.14sTJ5s.14rhJ5Ks.14sTJ4Kr.14shJ5Ks.14sKJ5Yq.14sJ3Th3s.13sKUh2UJYm.13rmhUJ2Th2q.12rhmYKYhUYm.13m2h2YKJhr.13rmUK2Um3r.13rUYqrhNGYs.13r2hUGBGVm.s.13sB3GqYr.14sB4mqr.14rB2GKJs.15rhYV2YUr.15r2q2r2s.'],
    [26, 48, 25, 37, '.4K.22U2TJ2.19YUTUYUK.17sTJ3KUY.18sJ6s.17mJ7s2.15sUJ6Ym.16sJ6Us.16sJ6Km.16sUJ6s.17sJ6s.17sKJ5Ur.16sUJ4KUs.16shJ4KYs.17mJ2KY3m.17sJ4UYs.17sKJ3Uh2s.17sJ3UYUYm.16sUJ5Ks.17sKJ5Ks.16shJ6Us.16sUJ5Ks.17sTJ5Ks.17mJ6Um.16sYJ5Um2.16sTJ2KYhUhs.16mKUhYJ2Yhq.15rh2UJ2Y3m.16m2hUhYJUr.16shmhTKYqhsr.15rYKThrhG2hr.14rmhrqVGBUYm.16r2JB3GrYr.17sB4hrs.17qGBGUBYr.18sV3hsq.18r5.2'],
    [26, 48, 29, 35, '.4K.26UT2KJ.23hYU2Y2U.21sTJ4KUh.20sUJ6Ks.20mJ7Ys.19sUJ6Km.20mKJ6hr.19sUJ6Us.20mJ6Ks.20sUJ6s.21mJ5Ks.21sTJ4Khs.20shJ2KU3m.21sJ3UY2s.21sUJ3KY2s.21sJ3UYU2s.20sUJ6Ts.20sUJ6Ks.20sKJ6Ts.20mKJ5KTs.20mKJ6Us.19smKJ5Khs2.18shKJ4Y3hs.18shKJKhYJKh2s.18rhUhYJ2hU2s.19rh2YKY2JYr2.19m2h2UKYrVUmr.17rm2UKYrYGBVYr.17rqUhrhGB2hm2.19r2sGB3Jrs.22sB3GJhr.21mG2UVY2q.22mh2mqr.24r2.4'],
  ],
  lejanos: [
    [49, 51, 17, 33, 'r.16s.16sr.15s2.15s2.15s3.15s2.15s2.15sms.14shs.14rhs.14rhms.13sh2s.13sh3s.12shmhq.12sh2Y2s.11smYU2hr.10qmhU3ms.10mhYU3m.10mh2YUTUs.9sh3UTYms.8rh6YUm.7rmh2mhU2hmr.7shm2h2mhUhs.7smhmqYUhsr.7smhsh2smYs.8s2mhsmJGTs.8smsqhUGUhs.8s2rhm2TmYs.10rh2qYm2.11rqrmqm.11q2m2hs.11r3mr.'],
    [49, 51, 13, 35, 'r.12s.12s.12Yr.11Yr.11hs.12s.12s.12ms.11hs.11hs.11hs.11hms.10hYs.10h2ms.9h3r.9YU2m.9hU2Yr.9YU2s.9YU3s.8hUT2Ys.7hYTUhs2.6h2mhYUs.7mhU2Yhr.6h3mhYq.6hsmYUYms.5qmh2s2qs.5shmrhJ2q.5smsmhG2Us.5s2m2hJmhr.6rhm2Yhm.7rmrYqs.7rm2q2m.7rq2m2s.9r3.'],
    [49, 51, 9, 36, 'r.8s.8m.8hr.7m.8s.18s.8s.8s.8s.8s.8s.8m.8hs.7hr.7Us.7Uhr.7Us.7Us.7TUs.6TUm.6h2ms.6U2Yr.5Yh2s.5hY2s.5Y2hms.4srms.5mTGUs.5UGJm.5mUY2s.4hqUm2.4qrYqs.5mq2m.5m2Yr.5r3.'],
    [49, 51, 5, 33, 'r.4s.4m.4m.4s.4s.81s.4r.10s.4r.4m.4s.4s.10s.4s.4m'],
    [49, 51, 1, 5, 'rsmsr'],
    [49, 51, 2, 4, '.rs.s.s.'],
    [49, 51, 2, 4, '.rs.s.r.'],
    [49, 51, 2, 3, '.rs.s.'],
    [49, 51, 2, 3, '.rs.s.'],
  ],
  colas: [
    [6, 54, 16, 34, '.2u3.12uO3u3.8uG3O4u2.6uG6O3u.6uG7Ou.6u2G7Ou.7u2G5Ou.9uG4O2u.9uG2M2Ou.9uM4Ou.9uM3Odu.9uR4du.9uR4du.9uR4du.9uR4du.9uR3d2u.8uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.10uR3d2u.9uR4du.9uR4du.9uR4adu3.7uR2a2f4.7ua6df.8ua5d.10ua4d.11u2ad2.13u2.2'],
    [5, 56, 17, 32, '.u5.11uO5u2.9uG4O3u.8uG6O2u.8uG6O2u.7u2G6O2u.8u2G5Ou.10uG4Ou.10uG3MOu.10uM4O2u.10uM2ROdu.10uR4du.10uR4du.10uR4du.10uR4du.10uR4du.10uR3du.10uR4du.10uR4du.10uR4du.10uR4du.11uR3d2u.10uR4du.10uR4du.10uR4d2u.10uR4d2u3.7uR3a2f4.8uRa4f3.8ua6d.10ua5d.11u2a3d.13u3.2'],
    [4, 58, 18, 31, '.2u3.13u2O3u3.10uG4O3u.9uG6O2u.9uG6O2u.8u2G6Ou.10uG5O2u.10uG4MOu.11uG3MOu.11uM4Ou.12uM2Rdu.12uR3d2u.11uR4du.11uR4du.11uR4du.11uR4du.11uR4du.11uR4du.11uR4du.11uR4du.11uR4du.12uR3d2u.11uR4du.11uR4d2u.11uR3adfu3.8uR3a2f4.9ua6d.10ua6d.11u2a4d.13u3d.17u.2'],
    [3, 60, 19, 29, '.3u.16u2Ou3.12uOGO4u.11uG5O2u2.9uG6O2u.10uG6O2u.10u2G5Ou.12uG4O2u.12uG3MOu.12uM4Ou.13uM2Rd2u.12uR4du.12uR4du.12uR4du.12uR4du.12uR4du.12uR4du.12uR4du.13uR3d2u.12uR4du.12uR4d2u.12uR4du.12uR4d2u4.8uR4adf4.9uR3a3d2.11ua6d.12ua5d.13u2a3.16u3.2'],
    [2, 63, 20, 26, '.2u3.16uO3u2.13uG4O2u2.11uG6O2u.11uG6O2u.11uG6Ou.12uG5O2u.12uG4MOu.13uG2M2Ou.14uM3Odu.13uM2R2du.13uR4du.13uR4du.14uR3d2u.13uR4du.13uR4du.13uR4du.14uR4du.13uR4d2u.12uR5d2u4.9uR4d2f4.9uR4a2f2d.11uR3a4d.12ua6d.13ua5.15u5.2'],
    [2, 66, 20, 24, '.u4.15uO4u2.13uG3O3u.12uG5O2u.11uG6O2u.11uG6O2u.11u2G4O2u.13uG3MOu.13uG2M2O2u.13uM3Rdu.13uR4d2u.13uR4du.13uR4du.14uR3d2u.13uR4du.13uR4d2u.12uR5d2u.3u.8uR5d2u3f.8uR5d2f3.10uR5a2d2.11uR3a4d.12uRa5.14u2a4.16u3.3'],
    [1, 69, 21, 21, '.u4.16uO4u2.14uG3O3u.13uG5O2u.13uG5O2u.12uG6O2u.12u2G5Ou.14uG4MOu.14uG2M2Odu.13uM3R2du.14uMR3d2u.14uR4du.14uR4d2u.13uR5du.5u.8uR4d2u5f.8uR5d3f3.10uR6d2fd.11uR5a3d.12uR4a3.14uR2a4.15u5.3'],
    [0, 72, 22, 19, '.3u.19u2Ou3.16uG2O3u.14uG5O2u.14uG5O2u.13uG6O2u.13uG6O2u.13u2G4MO2u.14uG3MRd2u.14uM3R2du.15uMR3d2u.14uR5d2u.4u2.8uR5d2u4f.10uR5d3f3.10uR7a3d.11uR6a3.13u2R4a3.15u2R2a2.18u4.3'],
    [0, 76, 22, 16, '.u4.17uO4u2.15uG3O3u.14uG5O2u.14uG5O2u.13uG6O2u.13uG6O2u2.12u2G4MOd2u.6u2.5uG2M2R2d2u.4uf.7uM2R4d2u4f2.8uR6d5fd.9uR8a3.11uR8a2.12u2R6a.15u2R4a.17u6.2'],
    [0, 80, 22, 13, '.u4.17uO4u.16uG3O2u2.14uG4O3u.12u2G6O2u2.9u.2uG6O3u2.5u2f.3uG5M2Od2u5f2d.4uG4M2R2d7a.6u2GM3R4d3a3.8u2MR9a.11uR9a.12u3R6a2.14u8.2'],
    [0, 83, 22, 12, '.21u.u3.16u.uO3u2.13uf.uG3O2u.11uf2.uG4O2u2.8uf2.2uG5O3u8dfa.3uG6O3d7a.4u2G5M2R2d3R3a.6uG4M2R9a.6u2GM3R9au.7u3R9u2.11u9.4'],
    [0, 83, 22, 16, '.21u.42u.20uf.19uf.3u2.14uf2.2uO2u2.11uf2.3uG2O2u2.8ud2a.3uG3O3u2.3u3d2Ra2.2uG5O3u3d4R4a.uG7O3d2R7au.uG6M2R9u2.3uG5M2R8u.6u2G3M2R6u2.9u5R2u4.16u2.10'],
    [0, 85, 23, 18, '.20u.21uf.21u.21uf.20uf.21uf.20ud2a.18ud2a3.3u3.10ud2R3a2u2O3u2.7ud2R5u.uG2O3u.3u3d2R6u.uG4O2u3d4R6u.2uG5O4R9u.3uG7M2R8u.5uG6M2R6u2.7u2G4M2R4u2.11u3GM2u4.16u3.13'],
    [0, 85, 23, 22, '.20u.22u.21u.22u.21u.22u.21uf2.20ufa2.18ud2a4.16uda4u.15ud2R4u.15udR4u.15ud2R4u.2u3.8u2d2R4u.2uO3u2.5ud3R5u.2uG2O3u5d2R6u.3uG4O5d2R6u.4uG6OMR8u.5uG7M3R5u.7uG7M2R3u2.9u2G4M3u3.13u7.12'],
  ],
  balanceo: [4, 5, 6, 6, 7, 8, 8, 8, 8, 8, 7, 6, 6, 5, 4, 3, 2, 2, 1, 0, 0, 0, 0, 0, 1, 2, 2, 3],
  coleo: [0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 8, 9, 9, 10, 11, 11, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 12, 12, 12, 11, 11, 10, 9, 9, 8, 7, 7, 6, 5, 4, 4, 3, 2, 2, 1, 1, 1, 0, 0, 0],
  botes: [0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0],
}
