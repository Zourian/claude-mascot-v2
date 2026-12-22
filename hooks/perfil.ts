// La gatita de perfil, mirando a la derecha: un ciclo de caminata por capas.
// Adaptada de la lámina de referencia «Walk cycle» a las proporciones, el píxel
// y la paleta de los sprites del widget. Generado: no se edita a mano.

/** [x, y, ancho, alto, píxeles, orden]: letras de PALETA, y en qué orden pintarlas. */
export type Capa = readonly [number, number, number, number, string, string]

/** Un zapato: un dibujo por giro, y en cada cuadro cuál toca y dónde va. */
export type Zapato = {
  formas: readonly Capa[]
  cual: readonly number[]
  x: readonly number[]
  y: readonly number[]
}

/** Algo que cuelga: cuánto se corre en cada cuadro respecto a lo que lo lleva. */
export type Colgante = { capa: Capa; x: readonly number[]; y: readonly number[] }

type Perfil = {
  cara: Capa
  /** El pelo de atrás, de las puntas a la nuca: llega tarde a cada paso. */
  pelo: readonly Colgante[]
  pecho: Capa
  falda: Capa
  /** El bajo de la falda, que empuja el muslo que va delante. */
  bajo: Colgante
  /** El faldón del abrigo del otro lado: va detrás de las piernas. */
  panel: Colgante
  /** El faldón de este lado, de abajo arriba: cuanto más abajo, más tarde. */
  faldon: readonly Colgante[]
  bolso: Colgante
  /** Las piernas sin zapato, un dibujo por cuadro; en el 0 y el 10 se cruzan. */
  cerca: readonly Capa[]
  lejos: readonly Capa[]
  zapatoCerca: Zapato
  zapatoLejos: Zapato
  /** Los dos pies plantados, para salir y para parar. */
  juntos: Capa
  /** El brazo de este lado: del hombro al codo, y del codo a la mano, que va detrás. */
  altos: readonly Capa[]
  /** El interior de la manga junto al codo, encima del antebrazo. */
  coderas: readonly Capa[]
  cualAlto: readonly number[]
  bajos: readonly Capa[]
  cualBajo: readonly number[]
  codo: { x: readonly number[]; y: readonly number[] }
  /** Cuánto adelanta el hombro de este lado; el otro, al revés. */
  hombro: readonly number[]
  lejanos: readonly Capa[]
  cualLejano: readonly number[]
  /** La cola; su vaivén dura dos ciclos, y la punta sigue a la raíz. */
  colas: readonly Capa[]
  coleo: readonly number[]
  /** Cuánto baja el cuerpo en cada cuadro. */
  botes: readonly number[]
}

