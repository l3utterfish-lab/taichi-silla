// Dibuja a la persona sentada en su paisaje y la coloca en una postura.
(function () {
  const BASE = { lx: 160, ly: 272, rx: 240, ry: 272, ls: 1, rs: 1, cab: 0, hom: 0, tor: 0, bar: 0, pi: 0, pd: 0, ti: 0, td: 0, xi: 0, xd: 0, ai: 0, ad: 0, gir: 0, lat: 0, inc: 0, pu: 0 };
  const BRAZO = 134;
  let cuenta = 0;

  // Pie, espinilla, muslo y suela por separado, para poder estirar la pierna y levantar el talón.
  const PIERNA = l => `
    <g data-e="pie${l}"><path d="M150 400q-6-16 14-18q18 1 16 18z" fill="#f4efe6"/>
    <path d="M142 406q0-15 21-16q20 1 20 16z" fill="#2b2b33"/><path d="M141 405h43v5q-21 4-43 0z" fill="#f7f3ea"/></g>
    <g data-e="esp${l}"><path d="M148 300L150 386Q164 392 179 386L184 310Z" fill="url(#ID-pan)"/>
    <path d="M171 318L168 380" fill="none" stroke="#1c3247" stroke-width="2" opacity=".45" stroke-linecap="round"/>
    <path d="M154 304L156 380" stroke="#7f9db5" stroke-width="3" opacity=".5" stroke-linecap="round"/></g>
    <path d="M163 266Q149 280 148 302Q150 318 166 319Q181 319 184 314Q198 302 200 284V266Z" fill="url(#ID-pan)"/>
    <path d="M156 300Q166 290 180 296" fill="none" stroke="#1c3247" stroke-width="2" opacity=".45" stroke-linecap="round"/>
    <g data-e="suela${l}" opacity="0"><path d="M-13-2Q-17-22-20-38Q-20-57 0-57Q20-57 20-38Q17-22 13-2Q0 5-13-2Z" fill="#f7f3ea" stroke="#2b2b33" stroke-width="3"/>
    <path d="M-12-44H12M-13-36H13M-11-28H11M-8-10H8" stroke="#b9ad98" stroke-width="3" stroke-linecap="round"/></g>`;
  // La mano está dibujada apuntando hacia la derecha, con el pulgar arriba.
  const MANO = `
    <path d="M-7-7Q0-10 7-8L20-6.500Q23-5 20-3.500L22-2.500Q25-.5 22 1L21.500 2.500Q23 4.500 19.500 5.500L17 6.500Q17 9 13 8.500L-3 8Q-9 6-7-7Z" fill="#f0c29f" stroke="#b97c58" stroke-width="1.100" stroke-linejoin="round"/>
    <path d="M9-3.500L20-3.500M9 .6L21.500 .9M9 4.500L18 5.300" stroke="#c98d66" stroke-width="1" fill="none"/>
    <path d="M-2-7Q2-15 9-14Q12-12 8-9.500L5-6" fill="#f0c29f" stroke="#b97c58" stroke-width="1.100" stroke-linejoin="round"/>`;

  const PUNO = `
    <path d="M-7-9Q0-12 9-11.500Q17-11 17-5V6Q17 11.500 10 11.500L-3 10Q-9 6-7-9Z" fill="#f0c29f" stroke="#b97c58" stroke-width="1.100" stroke-linejoin="round"/>
    <path d="M7-4.500H17M7 1H17M8 6H16.500" stroke="#c98d66" stroke-width="1.100" fill="none"/>
    <path d="M-3-9Q3-13 7-8Q8-2 6 4Q3 6 2 2Q2-4-2-6" fill="#f0c29f" stroke="#b97c58" stroke-width="1.100" stroke-linejoin="round"/>`;

  // Personaje genérico: media melena castaña y blusa verde.
  const FIGURA = {
    tela: ["#3fa58c", "#23806a", "#17594a"], borde: "#0f4637", manga: "#2c9079", brillo: "#63bfa5", puno: "#f0d9a0", cuello: "#2c9079",
    pelo: ["#b98352", "#7d5130"], ceja: "#6b4427", boca: `<path d="M187.500 111.500Q200 115.500 212.500 111.500Q209 122 200 122Q191 122 187.500 111.500Z" fill="#fffaf5" stroke="#c4405a" stroke-width="2.200" stroke-linejoin="round"/><path d="M184 109q-1.500 3 .5 5M216 109q1.500 3-.5 5" stroke="#c98d66" stroke-width="1.100" fill="none" stroke-linecap="round"/>`, pendiente: "#fffdf5",
    pulsera: "",
    detras: `<path d="M200 54Q158 54 161 96Q158 116 168 128Q178 134 187 128L188 118H212L213 128Q222 134 232 128Q242 116 239 96Q242 54 200 54Z" fill="url(#ID-pelo)"/>`,
    coronilla: `<path d="M165 100Q159 54 200 54Q241 54 235 100Z" fill="url(#ID-pelo)"/>`,
    flequillo: `<path d="M186 68Q175 76 174 92Q170 101 175 110Q170 119 175 127Q161 124 164 112Q158 102 165 92Q165 57 200 55Q237 56 236 92Q243 103 236 113Q240 125 225 130Q231 118 226 109Q230 99 224 91Q210 86 186 68Z" fill="url(#ID-pelo)"/>
          <path d="M191 65Q214 80 229 90Q235 100 230 110M198 60Q224 68 232 86M182 65Q170 76 169 92Q164 102 169 112" stroke="#d9ab78" stroke-width="1.500" fill="none" stroke-linecap="round" opacity=".85"/>`,
    adorno: `<path d="M190 176h20M190 204h20M190 232h20" stroke="#f0d9a0" stroke-width="3.500"/>`
  };

  const dibujo = P => `
  <svg viewBox="50 24 300 396" role="img" aria-label="Persona sentada haciendo el ejercicio">
    <defs>
      <linearGradient id="ID-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfdcdf"/><stop offset=".6" stop-color="#f3e6cf"/><stop offset="1" stop-color="#f7d9bd"/></linearGradient>
      <radialGradient id="ID-sol"><stop offset="0" stop-color="#fffaf0"/><stop offset=".62" stop-color="#fff0cf" stop-opacity=".95"/><stop offset="1" stop-color="#ffe6b5" stop-opacity="0"/></radialGradient>
      <linearGradient id="ID-suelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99b6d"/><stop offset="1" stop-color="#a87848"/></linearGradient>
      <linearGradient id="ID-tela" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.tela[0]}"/><stop offset=".55" stop-color="${P.tela[1]}"/><stop offset="1" stop-color="${P.tela[2]}"/></linearGradient>
      <linearGradient id="ID-pan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4d7490"/><stop offset="1" stop-color="#2b4a63"/></linearGradient>
      <radialGradient id="ID-piel" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#fbd9bd"/><stop offset="1" stop-color="#e5ab84"/></radialGradient>
      <linearGradient id="ID-pelo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.pelo[0]}"/><stop offset="1" stop-color="${P.pelo[1]}"/></linearGradient>
      <linearGradient id="ID-mad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a6538"/><stop offset="1" stop-color="#6f4522"/></linearGradient>
    </defs>

    <rect x="-600" y="-500" width="1600" height="880" fill="#bfdcdf"/>
    <rect x="-600" y="-60" width="1600" height="440" fill="url(#ID-cielo)"/>
    <circle data-e="sol" cx="0" cy="0" r="122" fill="url(#ID-sol)"/>
    <path d="M-600 340L-300 250L-120 310L-20 236Q20 200 56 238L120 290L230 262L300 214Q330 196 366 232L480 300L700 240L1000 330V380H-600Z" fill="#9dbfbb"/>
    <path d="M-600 350L-200 300Q0 270 90 318Q190 346 290 312Q400 270 560 316L1000 340V380H-600Z" fill="#6f9f92"/>
    <rect x="-600" y="336" width="1600" height="40" fill="#fff" opacity=".22"/>
    <rect x="-600" y="366" width="1600" height="900" fill="url(#ID-suelo)"/>
    <path d="M-600 366H1000M-600 388H1000M-600 418H1000M-600 460H1000M-600 520H1000" stroke="#8a5f38" stroke-width="1.500" opacity=".45"/>
    <g fill="none" stroke-linecap="round">
      <path d="M62 380Q56 200 70 -200M40 380Q30 180 34 -200M338 380Q346 220 334 -200M362 380Q372 200 366 -200" stroke="#5f9470" stroke-width="7"/>
      <path d="M57 290h9M58 190h9M59 90h9M31 300h9M30 200h9M30 100h9M337 300h9M338 200h9M335 90h9M364 270h9M365 160h9" stroke="#3f7150" stroke-width="2.500"/>
    </g>
    <g fill="#4d8762">
      <path d="M64 120q26-6 38 14q-26 4-38-14zM62 126q18 8 18 30q-18-10-18-30zM60 214q-24 0-32 20q24 2 32-20zM338 108q-26-6-38 12q26 6 38-12zM338 114q-20 8-20 30q20-8 20-30zM342 226q24 0 32 20q-24 0-32-20z"/>
    </g>

    <ellipse cx="200" cy="408" rx="104" ry="12" fill="#5b3a1c" opacity=".35"/>
    <g fill="none" stroke="url(#ID-mad)" stroke-linecap="round">
      <path d="M145 148Q143 280 148 404M255 148.100Q257 280 252 404" stroke-width="9"/>
    </g>
    <path d="M140 146Q200 128 260 146V162Q200 146 140 162Z" fill="#8a5a32"/>
    <path d="M144 200Q200 186 256 200V210Q200 198 144 210Z" fill="#8a5a32"/>
    <path d="M136 284H264Q270 292 264 300H136Q130 292 136 284Z" fill="#a8713f"/><path d="M140 287H260" stroke="#d3a06c" stroke-width="2" stroke-linecap="round"/>

    <g data-e="tronco">
      <path data-e="torso" fill="url(#ID-tela)"/>
      <g data-e="detalle" fill="none" stroke-linecap="round">
        <path d="M200 150V282" stroke="${P.borde}" stroke-width="2"/>
        ${P.adorno}
        <path d="M176 262Q186 254 190 240M224 262Q214 254 210 240" stroke="${P.borde}" stroke-width="2" opacity=".5"/>
      </g>
      <g data-e="cabeza">
        ${P.detras}<path d="M189 114h22v26q-11 10-22 0z" fill="#d79c74"/><path d="M189 124q11 12 22 0v-8h-22z" fill="#b97c58" opacity=".55"/>
        <path d="M183 141Q186 132 190 133Q200 146 210 133Q214 132 217 141Q210 153 200 154Q190 153 183 141Z" fill="${P.cuello}" stroke="${P.puno}" stroke-width="1.800"/>
        ${P.coronilla}
        <g data-e="cara">
          <ellipse cx="174" cy="101" rx="5" ry="7" fill="#e5ab84"/><ellipse cx="226" cy="101" rx="5" ry="7" fill="#e5ab84"/>
          <circle cx="174" cy="110" r="2.400" fill="${P.pendiente}"/><circle cx="226" cy="110" r="2.400" fill="${P.pendiente}"/>
          <path d="M175 94Q176 72 200 72Q224 72 225 94Q226 112 215 121Q207 128 200 128Q193 128 185 121Q174 112 175 94Z" fill="url(#ID-piel)"/>
          ${P.flequillo}
          <g data-e="rasgos">
            <path d="M183 91q6-4 11-1M206 90q6-3 11 1" stroke="${P.ceja}" stroke-width="2.200" fill="none" stroke-linecap="round"/>
            <g class="ojos"><ellipse cx="189" cy="99" rx="2.700" ry="3.300" fill="#3a2a22"/><ellipse cx="211" cy="99" rx="2.700" ry="3.300" fill="#3a2a22"/><circle cx="190" cy="98" r=".9" fill="#fff"/><circle cx="212" cy="98" r=".9" fill="#fff"/></g>
            <path d="M184 96.500q5-3.500 10 0M206 96.500q5-3.500 10 0" stroke="#6b4a3a" stroke-width="1.500" fill="none" stroke-linecap="round"/>
            <path d="M200 100q-3.500 7 .5 8" stroke="#c07f5a" stroke-width="1.700" fill="none" stroke-linecap="round"/>
            ${P.boca}
            <path d="M180 101l-3-1.500M180 104l-3 .5M220 101l3-1.500M220 104l3 .5" stroke="#c98d66" stroke-width="1" stroke-linecap="round"/>
            <ellipse cx="184" cy="109" rx="5" ry="3.500" fill="#e8897a" opacity=".4"/><ellipse cx="216" cy="109" rx="5" ry="3.500" fill="#e8897a" opacity=".4"/>
          </g>
        </g>
      </g>
    </g>
    <g data-e="piernaI">${PIERNA("I")}</g>
    <g data-e="piernaD"><g transform="matrix(-1 0 0 1 400 0)">${PIERNA("D")}</g></g>
    <path data-e="flecha" d="M172 38Q200 24 226 38M226 38l-11-1M226 38l-4-10" fill="none" stroke="#7b2f4b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
    <g data-e="guia" fill="none" stroke="#fff" stroke-width="3" opacity="0"><path data-e="ruta" stroke-dasharray="1 8" stroke-linecap="round"/><circle data-e="finI" r="15"/><circle data-e="finD" r="15"/></g>
    ${["I", "D"].map(l => `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path data-e="b1${l}" stroke="${P.borde}" stroke-width="25"/><path data-e="b2${l}" stroke="${P.manga}" stroke-width="22"/><path data-e="b3${l}" stroke="${P.brillo}" stroke-width="4" opacity=".55"/>
    </g><g data-e="mano${l}"><g data-e="palma${l}">${MANO}</g><g data-e="puno${l}" opacity="0">${PUNO}</g><path d="M-9-11Q-5 0-9 11" fill="none" stroke="${P.puno}" stroke-width="5" stroke-linecap="round"/>${P.pulsera}</g>`).join("")}
  </svg>`;

  // vista = trozo del paisaje que se ve.
  window.crearFigura = function (caja, vista) {
    caja.innerHTML = dibujo(FIGURA).replace(/ID-/g, "f" + (++cuenta) + "-");
    const e = {};
    if (vista) caja.querySelector("svg").setAttribute("viewBox", vista);
    caja.querySelectorAll("[data-e]").forEach(n => { e[n.dataset.e] = n; });

    function brazo(l, lado, hx, hy, x, y, t) {
      const d = Math.min(BRAZO, Math.hypot(x - hx, y - hy));
      // El codo sale hacia fuera y hacia abajo; el tope imita el brazo visto de frente.
      const curva = Math.min(32, Math.sqrt(BRAZO * BRAZO - d * d) / 2);
      const cx = (hx + x) / 2 + lado * curva * 0.75, cy = (hy + y) / 2 + curva * 0.65;
      const mx = (a, b, k) => a + (b - a) * k;
      const linea = `M${hx} ${hy}L${mx(cx, hx, .3)} ${mx(cy, hy, .3)}Q${cx} ${cy} ${mx(cx, x, .3)} ${mx(cy, y, .3)}L${mx(x, cx, .16)} ${mx(y, cy, .16)}`;
      e["b1" + l].setAttribute("d", linea); e["b2" + l].setAttribute("d", linea); e["b3" + l].setAttribute("d", linea);
      e["b3" + l].setAttribute("transform", `translate(${lado * 5} -4)`);
      // La mano sigue al antebrazo; al empujar hacia delante, los dedos miran arriba.
      let ang = Math.atan2(y - cy, x - cx) * 180 / Math.PI;
      const k = Math.min(1, Math.max(0, (t - 1) / 0.5));
      let dif = ((-90 - ang) % 360 + 540) % 360 - 180;
      ang += dif * k;
      e["mano" + l].setAttribute("transform", `translate(${x} ${y}) rotate(${ang}) scale(${t} ${-lado * t})`);
    }

    // alto = rodilla levantada; abre = pierna hacia fuera; ext = pierna estirada hacia quien mira (se ve la suela).
    function pierna(l, lado, alto, talon, ext, abre) {
      e["pierna" + l].setAttribute("transform", `translate(${lado * abre * 10} ${-(alto * 24 + ext * 12 + talon * 10)}) rotate(${-lado * abre * 15} ${200 + lado * 10} 275)`);
      e["pie" + l].setAttribute("transform", `translate(0 ${410 + talon * 10}) scale(1 ${1 + talon * 0.55}) translate(0 -410)`);
      e["pie" + l].setAttribute("opacity", Math.max(0, 1 - ext * 3));
      e["esp" + l].setAttribute("transform", `translate(0 302) scale(1 ${1 - ext * 0.62}) translate(0 -302)`);
      e["suela" + l].setAttribute("transform", `translate(163 ${410 - ext * 52}) scale(${1 + ext * 0.35} ${Math.max(0.01, ext * 1.15)})`);
      e["suela" + l].setAttribute("opacity", Math.min(1, ext * 5));
    }

    function poner(p) {
      const hy = 152 - p.hom, t = p.tor, b = p.bar * 13, g = p.gir;
      // Al girar el tronco los hombros se ven más juntos.
      const h = x => 200 + t + g * 5 + (x - 200) * (1 - 0.18 * Math.abs(g));
      e.torso.setAttribute("d",
        `M${h(174)} ${hy - 12}Q${h(200)} ${hy - 20} ${h(226)} ${hy - 12}Q${h(246)} ${hy - 6} ${h(242) - t / 2} ${hy + 30}` +
        `Q${234 + b} 240 242 290H158Q${166 - b} 240 ${h(158) - t / 2} ${hy + 30}Q${h(154)} ${hy - 6} ${h(174)} ${hy - 12}Z`);
      e.detalle.setAttribute("transform", `translate(${t * 0.6 + g * 15} 0)`);
      e.cabeza.setAttribute("transform", `translate(${t + g * 3} 0)`);
      e.cara.setAttribute("transform", `translate(${p.cab * 5} 0)`);
      e.rasgos.setAttribute("transform", `translate(${p.cab * 10} 0)`);
      // lat = inclinarse a un lado; inc = echarse hacia delante (+) o abrir el pecho hacia atrás (-).
      const giro = p.lat * 20, tam = 1 + 0.06 * p.inc, baja = p.inc * (p.inc > 0 ? 20 : 6), rad = giro * Math.PI / 180;
      e.tronco.setAttribute("transform", `rotate(${giro} 200 285) translate(${200 - 200 * tam} ${285 - 285 * tam + baja}) scale(${tam})`);
      const hombro = x => {
        const dx = (h(x) - 200) * tam, dy = (hy + 2 - 285) * tam + baja;
        return [200 + dx * Math.cos(rad) - dy * Math.sin(rad), 285 + dx * Math.sin(rad) + dy * Math.cos(rad)];
      };
      pierna("I", -1, p.pi, p.ti, p.xi, p.ai);
      pierna("D", 1, p.pd, p.td, p.xd, p.ad);
      // Si la mano descansa en el muslo, sube con él.
      ["I", "D"].forEach(l => { e["palma" + l].setAttribute("opacity", p.pu > 0.5 ? 0 : 1); e["puno" + l].setAttribute("opacity", p.pu > 0.5 ? 1 : 0); });
      const apoyo = y => Math.max(0, 1 - Math.abs(y - 272) / 20);
      brazo("I", -1, ...hombro(167), p.lx, p.ly - apoyo(p.ly) * (p.pi * 16 + p.ti * 8), p.ls);
      brazo("D", 1, ...hombro(233), p.rx, p.ry - apoyo(p.ry) * (p.pd * 16 + p.td * 8), p.rs);
    }    // El sol crece al coger aire y mengua al soltarlo.
    const aire = k => e.sol.setAttribute("transform", `translate(200 128) scale(${0.85 + 0.4 * k})`);
    // Puntos blancos que enseñan hacia dónde van las manos.
    function guia(a, b) {
      const i = a && Math.hypot(a.lx - b.lx, a.ly - b.ly) > 18, d = a && Math.hypot(a.rx - b.rx, a.ry - b.ry) > 18;
      e.guia.setAttribute("opacity", i || d ? 0.9 : 0);
      // Si solo se mueve la cabeza, una flecha enseña hacia dónde.
      const giro = a && !(i || d) ? b.cab - a.cab : 0;
      e.flecha.setAttribute("opacity", giro ? 1 : 0);
      e.flecha.setAttribute("transform", giro < 0 ? "translate(400 0) scale(-1 1)" : "");
      if (!(i || d)) return;
      e.ruta.setAttribute("d", (i ? `M${a.lx} ${a.ly}L${b.lx} ${b.ly}` : "") + (d ? `M${a.rx} ${a.ry}L${b.rx} ${b.ry}` : ""));
      e.finI.setAttribute("transform", i ? `translate(${b.lx} ${b.ly})` : "scale(0)");
      e.finD.setAttribute("transform", d ? `translate(${b.rx} ${b.ry})` : "scale(0)");
    }
    poner(BASE); aire(0);
    return { poner, aire, guia };
  };

  window.postura = (de, cambios) => Object.assign({}, de || BASE, cambios);
  window.suave = k => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, k)))) / 2;
  // curva = desvío a mitad de camino: convierte una línea recta en un arco, y dos arcos en un círculo.
  window.mezclar = function (a, b, k, curva) {
    const s = suave(k), r = {};
    for (const c in BASE) r[c] = a[c] + (b[c] - a[c]) * s;
    if (curva) { const m = Math.sin(Math.PI * Math.min(1, Math.max(0, k))); for (const c in curva) r[c] += curva[c] * m; }
    return r;
  };
})();
