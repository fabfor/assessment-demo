{
  const D = window.DOMANDE, K = "assessment-demo-v3", $m = document.getElementById("m"), $ = i => document.getElementById(i);
  const nuovo = () => ({ v: 3, q: -1, r: {} }), ix = id => D.findIndex(d => d.id === id);
  let S = nuovo(), orologio = 0;
  const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { } window.claude?.hot?.snapshot?.(() => S); };
  const vai = q => { clearTimeout(orologio); S.q = q; disegna(); scrollTo(0, 0); $m.querySelector("h1")?.focus({ preventScroll: true }); };
  /* ridisegna senza perdere la posizione della pagina né quella della tastiera */
  const ri = () => {
    const y = scrollY, e = document.activeElement, d = e && $m.contains(e) ? Object.entries(e.dataset)[0] : null;
    const sel = e?.id && $m.contains(e) ? "#" + e.id : d ? `[data-${d[0]}="${d[1]}"]` : null;
    disegna(); if (sel) $m.querySelector(sel)?.focus({ preventScroll: true }); scrollTo(0, y);
  };
  const tutti = (sel, f) => $m.querySelectorAll(sel).forEach(b => b.onclick = () => f(b));
  const ic = { piu: '<path d="M12 5v14M5 12h14"/>', su: '<path d="M12 19V5M6 11l6-6 6 6"/>', file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>' }, svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic[n]}</svg>`;
  const k = x => Math.round(x).toLocaleString("it-IT", { useGrouping: "always" }), pulito = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const finestra = c => `<figure class="fi"><div class="fb"><i></i><i></i><i></i><span>Claude</span></div>${c}<figcaption>Claude qui è simulato</figcaption></figure>`;
  const io = (t, f = []) => `<div class="io">${f.map(x => `<span class="al">${svg("file")}${x}</span>`).join("")}<p>${t}</p></div>`, ai = c => `<div class="ai">${c}</div>`;
  const pensa = `<div class="ai"><p class="pen" role="status">Claude sta lavorando…</p></div>`;
  const scelte = (l, sel, cl = "") => `<div class="scelte ${cl}">${l.map((t, i) => `<button data-s="${i}" aria-pressed="${Array.isArray(sel) ? sel.includes(i) : sel === i}">${t}</button>`).join("")}</div>`;
  const aspetta = (a, f) => { a.attesa = true; ri(); orologio = setTimeout(() => { a.attesa = false; f(); ri(); $("esito")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 1000); };

  /* testata: avanzamento, situazione, domanda. piede: avanti, non lo so, ricomincia */
  const testa = (d, dom = d.d, sit = d.s) => `<div class="br" role="progressbar" aria-label="Avanzamento" aria-valuemin="0" aria-valuemax="${D.length}" aria-valuenow="${S.q + 1}"><i style="width:${100 * (S.q + 1) / D.length}%"></i></div><p class="tp"><button class="ind" id="ind">← Indietro</button><span>${d.id === "aperta" ? "Ultima domanda" : `Domanda ${S.q + 1}`}</span></p>${sit ? `<p class="sit">${sit}</p>` : ""}<h1 tabindex="-1">${dom}</h1>`;
  const pie = (ok, ns = true) => `<div class="pie"><button class="bt" id="ok" ${ok ? "" : "disabled"}>Avanti</button>${ns ? `<button class="bt ch" id="ns">Non lo so</button>` : ""}<button class="rz" id="rz">Ricomincia questa domanda</button></div>`;
  const giusta = d => esito(d) === "si", oltre = () => giusta(D[ix("lunedi")]);
  const dopo = q => D[q].id === "lunedi" && !oltre() ? ix("aperta") : q + 1;
  const prima = q => D[q].id === "aperta" && !oltre() ? ix("lunedi") : q - 1;

  const V = {
    scelta(d, a) {
      $m.innerHTML = `<div class="w pg">${testa(d)}${scelte(d.o, a.scelta)}${pie(a.scelta !== undefined)}</div>`;
      tutti("[data-s]", b => { a.scelta = +b.dataset.s; a.ns = false; ri(); });
    },
    piu(d, a) {
      a.scelte ||= []; const n = d.o.length - 1;
      $m.innerHTML = `<div class="w pg">${testa(d)}<p class="sit">${d.aiuto}</p>${scelte(d.o, a.scelte, "piu")}${pie(a.scelte.length, false)}</div>`;
      tutti("[data-s]", b => { const i = +b.dataset.s; a.scelte = a.scelte.includes(i) ? a.scelte.filter(x => x !== i) : i === n ? [n] : [...a.scelte.filter(x => x !== n), i]; ri(); });
    },
    aperta(d, a) {
      $m.innerHTML = `<div class="w pg">${testa(d)}<p class="sit">${d.aiuto}</p><textarea class="ap" id="tx" maxlength="600" aria-label="${d.d}"></textarea>${pie(true, false)}</div>`;
      $("tx").value = a.testo || "";
      $("tx").oninput = e => { a.testo = e.target.value; salva(); };
    },
    foto(d, a) {
      const foto = `<div class="foto" role="img" aria-label="Foto di appunti scritti a mano. Riunione 12 gennaio, Anna, Marco, Lucia. L'ufficio di Torino apre il 15 marzo. Marco: tre preventivi per gli arredi, giovedì cancellato, entro venerdì. Lucia scrive ai clienti. Prossima riunione 26 gennaio."><b>Riunione 12 gen</b>Anna, Marco, Lucia<br>Uff. Torino → apre 15 marzo<br>Marco: 3 preventivi arredi<br>&nbsp;&nbsp;&nbsp;<s>giovedì</s> entro venerdì<br>Lucia scrive ai clienti<br>Pross. riunione 26 gen</div>`;
      if (a.passo !== 2) {
        $m.innerHTML = `<div class="w pg">${testa(d)}<div class="affianco">${foto}${scelte(d.o, a.scelta)}</div>${pie(a.scelta !== undefined)}</div>`;
        tutti("[data-s]", b => { a.scelta = +b.dataset.s; a.ns = false; ri(); });
        return () => a.scelta === 0 ? (a.passo = 2, vai(S.q)) : null;
      }
      a.log ||= [];
      const fatto = a.log.includes("verbale"), chiede = a.log.at(-1) === "chiede", M = "Fammi il verbale di questa riunione.";
      const riga = x => ({
        senza: [io(M), ai("<p>Volentieri. Però non vedo gli appunti: puoi allegarli o incollarli qui?</p>")],
        logo: [io(M, ["company-mission.docx"]), ai("<p>Questo documento descrive la missione dell'azienda, non la riunione. Mi alleghi gli appunti?</p>")],
        chiede: [io(M, ["foto-appunti.jpg"]), ai("<p>Ho letto gli appunti. C'è un punto con una cancellatura: i preventivi servono entro giovedì o entro venerdì?</p>")],
        verbale: [io(a.giorno + "."), ai(`<div class="doc"><h3>Verbale, 12 gennaio</h3><p>Presenti: Anna, Marco, Lucia.</p><p><b>Deciso:</b> l'ufficio di Torino apre il 15 marzo.</p><p><b>Da fare:</b></p><ul><li>Marco chiede tre preventivi per gli arredi, entro ${a.giorno === "Giovedì" ? "giovedì" : "venerdì"}.</li><li>Lucia scrive ai clienti.</li></ul><p>Prossima riunione: 26 gennaio.</p></div>`)]
      })[x];
      const sotto = a.attesa || fatto ? "" : chiede ? `<div class="scr"><div class="sce"><button data-g="Giovedì">Giovedì</button><button data-g="Venerdì">Venerdì</button></div></div>`
        : `<div class="scr"><div class="cp">${a.file ? `<button class="al" id="via" aria-label="Togli ${a.file}">${svg("file")}${a.file} ×</button>` : ""}<p class="pi">${M}</p><div><button class="tn" id="piu" aria-label="Allega un file" aria-expanded="${!!a.menu}">${svg("piu")}</button><button class="tn sc" id="invia" aria-label="Invia">${svg("su")}</button></div></div>${a.menu ? `<div class="mn"><small>I tuoi file</small>${["foto-appunti.jpg", "company-mission.docx"].map(f => `<button data-f="${f}">${svg("file")}${f}</button>`).join("")}</div>` : ""}</div>`;
      $m.innerHTML = `<div class="w pg">${testa(d, "Allora fallo fare a Claude", "")}<p class="sit">Il messaggio è già scritto. Se manca qualcosa aggiungila, poi premi la freccia.</p><div class="affianco">${foto}<div>${finestra(`<div class="con">${a.log.map(x => riga(x).join("")).join("")}${a.attesa ? (a.invio ? riga(a.invio)[0] : "") + pensa : ""}<div id="esito"></div></div>${sotto}`)}</div></div>${pie(fatto && !a.attesa, !fatto)}</div>`;
      if ($("piu")) $("piu").onclick = () => { a.menu = !a.menu; ri(); };
      if ($("via")) $("via").onclick = () => { a.file = null; ri(); };
      tutti("[data-f]", b => { a.file = b.dataset.f; a.menu = false; ri(); });
      const manda = x => { a.menu = false; a.file = null; a.invio = x; aspetta(a, () => a.log.push(x)); };
      if ($("invia")) $("invia").onclick = () => manda(!a.file ? "senza" : a.file.startsWith("foto") ? "chiede" : "logo");
      tutti("[data-g]", b => { a.giorno = b.dataset.g; manda("verbale"); });
    },
    excel(d, a) {
      const s = a.scelta;
      const tab = (r, f) => `<div class="sx"><table><thead><tr><th>Fornitore</th><th>Totale, euro</th></tr></thead><tbody>${r.map(([n, x], j) => `<tr><td>${n}</td><td>${f === undefined ? k(x) : `<button class="${j ? "" : "on"}" data-fx="${f ? `=SOMMA.SE(Spese!E:E;A${j + 2};Spese!D:D)` : x}">${k(x)}</button>`}</td></tr>`).join("")}</tbody></table></div>`;
      const foglio = (r, f) => `<div class="xl"><div class="fx"><b>spese-2026.xlsx</b><span>foglio «Fornitori»</span></div><div class="fx"><b>fx</b><span id="fx">${f ? "=SOMMA.SE(Spese!E:E;A2;Spese!D:D)" : r[0][1]}</span></div>${tab(r, f)}</div>`;
      const grezzi = [["Rossi Trasporti", 41200], ["Edil Nord", 38900], ["ROSSI TRASPORTI SRL", 36500], ["Pulizie Lampo", 29400], ["Carta &amp; Co", 22100]], uniti = [["Rossi Trasporti", 80800], ["Edil Nord", 38900], ["Pulizie Lampo", 29400], ["Carta &amp; Co", 22100], ["Verdi Catering", 18700]];
      const R = [
        () => `<p>Ecco i cinque fornitori più pagati:</p>${tab(grezzi)}`,
        () => `<div class="doc"><h3>Report sui fornitori 2026</h3><p>La spesa è concentrata su pochi fornitori. I trasporti sono la voce più alta.</p><div class="gr r">${grezzi.map(([n, x]) => `<div><span>${n}</span><i><u style="width:${100 * x / 41200}%"></u></i></div>`).join("")}</div><p><b>Consigli:</b> rinegoziare i contratti principali e controllare la spesa ogni trimestre.</p><p>Pagina 1 di 6</p></div>`,
        () => `<p>Ho aggiunto il foglio «Fornitori», con le formule.</p><p>«Rossi Trasporti», «ROSSI TRASPORTI SRL» e «Rossi Trasp.» sembrano la stessa azienda: li ho uniti in una colonna nuova, «Fornitore corretto». Controlla che sia giusto.</p>${foglio(uniti, 1)}<p>Tocca un totale per vedere la sua formula.</p>`,
        () => `<p>Ho aggiunto il foglio «Fornitori», con il totale di ognuno.</p>${foglio(grezzi, 0)}`
      ];
      const chat = a.inviata ? `<div class="con">${io(d.o[s], ["spese-2026.xlsx"])}${a.attesa ? pensa : ai(R[s]())}<div id="esito"></div></div>`
        : `<div class="con">${scelte(d.o.map(t => `«${t}»`), s)}</div><div class="scr"><div class="cp"><span class="al">${svg("file")}spese-2026.xlsx</span><p class="${s === undefined ? "" : "pi"}">${s === undefined ? "Scegli una richiesta qui sopra" : d.o[s]}</p><div><span></span><button class="tn sc" id="invia" aria-label="Invia" ${s === undefined ? "disabled" : ""}>${svg("su")}</button></div></div></div>`;
      $m.innerHTML = `<div class="w pg">${testa(d)}<div class="xl"><div class="fx"><b>spese-2026.xlsx</b><span>prime righe di 3.000</span></div><div class="sx vista" tabindex="0" role="region" aria-label="Prime righe del file delle spese"><table><thead><tr><th>Data</th><th>Fornitore</th><th>Voce</th><th>Euro</th></tr></thead><tbody>${d.righe.map(x => `<tr><td>${x[0]}</td><td>${pulito(x[1])}</td><td>${x[2]}</td><td>${k(x[3])}</td></tr>`).join("")}</tbody></table></div></div>${finestra(chat)}${pie(a.inviata && !a.attesa, !a.inviata)}</div>`;
      tutti("[data-s]", b => { a.scelta = +b.dataset.s; a.ns = false; ri(); });
      if ($("invia")) $("invia").onclick = () => { a.inviata = true; a.volte = (a.volte || 0) + 1; aspetta(a, () => { }); };
      tutti("[data-fx]", b => { $("fx").textContent = b.dataset.fx; $m.querySelectorAll("[data-fx]").forEach(x => x.classList.toggle("on", x === b)); });
    },
    mail(d, a) {
      const due = a.passo === 2;
      $m.innerHTML = `<div class="w pg">${testa(d, due ? "Quale frase togli?" : d.d, due ? "Tocca la frase che non manderesti." : d.s)}<div class="affianco"><div class="em"><header>Mail di Giulia Ferri, cliente</header><div class="solo"><p>Buongiorno, il mio ordine 4471 è in ritardo. Quando arriva? Ne ho bisogno per un evento.</p><p>Giulia Ferri</p></div></div>
        <div class="em"><header>Risposta scritta da Claude</header><div class="${due ? "" : "solo"}">${d.frasi.map((f, i) => due ? `<button class="fr" data-r="${i}" aria-pressed="${a.frase === i}">${f}</button>` : `<p>${f}</p>`).join("")}</div></div></div>${due ? "" : scelte(d.o, a.scelta)}${pie(due ? a.frase !== undefined : a.scelta !== undefined)}</div>`;
      tutti("[data-s]", b => { a.scelta = +b.dataset.s; a.ns = false; ri(); });
      tutti("[data-r]", b => { a.frase = +b.dataset.r; a.ns = false; ri(); });
      if (!due) return () => a.scelta === 1 ? (a.passo = 2, vai(S.q)) : null;
    }
  };

  function esito(d) {
    const a = S.r[d.id];
    if (!a?.fine) return "vuoto";
    if (d.tipo === "foto") return a.scelta === 0 && a.passo === 2 ? (a.log?.includes("verbale") ? "si" : "meta") : a.ns ? "ns" : "no";
    if (d.tipo === "mail") return a.passo === 2 ? (a.frase === d.ok && !a.ns ? "si" : "meta") : a.ns ? "ns" : "no";
    if (a.ns) return "ns";
    return a.scelta !== d.ok ? "no" : a.volte > 1 ? "poi" : "si";
  }
  function disegna() {
    if (S.q < 0) vCasa(); else if (S.q >= D.length) vFine();
    else {
      const d = D[S.q], a = S.r[d.id] ||= {}, passo = V[d.tipo || "scelta"](d, a);
      const chiudi = ns => { a.ns = ns; a.fine = true; vai(dopo(S.q)); };
      $("ok").onclick = () => { if (passo && a.scelta === (d.tipo === "foto" ? 0 : 1)) passo(); else chiudi(false); };
      if ($("ns")) $("ns").onclick = () => chiudi(true);
      $("rz").onclick = () => { clearTimeout(orologio); S.r[d.id] = a.volte ? { volte: a.volte } : {}; vai(S.q); };
      $("ind").onclick = () => { if (a.passo === 2) { a.passo = 1; a.fine = false; vai(S.q); } else vai(prima(S.q)); };
    }
    salva();
  }
  function vCasa() {
    $m.innerHTML = `<section class="he"><div class="w"><h1 tabindex="-1">Assessment capacità AI e Claude</h1><p>In preparazione alla formazione dei prossimi mesi, vogliamo avere una indicazione sulle capacità di ogni partecipante per massimizzare l'efficacia delle ore passate ad imparare. Oggi, sono al massimo 15 domande, più una aperta alla fine. In alcune, invece di rispondere, proverai a fare il lavoro su una interfaccia Claude simulata.</p><p>L'obiettivo non è fare “più punti”. Se una cosa non la sai, tocca «Non lo so»: ci aiuta a capire da dove partire.</p><button class="bt lime" id="via0">Comincia</button><details class="vai"><summary>Vai direttamente a una domanda</summary><div class="lista">${D.map((d, i) => `<button data-p="${i}">${i + 1}. ${d.n}${["foto", "excel", "mail"].includes(d.tipo) ? "<span>interattiva</span>" : ""}</button>`).join("")}</div></details></div></section>`;
    $("via0").onclick = () => { S = nuovo(); vai(0); };
    tutti("[data-p]", b => { delete S.r[D[+b.dataset.p].id]; vai(+b.dataset.p); });
  }
  function vFine() {
    const L = { si: ["Giusta", "s"], poi: ["Giusta, dopo aver riprovato", "s"], meta: ["A metà", "n"], no: ["Sbagliata", "n"], ns: ["Non lo so", "n"], vuoto: ["Non fatta", "n"] };
    const punti = D.filter(d => d.ok !== undefined), base = punti.filter(d => !d.oltre), alte = punti.filter(d => d.oltre), n = l => l.filter(giusta).length;
    const completo = base.every(d => esito(d) !== "vuoto"), [liv, testo] = window.LIVELLO(n(base), n(alte)), viste = alte.some(d => esito(d) !== "vuoto");
    const fatte = (S.r.fatto?.scelte || []).map(i => D[0].o[i]), lavoro = S.r.aperta?.testo?.trim();
    $m.innerHTML = `<section class="he"><div class="w"><h1 tabindex="-1">Fatto, grazie.</h1>${completo ? `<p>Il tuo livello:</p><p class="livello">${liv}</p><p>${testo}</p><p>${n(base)} risposte giuste su 10${viste ? `, più ${n(alte)} su 4 nelle domande sulle skill e sui collegamenti` : ""}.</p>` : "<p>Per vedere il livello servono tutte le risposte. Qui sotto trovi quelle date finora.</p>"}</div></section><div class="w pg">
      ${fatte.length ? `<p><b>Hai già fatto con l'AI:</b> ${fatte.map(t => t.charAt(0).toLowerCase() + t.slice(1)).join("; ")}.</p>` : ""}${lavoro ? `<p class="lib"><b>Vorresti farle fare:</b> ${pulito(lavoro)}</p>` : ""}
      <ol class="ris">${(viste ? punti : base).map(d => { const [t, c] = L[esito(d)]; return `<li><b>${ix(d.id) + 1}. ${d.n}</b><p><span class="pill ${c}">${t}</span></p><p><b>La risposta giusta:</b> ${d.g || d.o[d.ok]}</p><p class="pq">${d.p}</p></li>`; }).join("")}</ol>${viste || !completo ? "" : "<p>Le domande dalla 12 alla 15 compaiono solo a chi risponde bene alla 11.</p>"}<div class="pie"><button class="bt" id="fine">Riparti da zero</button></div></div>`;
    $("fine").onclick = () => { S = nuovo(); vai(-1); };
  }
  const parti = d => {
    let x = d?.v === 3 ? d : null; if (!x) try { x = JSON.parse(localStorage.getItem(K)); } catch (e) { }
    if (x?.v === 3 && x.r && Number.isInteger(x.q)) S = x;
    const a = S.r[D[S.q]?.id]; if (a) a.attesa = false; disegna();
  };
  if (window.claude?.hot?.ready) window.claude.hot.ready(parti); else parti(window.claude?.hot?.data);
}
