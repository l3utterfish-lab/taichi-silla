// Rutina suave en silla para una espalda delicada.
// Regla: la espalda no trabaja. Nada de girar el tronco, inclinarse, echarse hacia delante,
// estirar las piernas al frente ni subir los brazos por encima de los hombros.
// Postura: lx,ly / rx,ry = manos; ls,rs = tamaño de la mano (más grande = más cerca); cab = cabeza (-1..1);
// hom = subir hombros; bar = barriga; pi,pd = levantar pie; ti,td = talón arriba.
// En cada fase: s = segundos; corto = lo que se dice cuando ya se ha explicado una vez.
// seg = duración del ejercicio; intro = lo que dice la voz al empezar.
(function () {
  const CALENTAR = [
    {
      nombre: "Sentarse y respirar", de: "Chi kung", seg: 44,
      intro: "Apoya la espalda en el respaldo y los dos pies en el suelo. Pon las manos sobre la barriga.",
      inicio: { lx: 184, ly: 238, rx: 216, ry: 238 },
      fases: [
        { di: "Coge aire por la nariz e hincha la barriga", corto: "Coge aire", s: 5, p: { bar: 1, lx: 172, rx: 228, ls: 1.18, rs: 1.18 } },
        { di: "Suelta el aire despacio por la boca", corto: "Suelta el aire", s: 6, p: { bar: 0, lx: 184, rx: 216, ls: 1, rs: 1 } }
      ]
    },
    {
      nombre: "Soltar los hombros", de: "Movilidad", seg: 45,
      intro: "Con las manos en los muslos, sube un poco los hombros y déjalos caer con suavidad.",
      inicio: {},
      fases: [
        { di: "Coge aire y sube los hombros un poquito", corto: "Sube", s: 4, p: { hom: 12 } },
        { di: "Suelta el aire y déjalos bajar", corto: "Baja y suelta", s: 5, p: { hom: 0 } }
      ]
    },
    {
      nombre: "Mirar a los lados", de: "Movilidad", seg: 42,
      intro: "Gira solo la cabeza, muy despacio, hasta donde sea cómodo. El cuerpo se queda quieto.",
      inicio: {},
      fases: [
        { di: "Mira hacia la derecha", corto: "A la derecha", s: 4, p: { cab: 0.7 } },
        { di: "Vuelve al centro", corto: "Al centro", s: 3, p: { cab: 0 } },
        { di: "Ahora hacia la izquierda", corto: "A la izquierda", s: 4, p: { cab: -0.7 } },
        { di: "Y vuelve al centro", corto: "Al centro", s: 3, p: { cab: 0 } }
      ]
    }
  ];

  const CENTRO = [
    {
      nombre: "Subir y bajar las manos", de: "Taichí", seg: 50,
      intro: "Tus manos flotan en el agua. Suben hasta el pecho y vuelven a bajar.",
      inicio: { lx: 160, ly: 268, rx: 240, ry: 268 },
      fases: [
        { di: "Coge aire y deja que las manos suban", corto: "Suben", s: 5, p: { lx: 156, ly: 176, rx: 244, ry: 176, ls: 1.25, rs: 1.25 } },
        { di: "Suelta el aire y bájalas despacio", corto: "Bajan", s: 5, p: { lx: 160, ly: 268, rx: 240, ry: 268, ls: 1, rs: 1 } }
      ]
    },
    {
      nombre: "Abrir y cerrar", de: "Chi kung", seg: 50,
      intro: "Sujeta una pelota ligera delante del pecho. La pelota crece y se encoge.",
      inicio: { lx: 184, ly: 198, rx: 216, ry: 198 },
      fases: [
        { di: "Coge aire y abre las manos", corto: "Abre", s: 5, p: { lx: 122, ly: 194, rx: 278, ry: 194 } },
        { di: "Suelta el aire y ciérralas, sin que se toquen", corto: "Cierra", s: 5, p: { lx: 184, ly: 198, rx: 216, ry: 198 } }
      ]
    },
    {
      nombre: "Despegar los talones", de: "Para las piernas", seg: 42,
      intro: "Las manos descansan en los muslos. Levanta los dos talones, con las puntas en el suelo.",
      inicio: {},
      fases: [
        { di: "Sube los talones", corto: "Sube", s: 3, p: { ti: 1, td: 1 } },
        { di: "Bájalos con suavidad", corto: "Baja", s: 3, p: { ti: 0, td: 0 } }
      ]
    },
    {
      nombre: "Manos de nubes", de: "Taichí", seg: 64,
      intro: "Las manos pasan despacio, como nubes. Se mueven los brazos, y la cintura se queda quieta.",
      inicio: { lx: 176, ly: 238, rx: 222, ry: 176 },
      fases: [
        { di: "Lleva las manos hacia la derecha", corto: "A la derecha", s: 5, p: { lx: 206, ly: 240, rx: 270, ry: 170, cab: 0.4 } },
        { di: "Cambia de manos", corto: "Cambia", s: 3, p: { lx: 178, ly: 176, rx: 224, ry: 238, cab: 0 } },
        { di: "Llévalas hacia la izquierda", corto: "A la izquierda", s: 5, p: { lx: 130, ly: 170, rx: 194, ry: 240, cab: -0.4 } },
        { di: "Cambia otra vez", corto: "Cambia", s: 3, p: { lx: 176, ly: 238, rx: 222, ry: 176, cab: 0 } }
      ]
    },
    {
      nombre: "Acariciar la crin del caballo", de: "Taichí", seg: 54,
      intro: "Una mano sube hacia fuera mientras la otra baja junto a la pierna.",
      inicio: { lx: 188, ly: 236, rx: 212, ry: 206 },
      fases: [
        { di: "Sube la derecha y baja la izquierda", corto: "Sube la derecha", s: 5, p: { lx: 148, ly: 266, rx: 278, ry: 164, cab: 0.4 } },
        { di: "Junta las manos en el centro", corto: "Al centro", s: 4, p: { lx: 188, ly: 206, rx: 212, ry: 236, cab: 0 } },
        { di: "Ahora sube la izquierda", corto: "Sube la izquierda", s: 5, p: { lx: 122, ly: 164, rx: 252, ry: 266, cab: -0.4 } },
        { di: "Y otra vez al centro", corto: "Al centro", s: 4, p: { lx: 188, ly: 236, rx: 212, ry: 206, cab: 0 } }
      ]
    },
    {
      nombre: "Empujar la montaña", de: "Chi kung", seg: 50,
      intro: "Manos delante del pecho, con las palmas al frente. Empuja sin despegar la espalda del respaldo.",
      inicio: { lx: 172, ly: 192, rx: 228, ry: 192 },
      fases: [
        { di: "Suelta el aire y empuja, sin estirar del todo los codos", corto: "Empuja", s: 5, p: { lx: 164, ly: 186, rx: 236, ry: 186, ls: 1.8, rs: 1.8 } },
        { di: "Coge aire y recoge las manos", corto: "Recoge", s: 5, p: { lx: 172, ly: 192, rx: 228, ry: 192, ls: 1, rs: 1 } }
      ]
    },
    {
      nombre: "Pasos tranquilos", de: "Para las piernas", seg: 48,
      intro: "Levanta un pie y luego el otro, solo un poco. Si la espalda tira, levanta nada más el talón.",
      inicio: {},
      fases: [
        { di: "Levanta un poco el pie derecho", corto: "Pie derecho", s: 3, p: { pd: 0.6 } },
        { di: "Apóyalo con suavidad", corto: "Apoya", s: 3, p: { pd: 0 } },
        { di: "Levanta un poco el pie izquierdo", corto: "Pie izquierdo", s: 3, p: { pi: 0.6 } },
        { di: "Apóyalo con suavidad", corto: "Apoya", s: 3, p: { pi: 0 } }
      ]
    }
  ];

  const CALMA = [
    {
      nombre: "Volver a la calma", de: "Chi kung", seg: 48,
      intro: "Para terminar, las manos recogen el aire por los lados y bajan hasta la barriga.",
      inicio: { lx: 184, ly: 238, rx: 216, ry: 238 },
      fases: [
        { di: "Coge aire y abre los brazos, sin pasar de los hombros", corto: "Coge aire", s: 6, p: { lx: 98, ly: 176, rx: 302, ry: 176, bar: 1 } },
        { di: "Suelta el aire y lleva las manos a la barriga", corto: "Suelta el aire", s: 6, p: { lx: 184, ly: 238, rx: 216, ry: 238, bar: 0 } }
      ]
    }
  ];

  window.RUTINA = { CALENTAR, CENTRO, CALMA };
})();