export const PERFIL: Perfil = {
  cara: [17, 0, 44, 46, '.20uy.41uefy.13y.25yd3ry.10yugu.23ugdoj2y.8urjdgr.22yoZoecgr.6yujaZpjr.21yrZdpc2goy.4uoaSZfpdr.21rbRgjc2gfu5rgdadogar.19yugR2rcYWcfpgZ2g2proprT2r.17yr3aRdrLCTcf2oZSR2ZaorukUt.15yufdrgS2glF2CFcdoaSR3S2agu3.14yrbSjpZS2oiLCAFed2ZSR3S4Zou.13yrbSbogRS2pVLF3WaS4Zf2S3RSer.12rdS2dodR2SpVFCIWZS4ZgdS3RS2Zdu.10ubOS2foaR3pU2WafdS4adS9gu.8yoM2S2fodR3oVQZd2S3RSaZS8R2ju.7rVGMP2ZdaSR2dZRafNRS3d2S4daS2ZOZVp.6yjM5S6R2SdWIOP2ZgaRPRSg2ZPZMNOcu.5ucOZNPNS2ZOS3RbdMG2M2dgOMON2opaMNMNRNu.5rbS4R3MNZS3fWMN2WNgdM2PRPorfZPMNZOpu.4oS4R4PRS3afPOQ2PWoaPRZSdp2jZ2SRSabu.4oS3R4S6dfR5ZgZS2aSoecpZS4gbu.3uoSR7SR2S2gaRS3RdfS2d2arVUpdZS2Zgbu.3yfSdR9SdgaS5fdSaodjphVjdfaSdogu.3ub2fR9ZfgZS4ZodZorgrh2ejg2aSfuou.3ufgdSR8djpZS4ZpfgrorUEI2ejga2oupu.3ug2aS2R7forS5ZpouojUFX2TVpoafrtu.3upfdS7R2aforS5Zr2YITnsy2sYprgry.y.3ugfZS5dZR2doprS5ZrUEUuytuyuhpmuy.5ugdS6adR2Sr4ZS3RSpGhysLXrYqTIYu.5uogoZSdR3d2R2orUerS4RSpHu2LFLuTlD2Yu.5gpuoZafR2ZfZS2rhcjrS3R3rGXsC2Lr2jEDYu.18SrYWerSR2SaRpTHhCALg2eEDXu.18ariIgpSR2SfQjcE2BAHdfeEDEYt.17douXcrZR2SfdbpHG2EFbgGE2D2Ut.16fgrqhraR3dodoYG6E5it.16gfgrurZdR2SjromTG3E6Hy.17f4jrbfS3dpijUDE2DEGE3Xy.17f4grdfaS2dqE3D5XU2It.25f2S2aqE2D6EH2iy.25fgaSZrWGED4ED2Hu.26o2dSRocVIED2E3Hqr.26roraSgoWciYHG3iro.27r2pafpcr3u4rjp.28op2ap2uro2uxujoy.30jr3u3y.2uou.32ceq.6u2.8', 'rEYSuoRdpZgfayDjMGcbNPUeFWOHTVILhXCtiqQsAlmknBx'],
  pelo: [
    {
      capa: [17, 37, 22, 8, 'yg2u2f2dg3daf4grdfa.rgyuog5faf4grof2.uoyurg3orgdfg2fgr2fg.2uy.yog2r2f3p2fgpuo2.6yogruof2pug2pyro.7ypr.ypfpurgpu.r.8yu.2u2ruyr2y.16y.2ru.3', 'gruypfoda'],
      x: [0, 0, -1, -1, -1, -1, 0, 0, 1, 1, 0, 0, -1, -1, -1, -1, 0, 0, 1, 1],
      y: [0, 1, 0, 0, -1, 0, -1, 0, 0, 1, 0, 1, 0, 0, -1, 0, -1, 0, 0, 1],
    },
    {
      capa: [15, 30, 17, 9, 'urgpuoZafR2ZfZS2ryu3ra2f2S2d2RS2r.3ujZdgdSZfdS2ar.3rZag2aRdgZS2do.2ujSfg2aRfgaSZfg.2ufaorgaZg2a3gf.2uf2u2fdZg2fdaf2.2yg2u2f2dg3daf2.3rgyuog5faf2', 'faudSgZrRoyjp'],
      x: [0, -1, -1, -1, -1, 0, 0, 0, 0, 0, 0, -1, -1, -1, -1, 0, 0, 0, 0, 0],
      y: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  ],
  pecho: [18, 43, 33, 44, '.17tutnq.27ti2sXks2o.22xutY2nYFh2Vsnsn.17siYtYTUnFALklkLvns.13vsUhisYJ2YkCAXniXnun.13tlYXJlXJ2TsF2lk4rvs.12t.2UJlhK3hlkX2lknq2v.16UYs2mhXskL2kLlqus.16UKUYktYkXA2LFYqu2.16KUJYnYKXkA2CLXput.11tk.3KUYnKJ2TnCA2XYpuXt.10tk.3KTYnKJ3nFA2LnouKs.10ti.3K2TlhJ2KlXA2CuosJs.10th.3KTKXsTJKY2A2FupsTs.10tY2.2KXUKmkJ2UsA2kptlXs.10tY2.KXhJ2YtTJTsACsolkXs.10sY2KUiXJ2TlhJUsLYp2Y2ks.10qhYUkYKJ3YsTXnXtovFkis.10rqYlY2J4UsYXlkrpkLk2u.9u2ruihYJ4Kl2YnsoyYLklu.9tquxihYJ5hnhyr2lXLnst.9tly2lh2TJ4XtkyovX2Lvs2.9sv2ymh2XJ4UsuruYXL2vn2.8tv2u2ih2YJ4TsrpnFLCLsn.9uy2utYh3KJ2KYuovXFXLXs.10y4mhX2hUJ2XypunXk2Yns.9ty2xth2YKX2JKsr2.17y2xvih2YJ3Kkupy.16uyruytlUYKJ2Yuoy2.18u6lYKXypul.21u9rnl.25u5tYs.28uyhX.28uzmXh.28uyiKn.28uyYUy.28usTh.29uhJt.28uyU2.29usKk.28uyiJv.17u12yUYy.16h3XK2U5TylKl.15vih4Yh3lmnslTKy.15', 'VYLJushKXktlynUTAvirpFoqCmxz'],
  falda: [36, 69, 14, 16, '.4z7x.6z3xwz2vs.5z7xs.4z9s.4z9n.4z2wz2wz3n.3x2w2z2wz3v.3z2w2zw2z3v.3z3wzw3z2vs.2z6w2z3n.z3wz3w2z3s.z2w3z2w2z3sz3w3z2w2z3nz3w3z2w2z3tz3w3z2w3z2xz3w4zw3z3', 'zwxsvnt'],
  bajo: {
    capa: [31, 83, 19, 10, '.17zx.4z4w4zw3z3.3z5w4z2w2z3.2z6w4z2w2z3.zwz2wz2w4z2w2z3.zwz2wz2w4z2w2z3wzx2zwz2w5zw2z3.zw4z2w5z2w2z2w2x2w2z2w5z5s.12z3x2s.', 'zwxs'],
    x: [0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0],
    y: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  panel: {
    capa: [46, 66, 8, 31, '.2ns2.4ns2q.4nsm2.3nsnln.4nsmt.4ns2t.4nsnlt.3nstlt.3nstTu.3nstXv.3nstYs.4ns3.4ns3.4ns2Xv.3ns2Uv.3ns2Kn.3ns2Tn.3nstUs.3nsuUs.3nstX2v.2nstXTu.2ns2YJn.2nsvhHn.2nsxkHs.2nsvhHs.3sqhJs.3smhJs.2ts2YJs.4yYTt.5s2.5xv.2', 'ynstvXmYJhluUTHqxKk'],
    x: [0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0],
    y: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  faldon: [
    {
      capa: [18, 90, 29, 7, 'th.28uiXJ11s.15ysTJ9Uz2x2z9y.4sYTJ7huyn2s2ntxzs.8ysYTJ4Kq.21vslYJ2Xu.23u2tsqr.14', 'yJszutTxYnhXqiUKvlr'],
      x: [0, 0, 0, 0, -1, -1, -2, -2, -2, -1, 0, 0, 0, 0, -1, -1, -2, -2, -2, -1],
      y: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      capa: [17, 86, 18, 6, '.vih4Yh3lmnslTKvmh4XK2U5TKJYvh4YKJ10nvh4XJ10T.2th2YJ11hy.2uiXJ11s.', 'hJKUvYTXilmnstyu'],
      x: [0, 0, 0, 0, -1, -1, -1, -1, -1, 0, 0, 0, 0, 0, -1, -1, -1, -1, -1, 0],
      y: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  ],
  bolso: {
    capa: [18, 71, 20, 15, '.6uyruy.15ypoj2ru2l.10u2poebe2jpy2upr.5yrpge3de2uyr2t.4typog2e4uy2py.5u2pVIcge2ju3z.5tu2tHEVge2r2u2y.5up2thYu2p2yp2uy.4urojru2r2uyuoprs.4rpjegjog3r2pouh.4upje6gup3y.5yupje5jup2rs.4tusyuroge2r2p2y.5tlhiny2rprup2ry.4vsh5ksy2ur2y.5', 'urepygjotshlVbdIczHEYinvk'],
    x: [0, 0, 0, 0, 0, 0, -1, -1, -1, -1, 0, 0, 0, 0, 0, 0, -1, -1, -1, -1],
    y: [1, 0, 0, -1, 0, -1, 0, 0, 1, 0, 1, 0, 0, -1, 0, -1, 0, 0, 1, 0],
  },
  cerca: [
    [37, 92, 10, 25, '.7N2r2N8r2G8r.rG7r.rGB6r.rGB6r.rGB6r.rGB2N3Br.rGN5Br.rGB5r.2rGB5r.2rGB5r.2rGB5r.2rG2B4r.2rG2B4r.2rGn4Br.2rnL4nr.3nL4nr.2nC6n.2nC6n.2nC6n.2nC6n.2nC6n.2nC.8n.8', 'GBnCNrL'],
    [35, 92, 11, 25, '.9Nr.rN8r.rG8r.rG8r.rG2B5r.2rG2B5r.2rG2B5r.2rG2N5r.2rG2N4Br.2rGB6r.2rGB5r.3rGB5r.3rGB5r.3rGB5r.3rGB5r.3rGn3Br.4rnL3nr.4nL5n.4nC5n.4nC5n.4nC5n.4nC5n.3nC6n.3nC.9n.10', 'rBnCGNL'],
    [32, 92, 13, 25, '.12r.3rN8r.3rG7r.4rG7r.4rGB6r.4rGB6r.4rGB6r.4rGN5r.4rG2N4Br.4rG2B5r.4rGB5r.5rGB5r.5rGB5r.5rGB5r.5rGB4r.6rn4Br.6nL4nr.6nL4nr.5nC5n.6nC5n.6nC5n.6nC5n.6nC5n.5nC.11n.12', 'rBGnCNL'],
    [30, 94, 13, 22, '.4rG8.4rG7r.4rGB6r.3rG2B6r.3rG2B5r.4rGB3N3r.4rGN6r.4rGB5r.5rGB5r.5rGB5r.4rG2B4r.5rGB5r.5rGB5r.5rn4Br.6nL4nr.5nC4Lnr.5nC5n.6nC5n.6nC5n.5nC6n.5nC.11n.12', 'rBGnCNL'],
    [29, 93, 16, 21, '.14Nr.6rG8r.6rG8r.6rG2B6r.6rG2B6r.6rG2B5r.7rG2B5r.7rGB2N4r.6rG2BN4Br.6rG2B5r.6rG2B6r.6rG2B5r.6rG2B5r.7rn2B5r.6rnL2n2B2r.7nCL3nBr.7nC4L2n.8nC6n.7nC6n.8nC6n.14n.9', 'rnBGCNL'],
    [27, 94, 18, 19, '.16Gr.9rG7r.9rG2B5r.9rG2B5r.9rG2B5r.9rG2B5r.8rG2B6r.8rG2N6r.7rG2B2NB3r.7rG3B6r.7rG2B6r.7rG2B6r.7rn3B5r.8nL3nB3r.8nC3L2nBr.8nC5Lnr.8nC7n.8nC7n.9n.4C2n.10', 'rGBnNLC'],
    [28, 94, 18, 19, '.14G3r.9G8r.9rBG2B4r.9rG3B4r.9rG2B5r.9rG2B5r.8rG3B5r.7rG3BN5r.6rG3B2N3B2r.6rG2B7r.6rG2B7r.6n3B6r2.6nCL2nB4r.7nC3L2nB2r.7nC5LnBr.7nC7nr.9C7n.12C4n.15n2.11', 'rBGnNLC'],
    [29, 94, 19, 19, '.13G4r.10rG7r.10rBG3B4r.9rBG3B4r.9rBG2B5r.9rG3B5r.8rG3B6r.7rG3BN6r.6rG3B7r.6rG3B7r.6n3GB7r.6nCL2n2B4r2.6nC3L2nB3r.6n2C5LnBr2.7C7Lnr.10C7n.12C4n2.14C2n.16Cn.14', 'rBGnNLC'],
    [29, 93, 20, 18, '.13N5r.10rG8r.10rG8r.11rBG3B3r.11rBG2B4r.11rG3B4r.10rG3B6r.8rG3BN5Br.7rG3B2N5r.7rG3B8r.6n3GB7r2.5n2CL2nB5r2.6nC3L2nB4r.6n2C5L2nBr2.7C8Lnr.12C5n.15C3n.16Cn2.13', 'rBGnNLC'],
    [31, 93, 19, 18, '.12N5r.10rG8r.9rG8r.10rBG2B4r.10rG3B4r.9rG3B5r.8rG3BN5r.7rG3B2N5r.6rG3B8r.5rnG2B7r2.5n2Ln2B5r2.5n2C2L3nB3r.6nC5L2nBr2.6nC7Lnr.8C8nr.12C4n2.14C2n.16Cn.13', 'rBnGNLC'],
    [35, 90, 18, 21, '.14Nr.16Nr.11N6r.9N9r.8rG8r.8rG8r.9rBG2B5r.8rG3B5r.7rG3N6r.6rG3B2NB4r.6rG2B7r.6rG2B6r2.6n3B6r.7nCL2n2B3r.7nC3L2nB2r.7nC5LnBr.7nC7nr.8C8n.12C4n.14C2n.16n.12', 'rGBNnLC'],
    [40, 87, 15, 24, '.9Br.13Br.13B2r.12N2r.12N3r.6N8r.5rN9r.4rG9r.5rG9r.5rG2B6r.5rG2N6r.4rG3N3B2r.5rG2B6r.4rG3B5r.5rG2B5r.5rG3B4r.6n5B3r.5nCL3nB2r.6nC3L2nr.6nC5Ln.7nC6n.7C6n.9C5n.11C2n.9', 'rBNGnLC'],
    [43, 86, 12, 27, '.6Br.10Br.10B2r.9B2r.9N3r.8N3r.3N9r.rN9r.2rG9r.2rG8r.3rG2B5r.3rG2N5r.3rG2N2B3r.3rG2B4r.4rG2B4r.4rG2B4r.3rG2B4r.4rG2B4r.4rn4B2r.4nL4nr.5nCL3nr.4nC6n.4nC5n.5nC5n.5nC5n.4nC5n.5n.11', 'rBGNnLC'],
    [44, 86, 12, 30, '.5Br.10Br.10B2r.9B2r.9N3r.8N3r.8N4r.2N9r.2rG9r.2rG8r.2rG3B6r.2rG2B3N2Br.3rGN5r.4rG2B4r.4rG2B4r.4rG2B4r.4rG2B4r.4rG2B4r.4rG2B4r.4rGn4Br.4rnL4nr.4rnL4n.5nC5n.5nC5n.5nC5n.5nC5n.5nC5n.5nC.10nC.10n.8', 'rGBNnCL'],
    [43, 89, 14, 26, '.7Br.12Nr.12Nr.12N2r.4rN8r.4rG9r.4rG8r.4rG3B6r.4rG2B6r.5rGB4N2r.5rGN6r.6rGB5r.6rGB5r.6rG2B4r.7rGB4r.7rGB5r.6rGB5r.6rGn5r.7rnL3nr.7nL3C2n.7nC5n.7nC5n.7nC5n.7nC6n.7nC5n.7n.6', 'rGBNnCL'],
    [42, 92, 15, 24, '.8Nr.13Nr.6G8r.5rG9r.5rG2B6r.5rG2B6r.6rG2B6r.5rG2B6r.6rGN5Br.6rG2B5r.7rGB5r.7rGB6r.7rGB5r.7rGB5r.7rG2B4r.8rGn5.8rnL4nr.7rnL2C3n.8nC5n.8nC5n.8nC6n.8nC5n.8nC5.9nC2.4', 'rGBnCNL'],
    [43, 90, 13, 26, '.7Nr.11Nr.11Nr.11N2r.3G9r.3rG9r.3rG2B6r.3rG2B7r.3rG2B6r.4rGB3N2Br.4rGN5Br.5rGB5r.5rGB5r.5rGB5r.5rG2B4r.5rG2B4r.6rGB4r.6rGn4r.6rnL4n.6nL3C2n.6nC5n.6nC5n.6nC6n.6nC5n.6nC5n.6n.6', 'rGBnCNL'],
    [42, 93, 12, 24, '.8Nr.2rG8r.2rG8r.3rG2B6r.2rG2B6r.3rG2B5r.3rG2B6r.3rGN5Br.3rG2B5r.3rG2B5r.4rGB5r.4rGB5r.4rGB5r.4rG2B4r.4rG2n3Br.5rnL3nr.5nL5n.5nC5n.5nC5n.5nC5n.5nC5n.5nC5n.5nC.10n.6', 'rBnCGLN'],
    [41, 92, 11, 25, '.8Nr.2N8r.rG8r.rG8r.2rG2B6r.rG2B6r.2rGB6r.2rG2B5r.3rGN5r.3rGB5r.3rGB5r.3rGB5r.3rGB5r.3rG2B4r.3rG2B4r.3rGn4Br.3rnL4nr.3rnL4n.4nC6n.3nC6n.3nC6n.3nC6n.3nC6n.3nC.9n.7', 'rBnCGNL'],
    [40, 93, 10, 24, '.3N5r.G8r.rG7r.rGB6r.rG2B5r.rG2B6r.rGB6r.rGN5r.2rGB5r.2rGB5r.2rGB5r.2rGB5r.2rG2B4r.2rG2B4r.2rGn4Br.2rnL4nr.2rnL4nr.2nC6n.2nC6n.2nC6n.2nC5n.3nC5n.3nC.8n.8', 'rBnCGNL'],
  ],
  lejos: [
    [37, 85, 18, 23, '.12Vr.16Vr.16Vr.16V2r.15V2r.15c3r.14c3r.12c5r.11c7r.10W7r.10W7r.10Vc2V5r.9c3V5r.9c8r.9cV2cV4r.9V7r.9V6r2.10V5r.12lV3r.13lV2r.14lVr.7lX.6lr.8X.17', 'rcVWlX'],
    [42, 83, 15, 28, '.7Vr.13Vr.13V2r.12V2r.12V3r.11V3r.11V4r.10c4r.10c5r.6c8r.5rc9r.4rW9r.5rW9r.5rc2V6r.5rc8r.4rc6V2r.5rc2V6r.4rc3V5r.5rc2V5r.5rc3V4r.6l5V3r.5lXY3lV2r.6lX3Y2lr.7X5Yl.7lX6l.7X6l.9X5l.11X2l.9', 'rWVclYX'],
    [45, 82, 12, 31, '.4Vr.10Vr.10V2r.9V2r.9V3r.8V3r.8V4r.7V4r.7c5r.6c5r.2rc9r.rc9r.2rW9r.2rW8r.3rc2V5r.3rc7r.3rc4V3r.3rc2V4r.4rc2V4r.4rc2V4r.3rc2V4r.4rc2V4r.4rl4V2r.4lY4lr.5lXY3lr.4lX6l.4lX5l.5lX5l.5lX5l.4lX5l.5l.11', 'rVWclYX'],
    [46, 82, 12, 34, '.3Vr.10Vr.10V2r.9V2r.9V3r.8V3r.8V4r.7V4r.7c5r.6c5r.6c6r.2c9r.2rW9r.2rW8r.2rc3V6r.2rc2V3c2Vr.3rc6r.4rc2V4r.4rc2V4r.4rc2V4r.4rc2V4r.4rc2V4r.4rc2V4r.4rcl4Vr.4rlY4lr.4rlY4l.5lX5l.5lX5l.5lX5l.5lX5l.5lX5l.5lX.10lX.10l.8', 'rWVclXY'],
    [45, 85, 14, 30, '.5Vr.12Vr.12V2r.11V2r.11V3r.10c3r.10c3r.10c4r.4rc8r.4rW9r.4rW8r.4rc3V6r.4rc2V6r.5rc2V3c2r.5rc7r.6rcV5r.6rcV5r.6rc2V4r.7rcV4r.7rcV5r.6rcV5r.6rcl5r.7rlY3lr.7lY3X2l.7lX5l.7lX5l.7lX5l.7lX6l.7lX5l.7l.6', 'rVclXWY'],
    [44, 83, 15, 33, '.5Vr.14r.29Vr.13Vr.13Vr.13V2r.12c2r.12c2r.12c3r.11c3r.6W8r.5rW9r.5rc2V6r.5rc2V6r.6rc2V6r.5rc2V6r.6rc6Vr.6rc2V5r.7rcV5r.7rcV6r.7rcV5r.7rcV5r.7rc2V4r.8rcl5.8rlY4lr.7rlY2X3l.8lX5l.8lX5l.8lX6l.8lX5l.8lX5.9lX2.4', 'rcVlXWY'],
    [45, 85, 13, 31, '.5Vr.11Vr.11Vr.11V2r.10V2r.10c3r.9c3r.9c3r.9c4r.4W8r.3rW9r.3rc2V6r.3rc2V7r.3rc2V6r.4rcV3c2Vr.4rc6Vr.5rcV5r.5rcV5r.5rcV5r.5rc2V4r.5rc2V4r.6rcV4r.6rcl4r.6rlY4l.6lY3X2l.6lX5l.6lX5l.6lX6l.6lX5l.6lX5l.6l.6', 'rcVlXWY'],
    [46, 87, 10, 30, '.4Vr.8Vr.8Vr.8c2r.7c2r.7c2r.7c3r.3W6r.2W7r.3cV6r.2cV6r.2c2V5r.2c2V6r.rc6Vr.rc2V5r.rc2V5r.2rcV5r.2rcV5r.2rcV5r.2rc2V4r.2rc2l3Vr.3rlY3lr.3lY5l.3lX5l.3lX5l.3lX5l.3lX5l.3lX5l.3lX.8l.6', 'rcVlXWY'],
    [46, 85, 8, 32, '.3Vr.6Vr.6Vr.6V2r.5V2r.5c2r.5c2r.5c3r.3c4r.2W5r.2W5r.2V6r.V6r.V6r.2V5r.2c5r.cV5r.cV5r2cV5r2cV5r2c2V4r2c2V4r2cl4Vr2lY4lr2lY4l.lX6l2X6l2X6l2X6l2X6l2X.6l.7', 'rcVlXWY'],
    [43, 89, 9, 28, '.6Vr.7cr.7cr.7cr.6c2r.7Wr.7Wr.7Vr.7Vr.7V2r.6V2r.6cr.7Vr.5V3r.3V5r.2cV5r.rc2V4r.rc2V4r.rcl4Vr.rlY4lr.rlY4lr.lX6l.lX6l.lX6l.lX5l.2lX5l.2lX.7l.8', 'VlrXcYW'],
    [39, 93, 9, 22, 'rc2.6rW3.6rW2.6rcV2.5rcV2.5rcV.6rc.7rc.7r.24r.7Vr.6V2r.5V3r.4l3Vr.3Y4lr.2lY4lr.lX6l.lX6l.2X6l.2X6l.3X5l', 'VlXYcWr'],
    [38, 93, 8, 17, 'rc4.3rW5.2rW6.rc2V5rc2V5rc2V4.rc6.rc5.2rcV4.2rcV3.3rcV3.3rcV2.4rcV2.4rcV.5rcl.5rl.6l.7', 'VcrWl'],
    [34, 93, 12, 24, '.3rc6.5rW7.4rW7r.3rcV6r.3rcV6r.3rcV6r.3rc6r.3rc6Vr.3rc2V5r.3rcV5r.4rcV5r.4rcV5r.4rcV5r.4rcV4r.5rl4Vr.5lY4lr.5lY4lr.4lX5l.5lX5l.5lX5l.5lX5l.5lX5l.4lX.10l.11', 'rVclXWY'],
    [32, 94, 13, 22, '.4rW8.4rW7r.4rcV6r.3rc2V6r.3rc2V5r.4rc2V2c3r.4rc7r.4rcV5r.5rcV5r.5rcV5r.4rc2V4r.5rcV5r.5rcV5r.5rl4Vr.6lY4lr.5lX4Ylr.5lX5l.6lX5l.6lX5l.5lX6l.5lX.11l.12', 'rVclXWY'],
    [31, 94, 15, 20, '.6rW6.8rW7.7rc2V5.7rc2V6.6rc2V5r.6rc2V5r.6rc2Vc4r.5rc2Vc4Vr.5rc2V5r.5rc2V6r.5rc2V5r.5rc2V5r.6rl2V5r.5rlY2l2V2r.6lXY3lVr.6lX4Y2l.7lX6l.6lX6l.7lX6l.13l.8', 'rlVcXWY'],
    [29, 95, 17, 18, '.9rW4.12rc2V3.11rc2V3.11rc2V4.10rc2V4.9rc2V6.8rc8.7rc2V2cV3r.6rc3V6r.6rc2V6r.6rc2V6r.6rl3V5r.7lY3lV3r.7lX3Y2lVr.7lX5Ylr.7lX7l.7lX7l.8l.4X2l.9', 'rVclYXW'],
    [30, 94, 18, 19, '.12W.14W5.13rVc2V2.12rc3V2.12rc2V4.11rc2V5.9rc3V5.8rc3Vc5r.6rc3V2c3V2r.6rc2V7r.6rc2V7r.6l3V6r2.6lXY2lV4r.7lX3Y2lV2r.7lX5YlVr.7lX7lr.9X7l.12X4l.15l2.11', 'rVclWYX'],
    [31, 95, 16, 18, '.9rW2.13rVc2.12rVc2.12rVc2V.11rc3V.10rc3V3.8rc3Vc3.7rc3V5.6rc3V7.4l3cV7r.3lXY2l2V4r2.3lX3Y2lV3r.3l2X5YlVr2.4X7Ylr.7X7l.9X4l2.11X2l.13Xl.11', 'rVclYXW'],
    [31, 94, 14, 17, '.9r.13rW.13rV.12rV.12rc2.10rc3.9rc3Vc.7rc3V2c.6rc3V4.5l3cV5.3l2XY2lV5.2lX3Y2lV4rl2X5Y2lVr2.X8Ylr.6X5l.9X3l.10Xl2.7', 'WrcVlYX'],
    [33, 89, 19, 22, '.16Vr.17cr.17cr.17cr.16c2r.16W3r.15W3r.15V3r.15V3r.16V2r.16c2r.7rc.6c3r.6rc2.6V3r.5rlc2.6Vr2.5l2Yl2.12l2X2Y3.11lX5Y2.10lX7Y.10X8l.13X4l2.14X2l.16Xl.13', 'rlVcYXW'],
  ],
  zapatoCerca: {
    formas: [
      [39, 107, 19, 13, '.5Cy2.13A2Lr2oy.10jLA2qgZ2qy.9yYCAj2agYq2y2.y2u.2yuXYro2XYXjYquL2qy.uorgbae2jeYeXA4Yu2gbZ5abgeLA3LYy2ogaZ5a2bC2LXL2y2rg2aZ2a2b2eYL2CLuq2uo2jge2Y2XLCLu2y.3yY3C2X2Yu3y.6yqXYqyuy2.10quyuq.13', 'yqueYLAgbXaZCojr'],
      [38, 108, 19, 12, '.2LA2CXy2.11qLA2qrgeu.10yYA2qbZbry.8yu2XYuoeY2quy.6yo3gbgjXjXjqyu2y.2yogZ4bgejXjLC2Yy.yqgbZ5ag2YA4Xyurg2aZ4a2bLA3CXyquo2gb2e2babXLX2L2y.uYjYL2XLY2XLC3Lu2.yjY3jqYu4quy3.2quyu2q2u.10', 'yuLYAqgbjXCoeaZr'],
      [37, 108, 19, 12, '.2jLA3Cq.12qLACYuruy.9y2XACubZby.9urqYjub2ju.9rg5oYLjqy.7rgaZ2ae2jXeqy.6rg2Z4bejY2jq2uq.urjgaZ4ag2eCA2Lu.u2qogba2Za2bLA4XyuqY2X2Yg2ebeLC3LYyqyjY2X2LCX3L5Xyq2u5yu10q', 'qyYurLgeAXjCbaZo'],
      [37, 108, 18, 13, '.2qLA4.12qLACYruy.9yuLACrebjy.7yr2qYjra2gy.7yogeg2ogeYqy.6yogaZa2gXjXqy.5yogaZ3agYjYjy3.2yojgZ4ae4X2jy.yqojbZ4abeCA3jy2Y2X2Yge2ZaLA4Cyu2qYXL3e3XL4Xyq2u5qLC6LYy.8y2u2q4yq', 'yobLArgeCYaZXjqu'],
      [36, 108, 18, 14, '.3qLA4.11yuLACXju.10yuLALrg2ry.7yorqYqoZ2ey.7yje2g2oe2qy.7ug2Z2ae2XYjy.5u2g2Z4ejXYqy.4u2ogaZ4ejY2quyq.ujqogaZ3aegeCALu.yqX2LXe2ba2bCA3LyqyuqYXL2e3YCA2CLu.2q2u2yYLCL2X4Lu.7u2qu2LCL2qy.12y5q', 'yuorLgebqAXYCjaZ'],
      [35, 108, 17, 15, '.4qLA2.12yuLA2L2j.8yruCAXuruy.7ugrqYueZar.6yqgZagogber.6yjgaZaboYXq.5qujoaZ3e2jYu.4uq2oaZ4gYjqy.3yY2j2bZ3ajY2qyu.quYLCXgba2bgYCLqy.quyqXLYga2XCA2Cu.4qyqLXe2LA2CLq.6u3C2L3XLq.9uquL3qy.12y4q', 'rqYgjyuLACXebaZo'],
      [34, 107, 16, 17, '.5uY.13yuLA2.10yuqLA2C2.8rouCAYury.6yjgorjrbery.4urgeZagoaZey.4yojbZ2aogjry.3uq2oaZ3eX2jy.3yY2qeZ3ajX2q.3q2XLYeZ3bjejy.3uyYCXgaZage2uy.3qu2YLga3bLCYy.4qyYLe2YCA3q.6yuCLXLC2Lq.8quCL4q.10u3Xu2.13yuq', 'qyjruAZYLCaXegob'],
      [32, 107, 15, 18, '.6y2YL.10yu2LCA.8uorqCACA.5u2og2qC2Y2C.3u2ogeZeruo2u.2uq2ogaZaeoZ2oy.q2YqgZ3boebgy.quXYjZ3aYLju.3quLXeZ3j2ey.4quCebZ2gYXq.5u2Lga2gY2u.6yX2ea2gjqy.6uCYb2LCXu.7jCYLA3Yy.7jCXLC2Ly.8qC2LXqu.9ujXjy.12yuq.', 'geyquCYaLoZjXAbr'],
      [31, 107, 14, 17, '.6y3YL.8yorqLCA.5u2ogoYA4.2qyujgbarCLYL.qyYqjgZ2gurou2qyXjoaZ2aoeZgy.yjXjaZ2aoga2u.2yXLbZ2aeLery.2quCeaZ2gjYu.4uqXeZagYXu.5qCja2jYjy.5yXYbaejYy.6qCebL3yq.6uLXA3Xy.6uL3C3y.7uLCLXju.8yju3.', 'uqyajeoLYCXAgZrb'],
    ],
    cual: [2, 2, 2, 3, 4, 5, 6, 7, 8, 8, 7, 6, 4, 1, 1, 0, 1, 2, 2, 2],
    x: [0, -3, -6, -8, -10, -11, -12, -12, -10, -8, -4, 0, 5, 9, 11, 12, 10, 9, 6, 3],
    y: [6, 6, 6, 5, 4, 3, 2, 1, 0, 0, 0, 1, 3, 4, 5, 6, 6, 6, 6, 6],
  },
  zapatoLejos: {
    formas: [
      [39, 107, 19, 13, '.5Xy2.13L2Xu2ry.10qXL2qoe2ry.9yYL2qoeojq2y2.y3.2y2Yjur2YjYqjrqX2qy.ur2og2j2qj2oYL4qy2oge5g2ojXL3XYy2roge7gL2XY2Xy2ro2ge3g3jY2XLXy4r2qoj4YXLXqy2.3yq2YL2Y3uqy2.6yqYquy4.10uy4.13', 'yjoqXYLrgeu'],
      [38, 108, 19, 12, '.2XL3Yy2.11qXL2qrojy.10yYL2ugeguy.8y3Yjyrj2Yqy2.6yr2qogo2YqYq2y4.2yroe4gojqYqYL2jy.yroge5go2YL4Yy2uo2e8XL4Yy3r2oj5gjYXY4y.yYqYX2Y2jY2XL3Xy2.yqYjq2uYu3q2y4.2uy7.10', 'yYojqXLruge'],
      [37, 108, 19, 12, '.2qXL4q.12uXL2jyuy2.9y2YL2ugegy.9yu2Yqug2qy.9uo5rjXquy.7uoge3j2qYjuy.6uo2e4gjqYjq3y2.yuo2e5go2jL3Xy.y2r2oge6XL4Yy2qYjY2eo2jgjXL3XYy3q2Y3XLY3X5Yyq2y7u9y', 'yuoeqYXLjgr'],
      [37, 108, 18, 13, '.2qXL4.12uXL2Yuy2.9y2YL2ujgoy.7yu2qYque2oy.7yrojo2rojYuy.6yroe3goYqYqy.5yroge3gojqjqy3.2yroje5j4Y2qy.yqrqje4g2jL4qy2Y5o2je2YL5y3q2Y2X2j3YX3Y2yqy6qYL6Xjy.8y3u2q2uyq', 'yroLuqYjXge'],
      [36, 108, 18, 14, '.3qXL4.11y2XL2Yqy.10y2XLXuo2uy.7yruqjqre2jy.7yoj2o2rjoqy.7yo2e3j2Yjqy.5y2o2e4jqYjuy.4y2qoge4joYeuy2u.yq2roge4jojL2Xy.yqY2XYj2ge3L4Xyqy2q2YX2j3eL4Xy.2uy4qXLXY6y.7y2q2uXLX2uy.12y5q', 'yuXeojqLYrg'],
      [35, 108, 17, 15, '.4qYL2.12y2XL2X2q.8yuyXLYyry2.7yorujuje2u.6yroegorogju.6yo2ge2gqY2u.5y2o2e4j2qju.4yqr2ge4ojqry.3yjYq2ge3goYjuy2.uyqXLYoge2gojLXuy.y3qYXeoe2YL4y.4y2qXYj2XL3Xu.6y2uL2XY4u.9yquX3qy.12y4q', 'yoquXLYjger'],
      [34, 107, 16, 17, '.5yY.13y2YL2.10y2uXL4.8uryL2Yyuy.6yo2ququgjry.4yuojegore2jy.4yqoge2groquy.3yuroge3jY2qy.3yYqrje4oY2u.3yqYXj2e3gqjqy.3y2qLYogegoj2y2.3uy2YXoge2jXLqy.4uyYXj2eL4q.6yuLXYXL2Yq.8u2LX4u.10yu2Yuy.13y2q', 'yqogejuLXYr'],
      [32, 107, 15, 18, '.6y2jX.10y3YL2.8yorqL4.5y2o3uL2qYL.3y2rojeju2qry.2yuqroge2jre2ry.yqYroe3grjgoy.y2Y2oe3gjYqy.3y2XYje3oqjy.4y2Ljge2ojYu.5y2Xogeoj2y.6yY2jegoquy.6yLj2eXLYy.7qLYXL3Yy.7qLYXL2Xy.8qLX2Yqy.9yqYqy.12y2u.', 'yoLjreqYXug'],
      [31, 107, 14, 17, '.6y3qY.8yr2uXL2.5y2rorqL4.2y2uo2g2uLXYX.qyjro2e2ou2ruq2yYqrge2grjeoy.yqYqe4rogey.2yY2je3jYqry.2y2Lje3oqjy.4yqYje2ojYy.5uLoegoeqy.5yYjgejojy.6qLjeX2Yy2.6uXYL3Yy.6yX3L3y.7yXLY2qy.8yqu2y.', 'yXrjeqYLuog'],
    ],
    cual: [7, 6, 4, 1, 1, 0, 1, 2, 2, 2, 2, 2, 2, 3, 4, 5, 6, 7, 8, 8],
    x: [-2, 2, 7, 11, 13, 14, 12, 11, 8, 5, 2, -1, -4, -6, -8, -9, -10, -10, -8, -6],
    y: [0, 1, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 5, 4, 3, 2, 1, 0, 0],
  },
  juntos: [37, 92, 21, 34, '.7N2rcr.9rN8rcr.9rG8rWr.10rG7rWr.10rGB6rVr.10rGB6rVr.10rGB6rVr.10rGB2N3BrVr.10rGN5BrVr.10rGB5rVr.11rGB5rVr.11rGB5rVr.11rGB5rVr.11rG2B4rVr.11rG2B4rVr.11rGn4BrVr.11rnL4nrlr.12nL4nrlr.11nC6nXl.11nC6nXl.11nC6nXl.11nC6nXl.11njLA3CqLq.11nqLACYuruy3.9y2XACubZbygy.9urqYjub2juqy.9rg5oYLjqyuy.7rgaZ2ae2jXeqyuy.6rg2Z4bejY2jq2uqy2.urjgaZ4ag2eCA2LuXy.u2qogba2Za2bLA4XyYyuqY2X2Yg2ebeLC3LYyYyqyjY2X2LCX3L5XyYyq2u5yu10quy', 'lGByXnNrgqLeCuVAjYbaZcWo'],
  altos: [
    [23, 48, 12, 18, '.6hY2J.7mJ2U2K.6hJ3U2J.4sUJ4Ys.4mJ5Us.3sYJ5Ks.3sKJ5Ks.3sJ7s.2sUJ6Us.2mJ6Khm.sUJ6Us.2mJ.2J4m.2sU.5JYs.2m.6Tm.9Ks.10Us.10s.10Js.5', 'TsKmJUYh'],
    [24, 48, 11, 16, '.4shYUJ.6mKJU2K.5YJ3U2J.3sUJ4Ys.3sJ5Us.3mJ6s.2sYJ6s.2sKJ6s.2mJ6Ks.sYJ6Ys.sKJ6mr.sJ.J4Us.sU.5Js.2sJ.5Us.2s.5Ks.9Us.3', 'sKJUYmhr'],
    [24, 48, 12, 16, '.4sY2TJ.7mJKU2K.6YJ3U2J.4sUJ4Ys.4sKJ4Ts.4sJ6s.4mJ6s.3sYJ6Us.2sUJ6hs.2sKJ5Km.3mKJ5Ur.2sYJ6s.3sT.4JKs.3sJ.4Ks.4s.5Ks.3sY.5Us.3', 'sKJUYmThr'],
    [25, 48, 11, 16, '.4Y2KJ.6hKTYUK.5YJ3U2J.3sUJ4Vs.3sUJ5s.3sKJ5s.3sJ7r.2mJ6Ts.2mJ6Ym.2sJ6Yr.rYJ6m.2sUJ5Ts.2sK.4JUr.2sJ.4Ks.3s.5Km.2sY.5Us.2', 'smJKYUrThV'],
    [27, 48, 10, 17, '.2Y2KJ.5hTUYUK.3sUJ3U2J.2sUJ4Us.2sUJ5s.2sUJ5Ts.sUJ6s.sUJ6hs2TJ5Km.sKJ5Ts.sKJ5Us.sKJ5Yr.mJ.4Js.2mJ.4Km.2s.5Km.8Us.8Ys.2', 'UJsKYmThr'],
    [27, 48, 10, 17, '.2YUJ2.5YU2YUK.3sTJ3U2J.2sUJ4Us.2sYJ5s.2sYJ6s.2sJ6Us.sJ6hm.sJ6hr.sJ6hr.sJ6s.2sKJ5m.2sJ.4Km.2sJ.4Ks.2s.5Ts.18Ys.', 'JsUYKhmTr'],
    [27, 48, 10, 17, '.2YTJ2.5YU4K.3sTJ3U2K.2sUJ4Ts.2sYJ5Ts.2sJ6s.2mJ6Us.mJ6Uq.sJ6Ts.sKJ5Ts.sUJ5Us.rUJ5Ts.sY.5Us.sY.5Ts.18Us.8Us', 'sYUJTKmqr'],
    [27, 48, 11, 17, '.2UKJ2.6Y2UYUK.4sKJ3UYT.3sKJ4Ks.3sYJ5Ks.3mJ6Ks.2sJ6Km2.sTJ5Km.2sUJ6m.3sJ6s.3mJ6s.3sKJ5s.3sK.4Ks.3sT.4Ks.3sY.5s.10Ys.10s', 'sKUJYmT'],
  ],
  coderas: [
    [24, 58, 7, 8, '.UJ2.4J5.UJ9KJ2TJ3YUK.J3UYU.J3KY.2J5.2', 'JYUKT'],
    [25, 58, 7, 9, '.2J.5J5.UJ9KJ2UJ3VTK.J3UYU.J3TY.2J5.4J.4', 'JUKTYV'],
    [25, 59, 8, 8, '.YJ4.3TJ5K.J3KJK.2J3UK2.YJ3UYU.2J3TY.3J4K.4J3.3', 'YJKUT'],
    [26, 59, 7, 8, '.UJ4.2KJ5.J5K.J3UK2YJ3UYU.J3KY.2J5.3J4.', 'JKUY'],
    [28, 59, 6, 8, 'KJ4.J11KJ3UK2J3UYUJ4Y2J5.2J4.', 'JUKY'],
    [29, 59, 6, 8, 'KJ4.J5KJ5KJ3UKTJ3UY.J4Y2J5.2J4.', 'JKYUT'],
    [29, 59, 7, 8, '.J5.YJ5UYJ4KT.J3YU.2J3UhU.J4U2.J5.3J4.', 'JUYKTh'],
    [30, 59, 7, 8, '.J5.KJ4K.TJ3K2.YJ3YU.2J3KY2.J4K2.J5.3J3.2', 'JKYTU'],
  ],
  cualAlto: [3, 4, 5, 6, 7, 7, 7, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 1, 2],
  bajos: [
    [16, 61, 13, 27, '.6sJ.10sUJ.4s.5sJ2.3Ys.5sJ3.Y2s.4rUJ3UYs.5sJ5Us.5sJ5Um.4sUJ5s.5sKJ5s.5mJ5Us.5sJ4Kr.5rUJ4Ks.4rh2YUJ2Ts.4m2hUh2Y2m.4smYJ2KUhq.3rhYhYUJThs.3rYK2UYh2m.5rmYKJ2Ym.5qhr2mhms.5sGKVhmr.5sB5Vr.5sB4T2r.5mTB2Gqr.6rhUGhm2.7qVJmsr.8rYm.11r2.8', 'srmJhYUBKTqGV'],
    [18, 61, 11, 27, '.4sJ.9sJ.8sKJ.4s.3mJ2.3Ys.3sJ3TYs.3rYJ4Ks.3rUJ4Ks.3sKJ4Ks.3mJ5s.4sJ5s.4sJ4Ks.3rUJ4Ks.3sYUJ3Ts.2rh4Y3m.2rhmK2UYhm.2rmhUKJ2Yq.2qKY2h4s.2sYK2J2Uhs.2r3mhYhm.4sVhm2s.5rBG3s.4mB4GVr.3sB4mUr.3mVG2Urs.4rmVThrm.5rmhUs.8rsr.5', 'rGsmKJhYUBVTq'],
    [19, 61, 10, 28, '.3sJ.8sJ.4s.2sUJ.3Ys.2sKJ2.hYs.2sJ3KUhs.2mJ5s.3mJ5s.3sJ5s.3sJ5s.2sYJ5s.2rUJ4Ks.2rUJ4Ks.2rUKJ3Ts.2sh2Y4m.rhmU3Yhm.rm2TJ3Um.rh7m.rUK5Ym.2rmhYU2hs.2rm2qrmr.4rG4m.3mB4GVr.2sB4mUr.2sKGBGrYr.2rhVU2rm.4shYBs.6r2hq.8rs.3', 'KJsrmhYUGBTqV'],
    [21, 61, 10, 28, '.sJ.8s.5s.2sUJ.3Ys.2rUJ.3Ys.2sTJ3UYs.2sKJ4Um.2sTJ4Ts.2rTJ5s.2sUJ4Ks.2sTJ4Ks.2sTJ4Ks.2rTJ4Ks.2rTJ4Ks.2rh2Y4m.2mhYUY3s.2m2YJ3Thr.sh6mr.qKT3JTYs.rhYU3hq.3rqr2qmr.4sK2G2m.3mB4GVr.2mB4mUr.2sGB2GrYrs.rYV2Grmr.3rsVJms.6rmhr.8r.3', 'srTmJGhYUBKqV'],
    [22, 61, 12, 27, 'sJ.10sJ.4s.5sJ.3Ys.5sJ.3hs.5sJ3KTs.5mJ5Um.4sJ5Ts.4rUJ5s.4rYJ5s.5sJ4Kr.5mJ5Us.4sKJ4Ts.4rUJ4Tm.5sY3h3m.3rh2YUKJYm.3rhmUJKUhm.3rm2h3YUhs.3rU2KJ2Tm.4rU2Yhmqr.5r2qmhNVr.5mG3BGs.5sB4hUr.4mB4mhr.4sG4msr.4rmYV2Js.6r2m2Ym.10r2.', 'rGsUJmhYBKTVqN'],
    [22, 61, 14, 26, 'sJ.4s.7sJ.3Ys.7sJ.4s.7sJ.3Ys.7mJ4KUm.6sKJ4Ks.6rYJ5s.7mJ5Ts.6sTJ4Ks.6sUJ4Ks.7sJ5Us.6sJ5Ks.6rUJ2KTYm2.6sY2h2Y2m.6mhYKJ2Uhr.5smYJUYh2m.5rmh2YUJUm.5rhTK3Ysr.6mYhmrqVmr.5r2qhVKG2q.7sB4Yr.7sB4mhr.6sB4mqs.6sU2KUJs.8rmYVUhr.9r3s.', 'hsrmJYUKBTqVG'],
    [22, 61, 19, 24, 'sJ.3Ys.12sJ.3Ys.12sJ.4s.12sJ.3U2s.11sTJ5Ys.11sJ6s.11sTJ5Ts.11sJ6s.11rUJ5Ts.11mJ6s.11sUJ5Tm.11mJ4Th2m.10rYKTh2U2hs.10sh2UJ2Uhs.10rYmTKYhUYs.9rhmh2UJ2mr.10rmYK2Ysm2r.9rmKYqrhG2hs.9r3hUGBJVm.s.10rB3GrYr.11sB4mr2.11sB2GTJm.12rhYV2YUr.12r2sr3.2', 'shrBJYmUTKGVq'],
    [22, 61, 20, 23, 'sJ.3Ys.13sJ.4s.13sJ.4hs.12sJ.3UTs.12sUJ5Ks.12mJ6Ts.11sYJ6s.12sTJ5Ks.12mTJ5Ts.11shJ6Um.11sUJ5Yhm.11sKJ2UhYUhs.11sUYhUJKh2s.10rh2TJUhUYq.10rhmY2hTJhr.11qm2YK2hqYsr.9r2UKVsqVG2m.10rm2rhKB2hVs.11rmGB3Urhr.12sB4qs.13mB2GUBhr.12rY2V2ms2.13r2sr2.2', 'srYhJmBUKTqVG'],
    [22, 61, 22, 22, 's.4Ys.15sJ.4s.15sJ.4Ys.14sJ.3TJUs.14sJ6Us.13sTJ6Us.13mKJ5KYm.12rhJ6Ks.13rhKJ5Ksq.12sYJ6h2q.12sUJ3KY2Uhs.12sUJUhYJKh2s.12mYhUJKhU2q.12rhmYThUJhr2.12mh3TKYrVYs.11rshT2hrVG2Tm.s.9rqYq2VGBGqYr.12r3B4hrs.15rB2G2hs.15sBGTVUYr.14sh3sr2.16r3.4', 'rshmUYKJqGTBV'],
  ],
  cualBajo: [3, 4, 5, 6, 7, 7, 8, 7, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 2],
  codo: {
    x: [4, 5, 6, 7, 8, 8, 8, 8, 7, 6, 5, 4, 3, 2, 1, 1, 1, 1, 2, 3],
    y: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1],
  },
  hombro: [0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, -1, -1, -1, -1, -1, -1, 0],
  lejanos: [
    [50, 59, 15, 27, 's3.12m2s.12sm2.12rm2s.11rh2s.11shYms.10sh3s.10sh3ms.9shYU2s.9qhYU2Yr.8sh2U3ms.7sh2YU3s.7rmh2UT2Ys.7qh3U2hms.6sh4mYUYs.5rh2m2YUYms.6sm2h2m2Y2s.6shmshUYms.6smsmhmrhm.7rmhqrUGJm.7smrh2G2hs.6s2rhm2TmYs.8rh2qYm2.9rqrmrm.9rqm2hm.9r3mr2.11r2.2', 'smJThrYUqG'],
    [49, 59, 13, 28, 's3.10m2s.10rmq.10rhm.10shms.9shYs.9sh2ms.8mh3s.8mhU2s.8mhU2Yr.7mhU3s.7h2YU2Ys.6mh2UT2m.7h2YT2Ys.6h3Uh2ms.5h2m2YU2s.5m3hUYhmr.4smhm2hYUs.4shmshY2ms2.4s2h2srhm.5smhsqUGJs.5s3h2GJhs.6rhmhJm2.7rhmhmYs.7qrqh2r.6rm3rYr.7r2hq2.10r2.2', 'sThqrmYUJG'],
    [50, 63, 8, 24, 'ms.6hs.6hs.6hq.6Yms.5UYs.5U2s.5U2hs.4U3s.5T2m.5UYhr.4mhYs.4YU2Ys.3hm2hs.3mYU2hs.2h2ms3.3rmUs.4hUGJs.3h2GUhs.2hm2Uhs.2rmrYms.2rq2mqs.3qm2hs.3rmrmr', 'sJhUYrqmTG'],
    [50, 71, 5, 15, 'Ys.4s.9hs.3Us.3m2.3Uhr.2hms.3q.4Ur.3Js.3ms.3hYr.2hYs.3hr', 'hsmrYUqJ'],
    [0, 0, 0, 0, '', ''],
    [0, 0, 0, 0, '', ''],
    [0, 0, 0, 0, '', ''],
    [0, 0, 0, 0, '', ''],
  ],
  cualLejano: [3, 4, 5, 6, 7, 7, 7, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 1, 2],
  colas: [
    [2, 81, 21, 19, '.uOu2.16uG2O2u.15uG3Ou.15uG3O2u.14uG4Ou.14uG4Ou.14uG4Ou.15uG4Ou.14uG4Ou.14uG4O2u.6uf.6uG4Ou.5ud2a.5uG4O2u.4uda4.3uG3M2O2u4d2R2a2u.3uGM3Rd6R4au.4uM3R11u.5uMR12u.7uR11u.9u3R6u2.13u6.6', 'uOGMaRdf'],
    [2, 84, 21, 18, '.u4.16uG2Ou.16uG3Ou.15uG3Ou.15uG4Ou.14uG4Ou.14uG4Ou.8uf.5uG3O2u.7ufa.4uG4Ou.6ud2a3.2uG4O2u.4ud2a4u.2uG4O2u.2ud2R4au.2uG4MO2u2d2R5u.4uG2M2ROd2R6u.5uM4R10u.6uM3R9u.8uR9u2.10u3R2u4.15u2.10', 'uaROMGdf'],
    [2, 90, 21, 14, '.uOu2.10uf.4uG2O2u.9ufa.3uG3Ou.8uda4.uG3O2u.6ud2a4u2G4Ou.6udR4au2G4Ou.5ud2R4u.2uG4Ou.2u2d2R5u.2uG4O2u2d3R5u.3uG5O2d2R6u.5uG4MR8u.7uG3M2R6u.8u2GM3R4u2.11u2MR3u2.15u4.10', 'uOGdaMRf'],
    [2, 90, 20, 15, '.14uf.18uda.16ud2a3.13ud2R3au3Ou2.7udR5u2G2O2u.5ud2R4u.uG3Ou.3u2d2R5u.uG4Ou.ud3R5u.2uG4O2uOdR6u.4uG4O3R6u.5uG5MR6u.7uG5MR4u.8uG4M2R2u2.10u3M2u3.15u2.12', 'udOMGaRf'],
    [2, 86, 18, 16, '.15uf.15uf.15ud2.14ud2a.13ud2R2.12ud2R4.10ud2R6.7u2d2R5u2.2u2.2ud3R5u.2u2O2u2O2R6u.3uG3O3R6u.4uG6M2R3u.5uG7MR2u.7uG6Mu2.8u2G5u.12u5.10', 'uMGdROfa'],
    [2, 84, 18, 14, '.16u2.14u2f2.11u3d2f.10u2d4a.9u2d3R4.8ud3R6.7uOdR8a.3u3O2R8u2.2uO4M3R4u2.3uOG5M2R2u2.5uG7Mu2.7uG7u.10uG4u2.12u4.12', 'duROMGfa'],
    [2, 83, 18, 9, '.6u12.5uOd9f2.3u2O2R7d2a.2u2O3M3R6a2.uO3G4MR6a.2uOG6MR6a.2uG7u8.2uG6u.11u6.11', 'fuRadMGO'],
    [2, 80, 19, 10, '.7u3.14u2Od2u3.9u2O3Rd4u2.5u2O3M3R3d3u3.uO3G4MR5d2f2.uOG6MR6a3duOG6uR6a3.uOG4u2.u2R4a.4u5.5u3a2.17u2.3', 'uaROdMGf'],
    [2, 77, 17, 12, '.7u2.12u3Odu2.8u2O5d2u.6uO3G2M2Rd2u.4uO2G5MR2d2u2.2uOG7R4d2u3OG6MR5d2f.uG3u4R5a3.2u3.4uR5a2.10uR3a2.12u2a2.15u2.2', 'uROdaMGf'],
    [3, 75, 15, 13, '.3u6.7u2O6u2.4uO3G3MRdu.4uOG6R2du.3OG7MRd2u.2uG6MR3d2u.u7R5d2.8uR5d.8uR5a.9uR4a.10uR3a2.10ua4.11u3.', 'udaRGOM'],
    [3, 72, 15, 16, '.2u7.7uO7u.5uO2G4MO2u.4uOG6MOdu.3uG7MRdu.3uG6MR2d2u.3u5R5du.8uR4d2u.7uR5du.8uR5d.9uR4d.9uR5.10uR3a.11uRa3.11ua3.12u2.', 'uOdRaGM'],
    [3, 69, 16, 19, '.3u5.9u2O5u2.6uO2G4O3u.5uOG6MO2u.4uG7MRdu.4u2G6MRdu.6u4GMR3du.9uR4du.9uR4du.10uR4du.9uR4du.9uR5du.9uR4d2u.8uR5d.10uR3a2.11uRa3.11ua4.12u2a2.14u.2', 'uOdRaMG'],
    [4, 64, 17, 24, '.u7.9uO7u.8uOG5O2u.7uG7O2u.6uG8O2u.6u2G5MROu.8u2G2M2Rdu.10uR4d2u.10uR4du.10uR4du.10uR4du.10uR4du.10uR4du.10uR4du.11uR3d2u.10uR4du.10uR4d2u.10uR4d2u2.8uR3a2f3.9uRa4df.9ua6.11ua5.12u2a2.15u.3', 'fuOdRMGa'],
    [4, 60, 17, 28, '.2u6.10uO6u2.7uOG6O2u.6uG8O2u.6uG8Ou.7u3G5O2u.9uG3M2Ou.10uM3Rdu.10uRMR2du.11uR3du.11uR3d2u.10uR3d2u.9uR4du.10uR4du.10uR4du.10uR4du.11uR3d2u.10uR4du.10uR4du.10uR4d2u.10uR4du.10uR4d2u2.8uR3a2f3.9ua5d.11ua5.11u2a4d.12ua2d.14u.3', 'fudRaOGM'],
    [5, 56, 16, 31, '.2u4.11uO4u3.7uOG4O3u.6uG7O2u.6uG7O2u.6uG7Ou.7u3G4O2u.9uG3MOu.9uM4Ou.9uM3ROu.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.9uR4du.10uR4du.9uR4d2u2.7uR3a2f3.8ua5f.9ua6.10ua5d.10u2a3.', 'uaOdRMGf'],
    [6, 56, 15, 33, 'u5.10uO4u2.8G4O3u.7uG5O2u.6uG6Ou.7uG6Ou.7uG5Ou.8uG4Ou.9uG3O2u.8uG2M2Ou.8uM3O2u.8uM3Odu.8uR3d2u.8uR3d2u.8uR3d2u.8uR3d2u.8uR3d2u.8uR3d2u.8uR3d2u.8uR3du.9uR3du.9uR3d2u.8uR4du.8uR4du.8uR4du.8uR4d2u.8uR4d2u.7uR4d2fuf.6uR3a2f2.7uR2a5.8ua5.10ua3.12u3.3', 'fuGdROaM'],
    [5, 58, 15, 33, '.uOu2.10uG2O2u.9uG4Ou.8uG4O2u.8uG4O2u.7uG5Ou.8uG4O2u.8uG4Ou.8uG4Ou.8uG4Ou.8uMGM2Ou.8uM4Ou.8uM4Ou.8uR4du.8uR4du.8uR4du.9uR3d2u.8uR3d2u.8uR4du.8uR4du.8uR4du.8uR4du.8uR4du.8uR4d2u.8uR4du.8uR4d2u.8uR4d2uf.6uR5d2.8uR3a3.9uR2a2.11ua3.12u2a.14u2.', 'udROGMaf'],
    [4, 60, 17, 32, '.2u2.14uO2u.12uG2O2u.11uG3O2u.10uG4O2u.10uG4Ou.10uG4Ou.10uG5Ou.10uG4Ou.10uG4Ou.11uG3O2u.10uG3O2u.10uG2M2Ou.10uM4Ou.10uM3ROu.10uRMR2du.10uR4du.10uR4du.11uR3d2u.10uR4du.10uR4du.10uR4du.11uR4du.10uR4du.10uR4d2u.2u.7uR4d2u2f2.6uR5d3f.8uR5a.11uR4a.12uR3a.13u2a3.14u4.', 'uOdGaRMf'],
    [3, 65, 17, 29, '.u4.13uGO2u.11uG3O2u.10uG4Ou.10uG4Ou.11uG4Ou.10uG4Ou.10uG4Ou.11uG4Ou.10uG4Ou.10uG4Ou.10uG4Ou.11uG2MO2u.10uM4Ou.10uM4Ou.10uM3Rdu.10uR4du.11uR4du.10uR4du.10uR5du.10uR4du.10uR5du2.9uR4d3.9uR6d.10uR6.11uR6.11uR5a.11u3Rau2.13u2.2', 'uOGdRMa'],
    [3, 68, 18, 27, '.u4.13uG2O2u.12uG3Ou.12uG3O2u.11uG4Ou.11uG4Ou.12uG3O2u.11uG4Ou.11uG4Ou.11uG4Ou.12uG4Ou.11uG4Ou.11uG3MOu.11uM4Ou.12uM3Odu.11uM3Rdu.11uR4d2u.11uR4du.11uR4d2u.10uR5d2u.10uR5d2u.10uR5d2.10uR7.11uR7.11u2R6a.11u2R3u3.12u3.3', 'uOGdRMa'],
    [3, 71, 18, 25, 'u2Ou2.13uG2Ou.13uG3Ou.12uG3Ou.12uG3O2u.11uG4Ou.11uG4Ou.11uG4Ou.12uG3O2u.11uG4Ou.11uG4Ou.11uG4O2u.11uG3MOu.11uMGM2Ou.11uM4Odu.11uM3Rdu.11uR4d2u.10uR5d2u.10uR5d2u2.9uR5d3.9uR9.9uR9a.8u2R7au.9u2R4u2.12u4.3', 'uOMGdRa'],
    [2, 74, 19, 23, '.u4.15uG2Ou.13uG3Ou.13uG4Ou.12uG4Ou.13uG3Ou.13uG4Ou.12uG4Ou.12uG4Ou.12uG4O2u.12uG4Ou.12uG4Ou.12uG4O2u.12uG2M2Ou.12uM4Odu.11uM4Rd2u.11uMR4d2u3.8uR6d5.8uR7dR3a.7uR11a.7uR10u.8u2R7u.11u7.2', 'uOGMdRa'],
    [2, 77, 20, 22, '.2u2.17uGOu.15uG3Ou.14uG3O2u.13uG4Ou.13uG4Ou.13uG4Ou.14uG3O2u.13uG4Ou.13uG4Ou.14uG3O2u.13uG4Ou.13uG4O2u.13uG2M2Ou.5u.7uM4Odu2.2ud2.6uM4Rd3u2d2a3.5uM2R4d4R3a2.5uR13u.6uR11u.8uR9u.10u3R3u3.14u3.6', 'auOGMRd'],
  ],
  coleo: [0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9, 10, 11, 11, 12, 12, 13, 13, 13, 14, 14, 14, 14, 14, 15, 15, 16, 16, 17, 17, 18, 19, 20, 21, 22],
  botes: [0, 0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 0, 1, 1, 2, 2, 2, 1, 1],
}
