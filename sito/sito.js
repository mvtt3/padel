(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CLIP = window.CLIP, FPS = 24, radice = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), topo = matchMedia('(hover:hover) and (pointer:fine)');
  const ampio = matchMedia('(min-width:900px),(min-width:600px) and (max-height:520px)');
  const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const tra = (v, a, b) => lim((v - a) / (b - a)), morbido = t => t * t * (3 - 2 * t);
  // telefoni con poca memoria o con il risparmio dati acceso: stesso sito, senza gli effetti pesanti
  let leggero = (navigator.deviceMemory || 8) <= 4 || !!navigator.connection?.saveData;
  const alleggerisci = () => { leggero = true; radice.classList.add('leggero'); };
  if (leggero) alleggerisci();
  const riposo = (f, ms = 1500) => window.requestIdleCallback ? requestIdleCallback(f, { timeout: ms }) : setTimeout(f, 200);
  // chiama f a ogni fotogramma nuovo del video, non a ogni aggiornamento dello schermo
  const aFotogramma = (v, f) => { if (!v.requestVideoFrameCallback) return false; const giro = () => { f(); v.requestVideoFrameCallback(giro); }; v.requestVideoFrameCallback(giro); v.addEventListener('timeupdate', f); return true; };
  const metti = (e, p, v) => { if (e['_' + p] !== v) { e['_' + p] = v; e.style[p] = v; } };

  /* ---------- lingua: i testi stanno in lingue.js ---------- */
  let lingua = 'it';
  const dice = k => window.LINGUE[lingua][k] ?? k;
  function parla(l, salva) {
    lingua = l; radice.lang = l; document.title = dice('titolo');
    $$('[data-t]').forEach(e => { e.innerHTML = dice(e.dataset.t); });
    $$('[data-ta]').forEach(e => e.dataset.ta.split(',').forEach(c => { const [a, k] = c.split(':'); e.setAttribute(a, dice(k)); }));
    $$('button[data-lingua]').forEach(b => b.dataset.lingua && b.setAttribute('aria-pressed', b.dataset.lingua === l));
    dispatchEvent(new Event('lingua'));
    if (salva) { try { localStorage.setItem('pep:sito-lingua', l); } catch (e) { /* senza memoria si riparte dall'italiano */ } }
  }
  $$('button[data-lingua]').forEach(b => b.addEventListener('click', () => { parla(b.dataset.lingua || (lingua === 'it' ? 'en' : 'it'), true); misura(); segui(); }));
  lingua = radice.lang === 'en' ? 'en' : 'it';
  // chi ha il telefono in un'altra lingua trova un invito a cambiarla. Nessuno viene spostato da solo, così i motori di ricerca leggono tutte e due le versioni
  const avviso = $('.avviso'), altra = { it: ['This page is also in English', 'View in English', 'Close', 'en'], en: ['Questa pagina è anche in italiano', 'Leggi in italiano', 'Chiudi', 'it'] }[lingua];
  let scelta = null; try { scelta = localStorage.getItem('pep:sito-lingua'); } catch (e) { /* niente memoria */ }
  if (!scelta && /^it/i.test(navigator.language || 'it') !== (lingua === 'it')) {
    const [testo, vai, chiudi, l] = altra, a = $('a', avviso), x = $('button', avviso), via = () => { avviso.classList.remove('su'); setTimeout(() => { avviso.hidden = true; }, 300); };
    avviso.lang = l; $('p', avviso).textContent = testo; a.textContent = vai; a.href = '#'; a.hreflang = l; x.setAttribute('aria-label', chiudi); avviso.hidden = false;
    setTimeout(() => avviso.classList.add('su'), 900);
    a.addEventListener('click', e => { e.preventDefault(); parla(l, true); misura(); segui(); via(); }); x.addEventListener('click', () => { try { localStorage.setItem('pep:sito-lingua', lingua); } catch (e) { /* niente memoria */ } via(); });
    $$('button[data-lingua]').forEach(b => b.addEventListener('click', via));
  }
  try { const l = localStorage.getItem('pep:sito-lingua'); if (l && l !== lingua && window.LINGUE[l]) parla(l); } catch (e) { /* niente memoria */ }

  /* ---------- video: si caricano e suonano solo quando si vedono ---------- */
  // le immagini più in basso aspettano la prima schermata, che così arriva prima. Partono quando è pronta, o al primo tocco della pagina
  let sblocca; const sbloccato = new Promise(f => { sblocca = f; });
  const attese = () => { radice.classList.add('tutto'); $$('[data-attesa]').forEach(v => { v[v.tagName === 'IMG' ? 'src' : 'poster'] = v.dataset.attesa; v.removeAttribute('data-attesa'); }); sblocca(); };
  const dopo = () => { const v = $('.v-partita'); if (v.readyState > 2) return attese(); v.addEventListener('canplay', attese, { once: true }); setTimeout(attese, 3500); };
  document.readyState === 'complete' ? dopo() : addEventListener('load', dopo); addEventListener('scroll', attese, { once: true, passive: true });
  const carica = v => {
    if (!v.dataset.src) return; const piccolo = v.dataset.srcM && !(innerWidth * Math.min(devicePixelRatio || 1, 2) > 1500 && !leggero);
    if (v.dataset.poster) v.poster = piccolo ? v.dataset.poster.replace('.webp', '-m.webp') : v.dataset.poster;
    v.src = piccolo ? v.dataset.srcM : v.dataset.src; delete v.dataset.src;
  };
  const suona = (v, si) => { if (si && !calmo.matches) { carica(v); if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); };
  const quandoVede = (e, f, soglia = .15) => new IntersectionObserver(es => f(es[es.length - 1].isIntersecting), { threshold: soglia }).observe(e);
  const vicino = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$('video[data-src]', e.target).forEach(v => { v.preload = navigator.connection?.saveData ? 'metadata' : 'auto'; carica(v); }); vicino.unobserve(e.target); } }), { rootMargin: '900px 0px' });
  $$('.come,.montaggio,.film').forEach(e => vicino.observe(e));
  const titoli = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('steso'); titoli.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  $$('.capo h2').forEach(e => titoli.observe(e));

  /* ---------- riquadri, nomi e palla disegnati sopra il video ---------- */
  const COLORI = { Luca: '#c6e01e', Marta: '#c6e01e', Dani: '#5b8cff', Sofia: '#5b8cff' };
  const val = (s, f, i) => { const a = Math.min(s.length - 1, Math.floor(f)), b = Math.min(s.length - 1, a + 1); return mix(s[a][i], s[b][i], f - a); };
  function etichetta(g, testo, cx, y, opaco, fondo, colore, punto) {
    const lw = g.measureText(testo).width + (punto ? 31 : 24), lh = 27, x = cx - lw / 2;
    g.globalAlpha = opaco; g.fillStyle = fondo; g.beginPath(); g.roundRect ? g.roundRect(x, y, lw, lh, 13.5) : g.rect(x, y, lw, lh); g.fill();
    if (punto) { g.fillStyle = punto; g.beginPath(); g.arc(x + 14, y + lh / 2, 4.5, 0, 7); g.fill(); }
    g.fillStyle = colore; g.fillText(testo, x + (punto ? 23 : 12), y + lh / 2 + 1);
  }
  function traccia(g, c, tv, X, Y, z, W, forza, grande, cielo = 6) {
    if (forza <= 0) return;
    const f = lim(tv * (c.f || FPS), 0, c.n - 1.001), n = Math.floor(f), B = c.palla;
    g.font = `700 ${grande ? 15 : 14}px "DM Sans",sans-serif`; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
    const tratto = (da, a, alfa) => { for (let i = Math.max(1, da); i <= a; i++) if (B[i] && B[i - 1]) { g.globalAlpha = alfa(i); g.beginPath(); g.moveTo(X(B[i - 1][0]), Y(B[i - 1][1])); g.lineTo(X(B[i][0]), Y(B[i][1])); g.stroke(); } };
    const palla = forza * tra(tv, .5, .9);
    if (palla > 0) {
      g.lineWidth = 3.5; g.strokeStyle = '#d8ef2c';
      if (c.scia && n >= c.scia) tratto(c.scia + 1, Math.min(n, 124), () => palla); else tratto(n - 15, n, i => palla * (i - n + 16) / 17);
      if (B[n]) { const q = B[Math.min(n + 1, B.length - 1)] || B[n]; g.globalAlpha = palla; g.lineWidth = 3; g.beginPath(); g.arc(X(mix(B[n][0], q[0], f - n)), Y(mix(B[n][1], q[1], f - n)), Math.max(9, (c.r || (c.scia ? 27 : 46)) * z), 0, 7); g.stroke(); }
    }
    const posti = [], nomi = tra(z, .22, .34);
    c.nomi.forEach((nome, i) => {
      const a = calmo.matches ? 1 : morbido(tra(tv, .3 + i * .1, .65 + i * .1)); if (a <= 0) return;
      const s = c.g[i], q = f / 2, gr = mix(1.4, 1, a), w = val(s, q, 2) * z * gr, h = val(s, q, 3) * z * gr;
      const mx = X(val(s, q, 0) + val(s, q, 2) / 2), my = Y(val(s, q, 1) + val(s, q, 3) / 2);
      const x0 = mx - w / 2, x1 = mx + w / 2, y0 = my - h / 2, y1 = my + h / 2, k = Math.min(w, h) * .2;
      if (x1 < -40 || x0 > W + 40) return;
      g.globalAlpha = a * forza; g.strokeStyle = '#fffaf0'; g.lineWidth = z > .3 ? 2.5 : 1.8; g.beginPath();
      g.moveTo(x0, y0 + k); g.lineTo(x0, y0); g.lineTo(x0 + k, y0); g.moveTo(x1 - k, y0); g.lineTo(x1, y0); g.lineTo(x1, y0 + k);
      g.moveTo(x1, y1 - k); g.lineTo(x1, y1); g.lineTo(x1 - k, y1); g.moveTo(x0 + k, y1); g.lineTo(x0, y1); g.lineTo(x0, y1 - k); g.stroke();
      if (nomi <= 0) return;
      const lw = g.measureText(nome).width + 31, lx = lim(mx, lw / 2 + 6, W - lw / 2 - 6); const base = Math.max(cielo, y0 - 35);
      // il nome sta sopra il giocatore; se il posto è occupato prova più su, poi più giù
      const ly = [0, -31, -62, 31, 62, 93].map(d => base + d).find(y => y >= cielo && !posti.some(p => Math.abs(p[1] - y) < 30 && lx - lw / 2 < p[0] + p[2] + 4 && lx + lw / 2 + 4 > p[0])) ?? base;
      posti.push([lx - lw / 2, ly, lw]);
      etichetta(g, nome, lx, ly, a * forza * nomi, '#120f0c', '#fffaf0', (c.colori || COLORI)[nome] || '#ff7a2b');
    });
    const s = c.segno, due = s ? nomi * forza * tra(tv, s.t, s.t + .12) : 0;
    if (due > 0) { g.font = `800 ${grande ? 22 : 19}px "DM Sans",sans-serif`; const lw = g.measureText(s.testo).width + 24; etichetta(g, s.testo, lim(X(s.x), lw / 2 + 6, W - lw / 2 - 6), Math.max(cielo, Y(s.y) - 30 - 14 * morbido(tra(tv, s.t, s.t + .3))), due, '#ffc531', '#1d1a16'); }
    g.globalAlpha = 1;
  }

  /* ---------- 1. apertura: quattro riprese, poi si ricomincia ---------- */
  const apertura = $('.apertura'), scena = $('.scena'), tel = $('.orizz'), partita = $('.v-partita');
  const trep = $('.treppiede'), pinza = $('.pinza'), velo = $('.velo'), su = $('.palpebra.su'), giu = $('.palpebra.giu');
  const tela = $('.scena canvas'), pen = tela.getContext('2d'), testata = $('.testata'), barra = $('.barra'), fine = $('.fine');
  const locandina = $('.locandina');
  // ogni schermo riceve il video più nitido che sa leggere senza fatica; chi non ce la fa, o ha poca rete, riceve quello che leggono tutti.
  // -t e -m sono per il telefono in verticale: tutta la qualità sta nella fetta che si vede, che segue l'azione
  function sceltaApertura() {
    const ritratto = !ampio.matches && innerWidth / innerHeight < .68, base = 'apertura', cap = navigator.mediaCapabilities;
    const h265 = 'hvc1.1.6.L150.90', prove = ritratto || innerWidth * (devicePixelRatio || 1) > 2100 ? [['apertura-h', 'avc1.640032', 2560, 1440]] : [];
    let scelto = false; const usa = n => { if (scelto) return; scelto = true; const u = `video/${n}.mp4`; if (partita.getAttribute('src') !== u) partita.src = u; };
    partita.onerror = () => { if (partita.getAttribute('src') !== `video/${base}.mp4`) partita.src = `video/${base}.mp4`; };
    if (!prove.length || (navigator.deviceMemory || 8) <= 2 || navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType || '') || !cap?.decodingInfo) return usa(base);
    const prova = i => {
      if (i === prove.length) return usa(base); const [n, codice, width, height] = prove[i];
      cap.decodingInfo({ type: 'file', video: { contentType: `video/mp4; codecs="${codice}"`, width, height, bitrate: 5e6, framerate: 24 } }).then(q => q.supported && q.smooth && q.powerEfficient ? usa(n) : prova(i + 1), () => prova(i + 1));
    };
    prova(0);
    setTimeout(() => usa(base), 500);
  }
  // prima la foto, poi il video: con poca rete la prima schermata è piena subito invece di aspettare che si dividano la linea
  { const foto = $('.locandina img'); let via = false; const avvia = () => { if (via) return; via = true; sceltaApertura(); ampio.addEventListener('change', sceltaApertura); };
    if (foto.complete) avvia(); else { foto.addEventListener('load', avvia, { once: true }); foto.addEventListener('error', avvia, { once: true }); setTimeout(avvia, 4000); } }
  const M = {};
  function misura() {
    const vw = scena.clientWidth, vh = scena.clientHeight, largo = ampio.matches;
    const L = largo ? Math.min(vw * .52, 900, vh * 1.35) : Math.min(vw * .95, 640);
    radice.style.setProperty('--L', L + 'px');
    const alto = L * .474, hv = alto - L * .025, k = hv / 1080, testo = $('.scoperta'), sotto = testo.offsetTop + testo.offsetHeight;
    Object.assign(M, {
      vw, vh, largo, L, alto, k, pieno: Math.max(vh / hv, vw / (hv * 16 / 9)), corsa: apertura.offsetHeight - vh,
      cx: largo ? vw * .69 : vw / 2, cy: largo ? vh * .43 : Math.max(sotto + alto / 2 + vh * .05, vh - L * .8 - alto / 2),
      su: largo ? .03 : .16, sopra: $(largo && vh > 520 ? '.titolo .azioni' : '.titolo h1').getBoundingClientRect().top - scena.getBoundingClientRect().top, dpr: Math.min(devicePixelRatio || 1, largo ? 2 : leggero ? 2 : 3)
    });
    tela.width = Math.round(vw * M.dpr); tela.height = Math.round(vh * M.dpr);
    sveglia();
  }
  let attivo = false, morbida = null, primo = true, partito = false; // finché il video non si muove davvero gli occhi restano aperti: con poca rete la pagina non resta nera
  function quadro() {
    attivo = false;
    const vero = scrollY - apertura.offsetTop, vede = vero < apertura.offsetHeight;
    suona(partita, vede && !document.hidden && !$('dialog[open]')); if (!vede) return;
    if (morbida === null || calmo.matches) morbida = vero;
    morbida += (vero - morbida) * .34; if (Math.abs(vero - morbida) < .3) morbida = vero;
    let t = tra(morbida, M.corsa * .04, M.corsa * .72); if (calmo.matches) t = t > .5 ? 1 : 0; t = morbido(t);
    const tutto = partita.currentTime || 0, c = [...CLIP].reverse().find(q => tutto >= q.da - .01) || CLIP[0], tv = tutto - c.da, dura = c.n / FPS;
    const f = lim(tv * FPS, 0, c.n - 1.001), i = Math.floor(f);
    const mezza = M.vw / (2 * M.pieno * M.k), cam = lim(mix(c.camera[i], c.camera[Math.min(c.n - 1, i + 1)], f % 1), mezza, 1920 - mezza);
    const s = Math.exp(mix(Math.log(M.pieno), 0, t));
    const cx = mix(M.vw / 2, M.cx, t) - (mix(cam, 960, t) - 960) * M.k * s, cy = mix(M.vh * (.5 - M.su), M.cy, t);
    metti(tel, 'transform', `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0) scale(${s.toFixed(4)})`);
    const vis = tra(t, .02, .1).toFixed(2);
    metti(trep, 'opacity', vis); metti(pinza, 'opacity', vis);
    metti(trep, 'transform', `translate3d(${cx.toFixed(1)}px,${(cy + M.alto * s / 2 - 3 * s).toFixed(1)}px,0) scale(${s.toFixed(4)})`);
    metti(pinza, 'transform', `translate3d(${cx.toFixed(1)}px,${(cy - M.alto * s / 2).toFixed(1)}px,0) scale(${s.toFixed(4)})`);
    metti(velo, 'opacity', (1 - tra(t, .05, .6)).toFixed(3));
    scena.classList.toggle('ametaz', t > .5); scena.classList.toggle('scoperto', t > (M.largo ? .5 : .8)); // sul telefono il secondo titolo aspetta che il disegno gli lasci posto
    // battito di ciglia a ogni cambio di ripresa
    let chiuse = 0; if (tutto > .3) partito = true;
    if (partito && !calmo.matches && partita.readyState > 2 && (!partita.paused || tv > .3)) chiuse = Math.max(morbido(tra(tv, dura - .17, dura - .05)), 1 - morbido(tra(tv, .03, .24)));
    metti(su, 'transform', `translateY(${(-101 * (1 - chiuse)).toFixed(1)}%)`); metti(giu, 'transform', `translateY(${(101 * (1 - chiuse)).toFixed(1)}%)`);
    const z = M.k * s; pen.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); pen.clearRect(0, 0, M.vw, M.vh);
    traccia(pen, c, tv, v => cx + (v - 960) * z, v => cy + (v - 540) * z, z, M.vw, 1 - chiuse, M.largo, testata.offsetHeight + 4);
    const copre = 1 - tra(t, .04, .3); // finché c'è il titolo, i segni sfumano prima di finirci sopra
    if (copre > 0) { const a = M.sopra - 34, g = pen.createLinearGradient(0, a, 0, a + 44); g.addColorStop(0, 'rgb(0 0 0/0)'); g.addColorStop(1, `rgb(0 0 0/${copre.toFixed(2)})`); pen.globalAlpha = 1; pen.globalCompositeOperation = 'destination-out'; pen.fillStyle = g; pen.fillRect(0, a, M.vw, M.vh - a); pen.globalCompositeOperation = 'source-over'; }
    if (primo && (partita.readyState > 1 || t > 0)) { primo = false; if (partita.readyState < 2) partita.poster = innerWidth < 900 ? 'img/partita-m.webp' : 'img/partita-d.webp'; locandina.remove(); scena.classList.add('pronta'); }
    if (morbida !== vero || (!conFoto && !calmo.matches)) sveglia();
  }
  function sveglia() { if (!attivo) { attivo = true; requestAnimationFrame(quadro); } }
  const conFoto = aFotogramma(partita, sveglia);
  $$('dialog').forEach(d => d.addEventListener('close', sveglia));
  // quello che all'inizio non si vede, la palla in fondo e il logo del foglio, aspetta che la prima schermata sia arrivata
  const rimandate = () => { const grande = $('.palla').clientWidth * devicePixelRatio > 1250; $$('image[data-href]').forEach(i => i.setAttribute('href', grande ? i.dataset.grande : i.dataset.href)); $$('.foglio .logo').forEach(i => { i.loading = 'eager'; }); };
  addEventListener('load', rimandate, { once: true }); setTimeout(rimandate, 3000);

  /* ---------- testata: il blocco arancione scorre sulla voce giusta ---------- */
  const nav = $('.testata nav'), pista = $('.pista'), voci = $$('.testata nav a'), parti = voci.map(a => $(a.hash));
  let qui = -1, sopra = -1;
  function segui() {
    const i = sopra >= 0 ? sopra : qui; nav.classList.toggle('accesa', i >= 0); voci.forEach((a, j) => a.classList.toggle('qui', j === i));
    if (i < 0) return;
    const a = voci[i]; pista.style.setProperty('--px', a.offsetLeft + 'px'); pista.style.setProperty('--pw', a.offsetWidth + 'px');
  }
  voci.forEach((a, i) => { a.addEventListener('pointerenter', () => { sopra = i; segui(); }); a.addEventListener('focus', () => { sopra = i; segui(); }); a.addEventListener('blur', () => { sopra = -1; segui(); }); });
  nav.addEventListener('pointerleave', () => { sopra = -1; segui(); });
  const P = { alte: [], fine: 0, fondo: 0, su: 0, giu: 0, vh: 1 };
  function posizioni() {
    const y = scrollY, s = $('.schermo').getBoundingClientRect(); P.vh = innerHeight; P.fondo = apertura.offsetTop + apertura.offsetHeight;
    P.alte = parti.map(p => p.offsetTop); P.fine = fine.offsetTop; P.su = s.top + y; P.giu = s.bottom + y;
  }
  const telefonoInVista = () => P.su - scrollY < P.vh * .72 && P.giu - scrollY > P.vh * .3; // la barra non copre l'app
  let inCoda = false;
  const scorri = () => { if (!inCoda) { inCoda = true; requestAnimationFrame(() => { inCoda = false; cornice(); }); } };
  function cornice() {
    const fondo = P.fondo, y = scrollY + P.vh * .4;
    testata.classList.toggle('piena', scrollY > fondo - 80);
    const mostra = scrollY > fondo - P.vh * .5 && P.fine - scrollY > P.vh * .72 && !telefonoInVista();
    if (barra.inert === mostra) { barra.classList.toggle('pronta', mostra); barra.inert = !mostra; }
    let ora = -1; P.alte.forEach((a, i) => { if (y >= a) ora = i; }); if (P.fine < y) ora = -1;
    if (ora !== qui) { qui = ora; segui(); }
  }

  /* ---------- menu da telefono: si apre dal pulsante toccato, il blocco arancione segna dove sei ---------- */
  const menu = $('.menu'), righe = $$('nav a', menu); let tMenu = 0, tQui = 0;
  const segna = i => righe.forEach((q, j) => { q.classList.toggle('qui', j === i); if (j === i) q.setAttribute('aria-current', 'true'); else q.removeAttribute('aria-current'); });
  function apriMenu(e) {
    const b = e.currentTarget.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, st = menu.style;
    st.setProperty('--x', x + 'px'); st.setProperty('--y', y + 'px'); st.setProperty('--r', Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 'px');
    clearTimeout(tMenu); menu.classList.toggle('basso', y > innerHeight / 2); let ora = -1; righe.forEach((a, i) => { if ($(a.hash).getBoundingClientRect().top <= innerHeight * .4) ora = i; });
    if (!menu.open) menu.showModal(); $('.tre', menu).focus({ preventScroll: true });
    segna(-1); void menu.offsetWidth;
    menu.classList.add('aperto'); clearTimeout(tQui); tQui = setTimeout(() => segna(ora), calmo.matches ? 0 : 330);
  }
  function chiudiMenu() { clearTimeout(tQui); menu.classList.remove('aperto'); clearTimeout(tMenu); tMenu = setTimeout(() => menu.close(), calmo.matches ? 0 : 400); }
  $$('[data-menu]').forEach(b => b.addEventListener('click', apriMenu));
  $('.tre', menu).addEventListener('click', chiudiMenu);
  menu.addEventListener('cancel', e => { if (e.cancelable) { e.preventDefault(); chiudiMenu(); } });
  menu.addEventListener('close', () => { clearTimeout(tMenu); menu.classList.remove('aperto'); });
  righe.forEach((a, i) => a.addEventListener('click', e => {
    e.preventDefault(); if (!menu.classList.contains('aperto')) return; clearTimeout(tQui); segna(i);
    const parte = $(a.hash), vai = () => parte.scrollIntoView({ behavior: 'instant', block: 'start' });
    menu.addEventListener('close', () => { vai(); const t = $('h2', parte); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }, { once: true });
    setTimeout(() => { vai(); try { history.replaceState(null, '', a.hash); } catch (e) { /* anteprima chiusa */ } chiudiMenu(); }, calmo.matches ? 0 : 380);
  }));
  addEventListener('resize', () => { if (menu.open && innerWidth !== larga) menu.close(); });

  /* ---------- 2. schede: seguono il mouse, sul telefono si accende quella al centro ---------- */
  const lista = $('.schede'), schede = $$('.scheda');
  function conta(s) {
    if (calmo.matches) return;
    $$('[data-conta]', s).forEach(e => { const v = +e.dataset.conta, t0 = performance.now(), giro = t => { const k = lim((t - t0) / 800); e.textContent = Math.round(v * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(giro); }; requestAnimationFrame(giro); });
  }
  // la seconda scheda: un tocco sul pulsante rosso, il tempo parte da zero e la partita comincia a muoversi
  const seconda = $('.s2'), ripresa = $('video', seconda), orologio = $('.rec b', seconda); let tRec = 0, giroRec = 0;
  function registra(si) {
    clearTimeout(tRec); clearInterval(giroRec); if (calmo.matches) return; seconda.classList.remove('tocca', 'registra'); ripresa.pause(); if (!si) return;
    let s = 0; orologio.textContent = '00:00'; if (ripresa.readyState) ripresa.currentTime = 0;
    tRec = setTimeout(() => {
      seconda.classList.add('tocca'); tRec = setTimeout(() => {
        seconda.classList.add('registra'); suona(ripresa, true); giroRec = setInterval(() => { if (document.hidden) return; s++; orologio.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 1000);
      }, 380);
    }, 420);
  }
  function accendi(s) { schede.forEach(q => { const si = q === s, era = q.classList.contains('viva'); if (si && !era) { q.classList.add('viva'); conta(q); } else if (!si) { q.classList.remove('viva', 'segue'); q.style.cssText = ''; } if (q === seconda && si !== era && (si || scorre())) registra(si); }); }
  const scorre = () => getComputedStyle(lista).overflowX !== 'visible';
  schede.forEach(s => {
    s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !scorre()) { onda = false; accendi(s); clearTimeout(s._t); s._t = setTimeout(() => s.classList.add('segue'), 320); } });
    s.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || calmo.matches || scorre()) return;
      const r = s.getBoundingClientRect(), x = lim((e.clientX - r.left) / r.width), y = lim((e.clientY - r.top) / r.height);
      s.style.setProperty('--ry', ((x - .5) * 20).toFixed(2) + 'deg'); s.style.setProperty('--rx', ((.5 - y) * 15).toFixed(2) + 'deg'); s.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); s.style.setProperty('--gy', (y * 140).toFixed(0) + '%');
    });
    s.addEventListener('pointerleave', e => { clearTimeout(s._t); if (e.pointerType === 'mouse' && !scorre()) accendi(null); });
  });
  function centro() {
    if (!scorre()) return;
    const m = lista.getBoundingClientRect().left + lista.clientWidth / 2; let migliore = null, meno = 1e9;
    schede.forEach(s => { const r = s.getBoundingClientRect(), d = r.left + r.width / 2 - m; if (Math.abs(d) < meno) { meno = Math.abs(d); migliore = s; } s._d = d / r.width; });
    if (visteSchede) accendi(migliore);
    if (!calmo.matches && !leggero) schede.forEach(s => s.style.setProperty('--ry', (lim(s._d, -1, 1) * -22).toFixed(1) + 'deg'));
  }
  let visteSchede = false, onda = true;
  lista.addEventListener('scroll', () => requestAnimationFrame(centro), { passive: true });
  quandoVede(lista, si => {
    visteSchede = si; suona($('.mini video'), si);
    if (!si) { registra(false); if (scorre()) accendi(null); return; }
    if (scorre()) centro();
    else if (onda && !calmo.matches) { onda = false; schede.forEach((s, i) => { setTimeout(() => { if (!s.matches(':hover')) accendi(s); }, 350 + i * 750); }); setTimeout(() => { if (!schede.some(s => s.matches(':hover'))) accendi(null); }, 350 + 3 * 750); onda = null; }
  }, .35);

  /* ---------- 3. l'app: sei schermate vere che si raccontano da sole ---------- */
  // ogni punto: x, y, larghezza, altezza e raggio della card nella schermata (390 x 812), frase, e se serve un'altra immagine
  const GUIDA = [[[20, 80, 350, 177, 22, "g0a"], [20, 92, 350, 98, 22, "g0b", "0b"], [20, 218, 350, 317, 22, "g0c", "0b"]], [[26, 124, 338, 289, 18, "g1a"], [34, 477, 322, 62, 18, "g1b"]], [[20, 209, 350, 307, 24, "g2a"], [20, 107, 350, 362, 26, "g2b", "2b"]], [[0, 0, 390, 372, 26, "g3a"], [20, 206, 160, 63, 18, "g3b"], [20, 92, 350, 181, 22, "g3c", "3b"]], [[20, 152, 350, 350, 24, "g4a"], [20, 322, 350, 394, 24, "g4b", "4b"]], [[20, 140, 350, 230, 26, "g5a"], [0, 419, 390, 245, 22, "g5b"]]];
  const app = $('.app'), cellulare = $('.cellulare'), schermo = $('.schermo'), rialzo = $('.rialzo'), diceQui = $('.dice'), passi = $('.passi>span'), pausa = $('.pausa');
  const schede2 = $$('.linguette [role=tab]', app), pannelli = $$('.pannelli>div'), stacca = $$('.stacca', rialzo);
  const immagine = n => `img/app/${n}.webp`, pronte = {}, prepara = n => pronte[n] ||= sbloccato.then(() => new Promise(f => { const i = new Image(); i.onload = i.onerror = () => f(); i.src = immagine(n); }));
  let dove = 0, tappa = -1, vede = false, fermata = calmo.matches, turno = 0, giro3 = 0, partita3 = false;
  const base3 = $('img', schermo);
  // cambio di schermata senza stacco: la vecchia resta sopra e svanisce
  function cambia(n) {
    if (base3.src.endsWith('/' + immagine(n))) return; const v = base3.cloneNode(); v.className = 'via'; base3.after(v); base3.src = immagine(n);
    v.animate({ opacity: [1, 0] }, { duration: calmo.matches ? 1 : 340, easing: 'ease' }).onfinish = () => v.remove();
  }
  function posa() { cellulare.classList.remove('alza'); stacca.forEach(e => e.classList.remove('su')); diceQui.classList.remove('su'); }
  function racconta() {
    const p = GUIDA[dove][tappa]; if (!p) return; const [x, y, w, h, r, k, altra] = p, e = stacca[turno ^= 1];
    const S = lim(Math.min(415 / w, 330 / h * 1.15), 1.08, 1.9), cx = x + w / 2, cy = y + h / 2, tx = (195 - cx) * .9, ty = (390 - cy) * .3, scala = schermo.clientWidth / 390;
    stacca.forEach(q => { if (q !== e) q.classList.remove('su'); }); diceQui.classList.remove('su');
    {
      e.style.transition = 'none'; e.classList.remove('su'); e.style.cssText += `;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px;opacity:`;
      const i = $('img', e); i.style.left = -x + 'px'; i.style.top = -y + 'px'; i.src = immagine(altra || dove); void e.offsetWidth; e.style.transition = '';
    }
    e.style.setProperty('--s', S.toFixed(3)); e.style.setProperty('--tx', tx.toFixed(1) + 'px'); e.style.setProperty('--ty', ty.toFixed(1) + 'px'); e.style.setProperty('--g', (tappa % 2 ? 1.2 : -1.2) + 'deg');
    const sotto = cy + ty + h * S / 2 + 20, sopra = cy + ty - h * S / 2 - 20; diceQui.textContent = dice(k);
    diceQui.style.setProperty('--dy', (sotto < 700 ? sotto * scala : sopra * scala - diceQui.offsetHeight).toFixed(0) + 'px');
    cambia(altra || dove); cellulare.classList.add('alza'); e.classList.add('su'); diceQui.classList.add('su');
  }
  function segnaPassi() { [...passi.children].forEach((q, j) => { q.className = j < tappa ? 'fatto' : j === tappa ? 'ora' : ''; }); }
  function avanti() {
    if (tappa + 1 < GUIDA[dove].length) { tappa++; segnaPassi(); racconta(); }
    else schermata((dove + 1) % GUIDA.length);
  }
  function schermata(i, fuoco) {
    const g = ++giro3, prima = dove; dove = (i + GUIDA.length) % GUIDA.length; tappa = -1; posa(); app.dataset.colore = dove;
    schede2.forEach((v, j) => { v.setAttribute('aria-selected', j === dove); v.tabIndex = j === dove ? 0 : -1; }); pannelli.forEach((p, j) => p.classList.toggle('vista', j === dove));
    const v = schede2[dove], l = v.parentElement; l.scrollTo({ left: v.offsetLeft - l.offsetLeft - (l.clientWidth - v.offsetWidth) / 2, behavior: calmo.matches ? 'auto' : 'smooth' }); if (fuoco) v.focus({ preventScroll: true });
    passi.innerHTML = '<i><b></b></i>'.repeat(GUIDA[dove].length); prepara((dove + 1) % GUIDA.length); GUIDA[dove].forEach(p => p[6] && prepara(p[6]));
    
    prepara(dove).then(() => {
      if (g !== giro3) return; cambia(dove);
      setTimeout(() => { if (g === giro3 && partita3 && tappa < 0) avanti(); }, calmo.matches ? 0 : 750);
    });
  }
  passi.addEventListener('animationend', e => { if (e.animationName === 'riempi' && !fermata) avanti(); });
  const regola = () => { cellulare.classList.toggle('sosta', fermata || !vede); pausa.setAttribute('aria-pressed', fermata); };
  pausa.addEventListener('click', () => { fermata = !fermata; regola(); if (!fermata && calmo.matches) avanti(); });
  // tocco = avanti, dito di lato = schermata prima o dopo
  let da3 = null, scorso = false; const tocco = $('.tocco');
  tocco.addEventListener('pointerdown', e => { da3 = [e.clientX, e.clientY]; scorso = false; });
  tocco.addEventListener('pointerup', e => { if (!da3) return; const dx = e.clientX - da3[0], dy = e.clientY - da3[1]; da3 = null; if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy) * 1.3) { scorso = true; partita3 = true; schermata(dove + (dx < 0 ? 1 : -1)); } });
  tocco.addEventListener('click', () => { if (scorso) { scorso = false; return; } partita3 = true; avanti(); });
  schede2.forEach((v, i) => v.addEventListener('click', () => { partita3 = true; schermata(i); }));
  schede2[0].parentElement.addEventListener('keydown', e => { const m = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (m) { e.preventDefault(); partita3 = true; schermata(dove + m, true); } });
  $('.prima', app).addEventListener('click', () => { partita3 = true; schermata(dove - 1); }); $('.dopo', app).addEventListener('click', () => { partita3 = true; schermata(dove + 1); });
  new ResizeObserver(() => { rialzo.style.setProperty('--k', schermo.clientWidth / 390); if (tappa >= 0) racconta(); }).observe(schermo);
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); prepara(0); prepara(1); } }, { rootMargin: '900px 0px' }).observe(cellulare);
  new IntersectionObserver(es => {
    vede = es[es.length - 1].isIntersecting; regola();
    if (vede && !partita3) { partita3 = true; if (tappa < 0) setTimeout(() => { if (tappa < 0) avanti(); }, 500); }
  }, { threshold: .45 }).observe(cellulare);
  addEventListener('lingua', () => { const p = GUIDA[dove][tappa]; if (p) diceQui.textContent = dice(p[5]); });
  // dai pulsanti della pagina alla schermata giusta
  function mostra(i) { partita3 = true; schermata(i); cellulare.scrollIntoView({ block: 'center', behavior: calmo.matches ? 'auto' : 'smooth' }); }
  $$('[data-telefono]').forEach(b => b.addEventListener('click', () => mostra(5)));
  let ultimoScorri = 0; addEventListener('scroll', () => { ultimoScorri = performance.now(); }, { passive: true });
  schermata(0); regola();

  /* ---------- 4. il video che si monta da solo ---------- */
  const regia = $('.regia'), visto = $('.visore video'), foglio = $('.visore canvas'), pen2 = foglio.getContext('2d'), stato = $('.stato'), testina = $('.testina'), trovati = $('.trovati'), pellicola = $('.pellicola');
  const SEG = window.MONTAGGIO, seg = k => SEG.find(s => s.k === k), FINE = SEG.find(s => s.k === 'f').da;
  // gli 11 canestri della partita: posto sulla striscia, chi, punti, posizione sulla mappa. I conti finali sono gli stessi del tabellino nell'app
  const NOSTRI = ['Luca', 'Marta'], FINALI = { Luca: [62, 2, 3, 18], Marta: [58, 2, 2, 24], Dani: [44, 2, 3, 33], Sofia: [41, 1, 2, 37] }, GAME = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2], [4, 2], [4, 3], [5, 3], [5, 4], [6, 4], [6, 4]];
  const COLPI = [[6, 88, 40, 212, 44], [14, 112, 96, 196, 112], [22.5, 74, 52, 176, 60], [30, 124, 38, 236, 104], [38, 106, 112, 188, 40], [55, 60, 84, 226, 74], [62, 130, 60, 172, 98], [69.5, 98, 34, 204, 58], [77, 82, 108, 184, 118], [84, 118, 78, 214, 88], [95.5, 134, 46, 168, 70]];
  const fine2 = k => seg(k).da + seg(k).n / (seg(k).f || FPS), CORSA = [[0, 0], [seg('r').da, 42], [fine2('r'), 50], [seg('b').da, 88], [fine2('b'), 98], [FINE, 98], [FINE + .2, 100], [999, 100]];
  const VERI = { 4: 'r', 9: 'b' };
  const quando = COLPI.map((c, i) => { if (VERI[i]) return seg(VERI[i]).da + seg(VERI[i]).colpo; let j = 0; while (c[0] > CORSA[j + 1][1]) j++; return mix(CORSA[j][0], CORSA[j + 1][0], tra(c[0], CORSA[j][1], CORSA[j + 1][1])); });
  const orario = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const foto = i => `background-image:url(img/canestri.webp);background-size:auto ${COLPI.length * 100}%;background-position:50% ${i * 100 / (COLPI.length - 1)}%`;
  trovati.innerHTML = COLPI.map((c, i) => `<i style="left:${c[0] - 1.5}%;width:3%;${foto(i)}"></i>`).join('');
  pellicola.innerHTML = COLPI.map((c, i) => `<i><s style="${foto(i)}"></s></i>`).join('');
    const segni = [...trovati.children], pezzi = [...pellicola.children], mappa = $('.numeri svg g'), gioc = Object.fromEntries($$('.gioc').map(e => [e.dataset.g, e])), punti = $$('.punti span');
  let fatti = -1, ultimoStato = '', vista = false;
  function numeri(n) {
    if (n === fatti) return; const avanti = n > fatti; fatti = n;
    segni.forEach((e, i) => e.classList.toggle('si', i < n)); pezzi.forEach((e, i) => e.classList.toggle('si', i < n));
    const quota = n / COLPI.length, somma = GAME[n];
    for (const chi in gioc) {
      const e = gioc[chi], [rete, vinti, turni, fondo] = FINALI[chi], balla = n && n < COLPI.length ? Math.round(Math.sin(n * 2.1 + rete) * 7) : 0;
      $('strong', e).textContent = n ? `${rete + balla}%` : '0%'; $('.ti', e).textContent = `${Math.floor(vinti * quota)}/${Math.floor(turni * quota)}`; $('.ri', e).textContent = n ? `${fondo - balla}%` : '0%';
      e.classList.toggle('si', avanti && n > 0 && Object.keys(gioc)[(n * 3) % 4] === chi);
    }
    punti.forEach((e, i) => { e.textContent = somma[i]; });
    if (!avanti) mappa.innerHTML = '';
    while (mappa.childElementCount < n * 2) { const c = COLPI[mappa.childElementCount >> 1], b = mappa.childElementCount % 2; mappa.insertAdjacentHTML('beforeend', `<circle cx="${c[b ? 3 : 1]}" cy="${c[b ? 4 : 2]}" r="6.5" fill="${b ? '#5b8cff' : '#c6e01e'}"/>`); }
    $('.t2').textContent = Math.round(n * 58 / COLPI.length);
  }
  function dillo(testo, classe) { const k = testo + classe; if (k === ultimoStato) return; ultimoStato = k; stato.className = 'stato'; void stato.offsetWidth; stato.className = 'stato ' + classe; stato.textContent = testo; }
  function monta() {
    if (!vista) return;
    const T = visto.currentTime || 0; let j = 0; while (j < CORSA.length - 2 && T >= CORSA[j + 1][0]) j++;
    const x = mix(CORSA[j][1], CORSA[j + 1][1], tra(T, CORSA[j][0], CORSA[j + 1][0]));
    testina.style.left = x.toFixed(2) + '%'; $('.t1').textContent = orario(x / 100 * 2280);
    numeri(quando.filter(q => T >= q).length);
    const s = [...SEG].reverse().find(q => T >= q.da) || SEG[0], tv = T - s.da, W = foglio.width / dp, H = foglio.height / dp;
    pen2.setTransform(dp, 0, 0, dp, 0, 0); pen2.clearRect(0, 0, W, H);
    if (s.k === 's') dillo(dice('mon.fuori'), '');
    else if (s.k === 'f') dillo(dice('mon.pronto'), 'ok');
    else { const chi = s.testo, ora = tv >= s.colpo; ora ? dillo(dice('mon.dentro'), 'si') : dillo(dice('mon.azione'), '');  const z = W / 1920; traccia(pen2, s, tv * s.v, v => v * z, v => v * z, Math.max(z, .001), W, 1, W > 700); }
    const ora = s.k === 'f' ? Math.min(COLPI.length - 1, Math.floor(tv / 2.3 * COLPI.length)) : -1; pezzi.forEach((e, i) => e.classList.toggle('ora', i === ora)); // finita la partita gli highlights si accendono uno dopo l'altro
    if (!montaFoto) requestAnimationFrame(monta);
  }
  const montaFoto = aFotogramma(visto, monta);
  let dp = 1;
  new ResizeObserver(() => { dp = Math.min(devicePixelRatio || 1, leggero ? 1.5 : 3); foglio.width = Math.round(foglio.clientWidth * dp); foglio.height = Math.round(foglio.clientHeight * dp); }).observe(foglio);
  numeri(0);
  if (calmo.matches) { numeri(COLPI.length); testina.style.left = '100%'; $('.t1').textContent = orario(2280); dillo(dice('mon.pronto'), 'ok'); }
  quandoVede($('.visore'), si => { const era = vista; vista = si && !calmo.matches; suona(visto, vista); if (vista && !era) requestAnimationFrame(monta); }, .3);

  /* ---------- 5. il video ---------- */
  quandoVede($('.film'), si => suona($('.v-faccia'), si));
  const telefonino = matchMedia('(pointer:coarse) and (max-width:899px)');

  /* ---------- 6. il personaggio: si tocca una parte, escono le alternative, se ne sceglie una e le altre spariscono ---------- */
  const skin = $('.skin'), camerino = $('.camerino'), corpo = $('.corpo'), caselle = $('.caselle'), segnale = $('.segnale'), nome = $('.nome', skin), zone = $$('.zona', corpo);
  // tutte le misure sono sulla tela 798x1328 del modello, di cui qui si vede il riquadro 652x1236 che parte da 73,60
  const CX = 73, CY = 60, CW = 652, CH = 1236, CENTRO = { acc: [399, 150], ball: [399, 411], top: [399, 660], bottom: [399, 862], skin: [619, 894], shoes: [399, 1170] };
  const VETRINA = 'dati/vetrina.json', RANGO = { common: 'r.Comune', rare: 'r.Raro', epic: 'r.Epico', legendary: 'r.Leggendario' }, SCORTA = ['#ffc531', '#ff9a3d', '#8fd0ff', '#ffa9c8', '#8ff0b4'];
  const PARTI = Object.fromEntries($$('.pezzo', corpo).map(el => {
    const m = $('img', el), p = m ? { nome: m.dataset.nome, src: m.getAttribute('src'), box: m.dataset.box.split(' ').map(Number), m } : { nome: '' };
    return [el.dataset.parte, { parte: el.dataset.parte, el, v: [{ rango: m ? 'r.Comune' : 'p.acc', colore: '#d6ea4e', ...p }], ora: 0, vuole: 0 }];
  }));
  const TUTTE = Object.values(PARTI); TUTTE.forEach(r => { r.el.style.transformOrigin = `50% ${(CENTRO[r.parte][1] - CY) / CH * 100}%`; });
  // lo sfondo prende la tinta della testa, sempre chiara così il testo si legge. I grigi usano i colori del sito
  function tinta(hex, i) {
    const [r, g, b] = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16) / 255), M = Math.max(r, g, b), c = M - Math.min(r, g, b);
    if (!(c > .16)) return SCORTA[i % SCORTA.length];
    const h = 60 * (M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4); return `hsl(${Math.round(h)} 92% 71%)`;
  }
  // i pezzi arrivano dal gestionale: chi li cambia lì li cambia anche qui
  const arrivati = fetch(VETRINA).then(q => q.ok ? q.json() : []).catch(() => []).then(completi => {
    completi.forEach((c, i) => c.pieces.forEach(p => PARTI[p.part]?.v.push({ nome: p.name, rango: RANGO[p.rarity], colore: tinta(c.color, i), box: [p.box.x, p.box.y, p.box.w, p.box.h], src: p.file })));
    skin.classList.toggle('sola', !completi.length); if (!completi.length) { nome.hidden = true; zone.forEach(z => { z.hidden = true; }); }
    $$('[data-premio]').forEach(m => { const [i, parte] = m.dataset.premio.split(' '), p = completi[i]?.pieces.find(q => q.part === parte); if (p) m.src = p.file; });
    return completi.length;
  });
  const immaginePezzo = p => { if (p.src && !p.m) { const [x, y, w, h] = p.box, m = p.m = new Image(); m.alt = ''; m.width = Math.round(w); m.height = Math.round(h); m.src = p.src; Object.assign(m.style, { left: (x - CX) / CW * 100 + '%', top: (y - CY) / CH * 100 + '%', width: w / CW * 100 + '%' }); } return p.m; };
  // il pezzo nuovo prende il posto di quello vecchio solo quando è pronto, così il personaggio non resta mai a metà
  function vesti(r, i, salta = true) {
    r.vuole = i; const m = immaginePezzo(r.v[i]);
    const via = () => {
      if (r.vuole !== i) return; r.ora = i; r.el.replaceChildren(...(m ? [m] : [])); if (r.parte === 'ball') skin.style.setProperty('--tinta', r.v[i].colore);
      if (!salta || calmo.matches) return;
      r.el.animate({ transform: ['scale(1.14)', 'scale(.97)', 'none'], easing: 'ease-out' }, { duration: 300 });
    };
    if (!m || m.complete) via(); else m.decode().catch(() => {}).then(via);
  }
  function scrivi(b, s, testo) { const [a, c] = nome.children; [[a, b], [c, s]].forEach(([e, k]) => { e.dataset.t = k; e.textContent = dice(k); }); if (testo) { delete a.dataset.t; a.textContent = testo; } nome.classList.remove('cambia'); void nome.offsetWidth; nome.classList.add('cambia'); }
  // che cosa c'è sotto il dito. Un accessorio addosso si tocca dov'è, senza si tocca sopra la testa
  function sotto(x, y) {
    const dentro = ([a, b, w, h], q = 0) => x > a - q && x < a + w + q && y > b - q && y < b + h + q, acc = PARTI.acc.v[PARTI.acc.ora].box, top = PARTI.top.v[PARTI.top.ora].box, lunga = top[3] > 320, gambe = PARTI.bottom.v[PARTI.bottom.ora].box, orlo = lim(gambe[1] + gambe[3], 968, 1050);
    if (acc && dentro(acc, 10)) return 'acc';
    if (((x - 399) / 232) ** 2 + ((y - 411) / 210) ** 2 < 1) return 'ball';
    if (y < 260) return Math.abs(x - 399) < 230 ? 'acc' : null;
    if (y > 1050) return Math.abs(x - 399) < 165 ? 'shoes' : null;
    if (y > 560 && y < (lunga ? 800 : 690) && dentro(top, 22)) return 'top';
    if (Math.abs(x - 399) < 122) return y < 785 ? 'top' : y < orlo ? 'bottom' : 'skin';
    return Math.abs(x - 399) < 345 && y > 600 && y < 1010 ? 'skin' : null;
  }
  let aperta = null, giroV = 0, toccato = false, tSegnale = 0;
  function chiudi(ridai) {
    if (!aperta) return; const z = zone.find(q => q.dataset.parte === aperta.parte); aperta.el.classList.remove('scelto'); z.setAttribute('aria-expanded', false);
    if (ridai && caselle.contains(document.activeElement)) z.focus({ preventScroll: true });
    aperta = null; caselle.classList.remove('aperte'); caselle.replaceChildren();
  }
  const saluta = () => scrivi('skin.tocca', 'skin.tocca.p');
  function apri(r, tasti) {
    const uguale = aperta === r; chiudi(); if (uguale) return saluta(); if (r.v.length < 2) return;
    toccato = true; segnale.classList.remove('su'); giroV++; aperta = r; r.el.classList.add('scelto'); zone.find(q => q.dataset.parte === r.parte).setAttribute('aria-expanded', true);
    const meta = Math.ceil(r.v.length / 2), colonne = [0, 1].map(k => { const c = document.createElement('div'); c.className = 'colonna'; c.style.setProperty('--da', k ? '-46px' : '46px'); return c; });
    r.v.forEach((p, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'casella'; b.style.setProperty('--i', i % meta); b.setAttribute('aria-pressed', i === r.ora);
      b.setAttribute('aria-label', p.nome ? `${p.nome}, ${dice(p.rango)}` : dice('skin.niente'));
      if (p.src) { const m = new Image(); m.alt = ''; m.src = p.src; b.append(m); immaginePezzo(p); } else b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/></svg>';
      b.addEventListener('click', e => { e.stopPropagation(); chiudi(true); vesti(r, i); if (p.nome) scrivi('', p.rango, p.nome); else scrivi('skin.niente', p.rango); });
      colonne[i < meta ? 0 : 1].append(b);
    });
    caselle.setAttribute('aria-label', dice('p.' + r.parte)); caselle.replaceChildren(...colonne); caselle.classList.add('aperte');
    const H = camerino.clientHeight, cy = (CENTRO[r.parte][1] - CY) / CH * H; colonne.forEach(c => { c.style.top = lim(cy - c.offsetHeight / 2, 0, Math.max(0, H - c.offsetHeight)) + 'px'; });
    scrivi('p.' + r.parte, 'skin.scegli'); if (tasti) $('[aria-pressed=true]', caselle).focus({ preventScroll: true });
  }
  const parteQui = e => { const q = corpo.getBoundingClientRect(); return sotto(CX + (e.clientX - q.left) / q.width * CW, CY + (e.clientY - q.top) / q.height * CH); };
  camerino.addEventListener('click', e => { if (e.target.closest('.zona')) return; const p = parteQui(e); if (p) apri(PARTI[p]); else if (aperta) { chiudi(); saluta(); } });
  zone.forEach(z => z.addEventListener('click', () => apri(PARTI[z.dataset.parte], true)));
  camerino.addEventListener('keydown', e => { if (e.key === 'Escape' && aperta) { chiudi(true); saluta(); } });
  document.addEventListener('click', e => { if (aperta && !camerino.contains(e.target)) { chiudi(); saluta(); } });
  if (topo.matches) {
    const illumina = p => TUTTE.forEach(r => r.el.classList.toggle('sopra', r.parte === p && r.v.length > 1));
    camerino.addEventListener('pointermove', e => { const p = e.target.closest('.casella') ? null : parteQui(e); illumina(p); corpo.style.cursor = p ? 'pointer' : 'default'; }); camerino.addEventListener('pointerleave', () => illumina(null));
  }
  // un dito finto fa vedere dove si tocca, finché non si tocca davvero
  function indica(k = 0) {
    clearTimeout(tSegnale); if (toccato || calmo.matches || !camerino.classList.contains('visibile')) return;
    const [x, y] = [[290, 335], [399, 670], [340, 1180]][k % 3]; segnale.style.setProperty('--sx', (x - CX) / CW * 100 + '%'); segnale.style.setProperty('--sy', (y - CY) / CH * 100 + '%');
    segnale.classList.remove('su'); void segnale.offsetWidth; segnale.classList.add('su'); tSegnale = setTimeout(() => indica(k + 1), k % 3 === 2 ? 3600 : 1700);
  }
  // Mescola: i pezzi cambiano addosso al personaggio, una parte dopo l'altra
  function cambiaTutto(quale, attesa) {
    chiudi(); saluta(); const g = ++giroV, dado = r => Math.floor(Math.random() * r.v.length);
    ['ball', 'acc', 'top', 'skin', 'bottom', 'shoes'].map(p => PARTI[p]).filter(r => r.v.length > 1).forEach((r, j) => {
      const fine = quale(r); if (calmo.matches) return vesti(r, fine);
      for (let k = 0; k < 4; k++) setTimeout(() => { if (g === giroV) vesti(r, k === 3 ? fine : dado(r), k === 3); }, j * attesa + k * 75);
    });
    return 6 * attesa + 700;
  }
  $('.mescola').addEventListener('click', () => { const d = $('.mescola svg'); d.style.setProperty('--g', (d._g = (d._g || 0) + 360) + 'deg'); toccato = true; segnale.classList.remove('su'); cambiaTutto(r => { let i; do i = Math.floor(Math.random() * r.v.length); while (i === r.ora || (r.parte === 'ball' && !i)); return i; }, 90); });
  quandoVede(camerino, si => { camerino.classList.toggle('visibile', si); if (!si && aperta) { chiudi(); saluta(); } if (si) tSegnale = setTimeout(indica, 2600); else clearTimeout(tSegnale); }, 0);
  // i pezzi arrivano prima di vederli; la prima volta il personaggio si veste da solo, un pezzo dopo l'altro
  const carica6 = i => Promise.all(TUTTE.map(r => { const m = r.v[i] && immaginePezzo(r.v[i]); return m ? m.decode().catch(() => {}) : 0; }));
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); arrivati.then(() => { carica6(1); riposo(() => TUTTE.forEach(r => r.v.forEach(immaginePezzo)), 2500); }); } }, { rootMargin: '1200px 0px' }).observe(camerino);
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); arrivati.then(n => { if (n) carica6(1).then(() => { if (!toccato) { cambiaTutto(() => 1, 170); tSegnale = setTimeout(indica, 2400); } }); }); } }, { threshold: .55 }).observe(camerino);

  /* ---------- 6b. prezzi: i video si accendono uno dopo l'altro ---------- */
  $$('.prezzi article').forEach(a => { $$('.bobine i,.binario>div', a).forEach((e, i) => e.style.setProperty('--i', i)); new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { a.classList.add('visto'); o.disconnect(); } }, { threshold: .35 }).observe(a); quandoVede(a, si => a.classList.toggle('gira', si), 0); });

  /* ---------- 7. la mascotte guarda dove ti muovi ---------- */
  const palla = $('.palla'), pupille = $$('.pupilla'), O = { x: 0, y: 0, vx: 0, vy: 0, vede: false, quando: 0 };
  const guardaLa = (x, y) => { const r = palla.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .43), d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / (r.width * .42)); O.vx = dx / d * f; O.vy = dy / d * f; O.quando = performance.now(); };
  addEventListener('pointermove', e => { if (O.vede) guardaLa(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', e => { if (O.vede) guardaLa(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  addEventListener('pointerdown', e => { if (O.vede) guardaLa(e.clientX, e.clientY); }, { passive: true });
  function occhi(t) {
    if (!O.vede) return;
    if (leggero && (O.pari = !O.pari)) return requestAnimationFrame(occhi);
    if (t - O.quando > 2600 && !calmo.matches) { O.vx = Math.sin(t / 900) * .8; O.vy = -.35 + Math.sin(t / 1430) * .4; } // da sola si guarda intorno
    O.x += (O.vx - O.x) * .13; O.y += (O.vy - O.y) * .13;
    pupille.forEach((p, i) => p.setAttribute('transform', `translate(${(O.x * 34 + (i ? 6 : -4) * -O.x).toFixed(1)} ${(O.y * 27).toFixed(1)})`));
    if (!calmo.matches) { palla.style.setProperty('--py', (O.x * 13).toFixed(2) + 'deg'); palla.style.setProperty('--px', (-O.y * 10).toFixed(2) + 'deg'); palla.style.setProperty('--pz', (O.x * 3.5).toFixed(2) + 'deg'); }
    requestAnimationFrame(occhi);
  }
  quandoVede(palla, si => { const era = O.vede; O.vede = si; if (si && !era) requestAnimationFrame(occhi); }, 0);
  palla.addEventListener('click', () => { palla.classList.remove('salta'); void palla.offsetWidth; palla.classList.add('salta'); });

  /* ---------- avvio ---------- */
  let larga = 0;
  addEventListener('resize', () => { if (innerWidth === larga && telefonino.matches) return; larga = innerWidth; misura(); posizioni(); cornice(); segui(); });
  addEventListener('scroll', () => { scorri(); sveglia(); }, { passive: true });
  new ResizeObserver(() => { posizioni(); scorri(); }).observe($('main'));
  document.addEventListener('visibilitychange', sveglia); calmo.addEventListener('change', sveglia);
  ['loadeddata', 'play'].forEach(e => partita.addEventListener(e, sveglia));
  addEventListener('pointerdown', sveglia, { once: true, passive: true }); // se l'avvio automatico è bloccato, riparte al primo tocco
  larga = innerWidth; misura(); posizioni(); cornice(); document.fonts?.ready.then(() => { misura(); segui(); });
  // se nei primi scorrimenti il telefono fa fatica, il sito si alleggerisce da solo
  if (!leggero) { const T = []; let prima = 0; const prova = () => { if (T.length >= 50 || leggero) return; requestAnimationFrame(t => { if (prima && t - prima < 400) T.push(t - prima); prima = performance.now() - ultimoScorri < 100 ? t : 0; if (T.length === 50) { if (T.filter(d => d > 30).length > 17) alleggerisci(); removeEventListener('scroll', prova); } }); }; addEventListener('scroll', prova, { passive: true }); }
})();
