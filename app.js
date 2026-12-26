(function () {
  const $ = id => document.getElementById(id);
  const VISTA = "40 0 320 420", D = window.DEDICATORIA;

  // ---------- Guardado ----------
  const memoria = {}; // por si el navegador no deja guardar
  const leer = k => { try { return localStorage.getItem("taichi-" + k) || ""; } catch (e) { return memoria[k] || ""; } };
  const guardar = (k, v) => { try { localStorage.setItem("taichi-" + k, v); } catch (e) { memoria[k] = v; } };
  const dias = () => new Set(leer("dias").split(",").filter(Boolean));
  const clave = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

  // ---------- Voz ----------
  // La rutina nunca espera a la voz: si la voz falla o tarda, la figura sigue.
  let turno = 0, hablando = false, alAcabar = null, reloj = 0, frase = null;
  function callar() {
    turno++; hablando = false; alAcabar = null; clearTimeout(reloj); Musica.bajar(false);
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  function hablar(texto, fin) {
    callar();
    const mio = turno;
    hablando = true; alAcabar = fin || null; Musica.bajar(true);
    // Por si la voz no avisa de que ha terminado.
    reloj = setTimeout(() => vozFin(mio), texto.length * 100 + 1500);
    if (window.speechSynthesis) {
      const u = frase = new SpeechSynthesisUtterance(texto); // se guarda para que Safari no la descarte a medias
      const v = speechSynthesis.getVoices().filter(x => /^es[-_]ES/i.test(x.lang));
      if (v.length) u.voice = v.find(x => x.default) || v[0];
      u.lang = "es-ES"; u.rate = 0.95; u.onend = u.onerror = () => vozFin(mio);
      speechSynthesis.speak(u);
    }
  }
  function vozFin(n) {
    if (n !== turno || !hablando) return;
    hablando = false; Musica.bajar(false); clearTimeout(reloj);
    const f = alAcabar; alAcabar = null;
    if (f) f();
  }

  // ---------- Pantallas ----------
  let actual = "";
  const alEntrar = {}; // lo que se pone en marcha al abrir cada pantalla
  function ir(id) {
    if (actual === "sesion" && id !== "sesion") parar();
    if (id !== "sesion" && id !== "final") { callar(); Musica.parar(); }
    if (actual === "regalo") guardar("visto", "1");
    document.querySelectorAll(".pantalla").forEach(p => { p.hidden = p.id !== id; });
    actual = id;
    window.scrollTo(0, 0);
    if (id === "inicio") pintarInicio();
    if (id === "calendario") pintarCalendario();
    if (alEntrar[id]) alEntrar[id]();
  }
  document.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => ir(b.dataset.ir)));
  // Al cambiar de app o bloquear el móvil, la sesión se queda en pausa.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { if (actual === "sesion" && !S.pausa) despierta(true); return; }
    if (actual === "sesion" && !S.pausa) pausar();
    Musica.parar();
  });
  // Mantiene la pantalla encendida durante la sesión.
  let vela = null, quiere = false, pidiendo = false;
  async function despierta(si) {
    quiere = si;
    if (!navigator.wakeLock) return;
    if (!si) { if (vela) vela.release().catch(() => {}); vela = null; return; }
    if (pidiendo || (vela && !vela.released)) return;
    pidiendo = true;
    try {
      const v = await navigator.wakeLock.request("screen");
      if (quiere) vela = v; else v.release().catch(() => {});
    } catch (e) { /* con poca batería puede negarlo: la rutina sigue */ }
    pidiendo = false;
  }

  function pintarInicio() {
    const d = dias(), n = d.size, min = minutosDe(rutina(duracion()));
    [...$("iDuracion").children].forEach((b, i) => {
      b.innerHTML = `${DURACIONES[i][0]}<small>${minutosDe(rutina(i))} min</small>`;
      b.setAttribute("aria-pressed", i === duracion());
    });
    [...$("iMarcha").children].forEach((b, i) => b.setAttribute("aria-pressed", i === marcha()));
    $("iEstado").textContent = !rutina(0).length ? "Has quitado todos los ejercicios. Pon alguno para empezar."
      : d.has(clave(new Date())) ? "Hoy ya has practicado. ¡Muy bien!"
      : n ? "Muévete sin prisa. Son unos " + min + " minutos."
      : "Tu primera rutina dura unos " + min + " minutos.";
  }

  function pintarCalendario() {
    const hoy = new Date(), a = hoy.getFullYear(), m = hoy.getMonth(), d = dias();
    const mes = hoy.toLocaleDateString("es-ES", { month: "long" });
    $("cMes").textContent = mes[0].toUpperCase() + mes.slice(1) + " de " + a;
    let h = ["L", "M", "X", "J", "V", "S", "D"].map(x => "<b>" + x + "</b>").join("");
    h += "<i></i>".repeat((new Date(a, m, 1).getDay() + 6) % 7);
    let total = 0;
    for (let i = 1, f = new Date(a, m + 1, 0).getDate(); i <= f; i++) {
      const hecho = d.has(clave(new Date(a, m, i)));
      if (hecho) total++;
      h += `<span class="${hecho ? "hecho" : ""} ${i === hoy.getDate() ? "hoy" : ""}">${i}</span>`;
    }
    $("cDias").innerHTML = h;
    $("cTotal").textContent = total === 0 ? "Los días que completes la rutina se pintarán de verde."
      : total === 1 ? "Este mes has practicado 1 día." : "Este mes has practicado " + total + " días.";
  }

  // ---------- Duración y ritmo ----------
  const DURACIONES = [["Corta", 1], ["Larga", 2]]; // vueltas a la parte central
  const MARCHAS = [["Normal", 1], ["Más lento", 1.35]]; // multiplica los segundos de cada gesto
  const elegido = (k, n) => (leer(k) === "" ? 0 : Math.min(n - 1, Number(leer(k)) || 0));
  const duracion = () => elegido("duracion", DURACIONES.length);
  const marcha = () => elegido("marcha", MARCHAS.length);
  const ciclo = e => e.fases.reduce((s, f) => s + f.s, 0);

  // Prepara un ejercicio: k = cuánto se alargan o acortan los gestos; dura = segundos, en vueltas enteras.
  function preparar(e, seg, parte, extra) {
    const x = Object.assign({ e, parte, voz: "", repetido: false, tranquilo: false }, extra);
    x.k = e.rondas ? 1 : MARCHAS[marcha()][1];
    x.vueltas = e.rondas || Math.max(2, Math.round(seg / (ciclo(e) * x.k)));
    x.dura = x.vueltas * ciclo(e) * x.k;
    return x;
  }
  const quitados = () => new Set(leer("quitados").split("|").filter(Boolean));
  function rutina(i) {
    const n = DURACIONES[i][1], q = quitados(), quedan = l => l.filter(e => !q.has(e.nombre));
    const l = quedan(RUTINA.CALENTAR).map((e, j) => preparar(e, e.seg, "Calentamiento", { voz: j ? "" : "Empezamos." }));
    for (let v = 1; v <= n; v++) {
      quedan(RUTINA.CENTRO).forEach((e, j) => l.push(preparar(e, e.seg, n > 1 ? "Vuelta " + v + " de " + n : "Parte central", {
        repetido: v > 1,
        voz: j || v === 1 ? "" : "Segunda vuelta. Si la espalda te lo pide, dale a pausa y levántate un momento."
      })));
    }
    quedan(RUTINA.CALMA).forEach(e => l.push(preparar(e, e.seg, "Vuelta a la calma", { tranquilo: true })));
    return l;
  }
  const minutosDe = l => Math.round(l.reduce((s, x) => s + x.dura, 0) / 60);
  const mmss = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");

  // ---------- Sesión ----------
  const figura = crearFigura($("sFigura"), VISTA);
  const S = {
    lista: [], i: 0, rutina: false, pausa: false, estado: "", rep: 0, fase: 0, t: 0, hecho: 0,
    aire: 0, airea: 0, de: null, a: null, pose: null,
    dichas: new Set(), guiadas: 0, guiar: false, intro: "", animado: false // lo que ya ha dicho la voz
  };
  let cuadro = 0, antes = 0;

  const hayMusica = () => leer("musica") !== "no";
  function pintarMusica() {
    document.querySelectorAll(".musica").forEach(b => {
      b.textContent = hayMusica() ? "Música: sí" : "Música: no";
      b.setAttribute("aria-pressed", hayMusica());
    });
  }
  document.querySelectorAll(".musica").forEach(b => b.addEventListener("click", () => {
    guardar("musica", hayMusica() ? "no" : "si");
    pintarMusica();
    if (actual === "sesion" && !S.pausa && hayMusica()) Musica.tocar(); else Musica.parar();
  }));

  function empezar(lista, esRutina) {
    S.lista = lista; S.rutina = esRutina;
    ir("sesion");
    ejercicio(0);
  }
  function parar() { callar(); despierta(false); cancelAnimationFrame(cuadro); S.estado = ""; }

  // La figura pasa sin detenerse de un ejercicio al siguiente, y la voz lo explica con la figura ya en marcha.
  function ejercicio(i, seguido) {
    parar();
    const x = S.lista[i], e = x.e;
    S.i = i; S.rep = 0; S.fase = 0; S.hecho = 0; S.aire = S.airea = 0;
    S.dichas = new Set(); S.guiadas = 0; S.animado = false;
    if (!seguido) S.pose = postura(null, e.inicio);
    $("sParte").textContent = x.parte + (e.de ? " · " + e.de : "");
    $("sNombre").textContent = e.nombre;
    $("sTexto").textContent = "";
    $("sDetalle").textContent = e.intro;
    $("sCuenta").textContent = S.lista.length > 1 ? (i + 1) + " de " + S.lista.length : "";
    $("sAnterior").disabled = i === 0; $("sAnterior").style.opacity = i === 0 ? 0.4 : 1;
    S.pausa = false; $("sPausa").textContent = "Pausa"; $("sEscena").classList.remove("quieta");
    despierta(true);
    if (hayMusica()) Musica.tocar();
    S.estado = "mover";
    S.intro = [x.voz, e.nombre + ".", x.repetido ? "" : e.intro].filter(Boolean).join(" ");
    decirIntro();
    fase(); antes = 0;
    cuadro = requestAnimationFrame(mover);
  }
  function decirIntro() { hablar(S.intro, () => { S.intro = ""; }); }

  const respira = (f, aire) => (/coge aire/i.test(f.di) ? 1 : /suelta el aire/i.test(f.di) ? 0 : aire);
  // A ritmo Más lento, los pies se levantan también menos.
  function amplitud(p) {
    if (marcha() !== 1) return p;
    const r = Object.assign({}, p);
    ["pi", "pd"].forEach(c => { if (r[c]) r[c] *= 0.7; });
    return r;
  }
  function fase() {
    const x = S.lista[S.i], e = x.e, f = e.fases[S.fase];
    const base = S.rep || S.fase ? S.pose : postura(null, e.inicio);
    S.t = 0; S.de = S.pose; S.a = postura(base, amplitud(f.p));
    S.aire = S.airea; S.airea = respira(f, S.airea);
    // Los puntos blancos solo ayudan en los movimientos lentos y rectos.
    if (!f.v && f.s * x.k >= 2.2) figura.guia(S.de, S.a); else figura.guia(null);
    if (S.fase === 0) {
      // En los gestos rápidos la voz marca solo algunas vueltas, para no agobiar.
      S.guiar = ciclo(e) >= 6 || (!hablando && (S.guiadas < 2 || S.rep % 5 === 0));
      if (S.guiar && !hablando) S.guiadas++;
    }
    if (!f.di) return;
    const texto = S.dichas.has(S.fase) && f.corto ? f.corto : f.di;
    $("sTexto").textContent = texto;
    if (S.guiar && !hablando) { S.dichas.add(S.fase); hablar(texto); }
  }
  function mover(ahora) {
    if (S.estado !== "mover" || S.pausa) return;
    const x = S.lista[S.i], e = x.e, f = e.fases[S.fase], dura = f.s * x.k;
    // Tiempo real; el tope solo evita saltos si el móvil se queda parado un momento.
    S.t += antes ? Math.min(0.5, (ahora - antes) / 1000) : 0;
    antes = ahora;
    S.pose = mezclar(S.de, S.a, S.t / dura, f.v);
    figura.poner(S.pose);
    figura.aire(S.aire + (S.airea - S.aire) * suave(S.t / dura));
    const va = S.hecho + Math.min(dura, S.t), queda = Math.max(0, x.dura - va);
    $("sBarra").style.width = (100 * va / x.dura) + "%";
    $("sReloj").textContent = mmss(Math.max(0, Math.ceil(queda - 0.001)));
    $("sSeg").textContent = dura >= 3 ? Math.max(1, Math.ceil(dura - S.t)) : "";
    if (!S.animado && e.animo && !hablando && va > x.dura / 2) {
      S.animado = true; $("sDetalle").textContent = e.animo; hablar(e.animo);
    }
    if (queda < 5 && S.lista[S.i + 1]) $("sDetalle").textContent = "Ahora viene: " + S.lista[S.i + 1].e.nombre;
    if (S.t >= dura) {
      const sobra = S.t - dura; // lo que se pasa de una fase cuenta para la siguiente
      S.hecho += dura;
      if (++S.fase === e.fases.length) { S.fase = 0; S.rep++; }
      if (S.rep === x.vueltas) return acabado();
      fase(); S.t = sobra;
    }
    cuadro = requestAnimationFrame(mover);
  }
  function acabado() {
    Musica.campana();
    if (S.i + 1 < S.lista.length) return ejercicio(S.i + 1, true);
    if (S.rutina) { const d = dias(); d.add(clave(new Date())); guardar("dias", [...d].join(",")); }
    $("fTitulo").textContent = S.rutina ? "¡Rutina terminada!" : "¡Muy bien!";
    $("fTexto").textContent = S.rutina ? "Hoy ya está marcado en tu calendario. Bebe un poco de agua y sigue con tu día."
      : "Has terminado el ejercicio «" + S.lista[0].e.nombre + "».";
    ir("final");
    hablar($("fTitulo").textContent + (S.rutina ? " ¡Qué bien lo has hecho!" : ""));
  }
  function pausar() {
    S.pausa = !S.pausa;
    $("sPausa").textContent = S.pausa ? "Seguir" : "Pausa";
    $("sEscena").classList.toggle("quieta", S.pausa);
    if (S.pausa) { callar(); despierta(false); cancelAnimationFrame(cuadro); Musica.parar(); return; }
    despierta(true);
    if (hayMusica()) Musica.tocar();
    if (S.intro) decirIntro();
    antes = 0; cuadro = requestAnimationFrame(mover);
  }
  $("sPausa").onclick = pausar;
  $("sSalir").onclick = () => ir("inicio");
  $("sAnterior").onclick = () => ejercicio(S.i - 1);
  $("sSiguiente").onclick = () => (S.i + 1 < S.lista.length ? ejercicio(S.i + 1) : ir("inicio"));
  // La primera vez se pasa antes por el aviso de seguridad.
  const empezarRutina = () => { const l = rutina(duracion()); if (l.length) empezar(l, true); else ir("lista"); };
  $("iEmpezar").onclick = () => (leer("aviso") ? empezarRutina() : ir("consejos"));
  $("kEmpezar").onclick = () => { guardar("aviso", "1"); empezarRutina(); };
  $("fRepetir").onclick = () => empezar(S.lista, S.rutina);

  // ---------- Contenido ----------
  function selector(caja, opciones, k) {
    opciones.forEach(([nombre], i) => {
      const b = document.createElement("button");
      b.textContent = nombre;
      b.onclick = () => { guardar(k, String(i)); pintarInicio(); };
      $(caja).append(b);
    });
  }
  selector("iDuracion", DURACIONES, "duracion");
  selector("iMarcha", MARCHAS, "marcha");
  pintarMusica();

  const todos = [...RUTINA.CALENTAR, ...RUTINA.CENTRO, ...RUTINA.CALMA];
  function pintarLista() {
    const q = quitados();
    $("lLista").replaceChildren(...todos.map((e, i) => {
      const fuera = q.has(e.nombre), linea = document.createElement("div");
      linea.className = "linea" + (fuera ? " fuera" : "");
      linea.innerHTML = `<button class="fila"><span class="num">${i + 1}</span><span>${e.nombre}<small>${e.de}</small></span></button>
        <button class="poner" aria-label="${fuera ? "Poner" : "Quitar"} ${e.nombre}">${fuera ? "Poner" : "Quitar"}</button>`;
      linea.children[0].onclick = () => empezar([preparar(e, 60, "Suelto")], false);
      linea.children[1].onclick = () => {
        if (fuera) q.delete(e.nombre); else q.add(e.nombre);
        guardar("quitados", [...q].join("|"));
        pintarLista();
        $("lLista").children[i].children[1].focus({ preventScroll: true });
      };
      return linea;
    }));
  }
  alEntrar.lista = pintarLista;

  // Recorre las fases de un ejercicio en bucle: dice cómo está la figura en cada segundo.
  function recorrido(e) {
    let p = postura(null, e.inicio), aire = 0;
    const tramos = e.fases.map(f => {
      const t = { s: f.s, v: f.v, de: p, a: postura(p, f.p), aire0: aire };
      aire = respira(f, aire);
      t.aire1 = aire; p = t.a;
      return t;
    });
    const largo = ciclo(e);
    return seg => {
      let s = seg % largo, i = 0;
      while (s >= tramos[i].s && i < tramos.length - 1) s -= tramos[i++].s;
      const t = tramos[i], k = s / t.s;
      return { pose: mezclar(t.de, t.a, k, t.v), aire: t.aire0 + (t.aire1 - t.aire0) * suave(k) };
    };
  }
  // En la portada y al terminar, la figura también se mueve, sin parar.
  function animar(caja, pantalla, e) {
    const fig = crearFigura(caja, VISTA), en = recorrido(e);
    let ini = 0, viva = false;
    const paso = ahora => {
      if (actual !== pantalla) { viva = false; return; }
      ini = ini || ahora;
      const x = en((ahora - ini) / 1000);
      fig.poner(x.pose); fig.aire(x.aire);
      requestAnimationFrame(paso);
    };
    return () => { if (!viva) { viva = true; ini = 0; requestAnimationFrame(paso); } };
  }
  const ejer = n => todos.find(e => e.nombre === n);
  alEntrar.inicio = animar($("iFigura"), "inicio", ejer("Abrir y cerrar"));
  alEntrar.final = animar($("fFigura"), "final", ejer("Volver a la calma"));

  if (D.titulo) {
    $("rTitulo").textContent = D.titulo;
    $("rMensaje").textContent = D.mensaje;
    $("rFirma").firstChild.textContent = D.firma;
    $("iDedicatoria").hidden = false;
  }

  // El aviso para instalarla sale solo en iPhone o iPad y si aún no se ha añadido a la pantalla de inicio.
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  $("iInstalar").hidden = !apple || navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  $("kPantalla").hidden = !!navigator.wakeLock;
  if (window.speechSynthesis) speechSynthesis.getVoices(); // para que la lista de voces esté lista
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

  ir(D.titulo && !leer("visto") ? "regalo" : "inicio");
})();
