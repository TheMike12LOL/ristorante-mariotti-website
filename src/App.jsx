import { useEffect, useMemo, useRef, useState } from 'react';

const PHONE_DISPLAY = '320\u00a0049\u00a09740';
const PHONE_HREF = 'tel:+393200499740';
const MAPS_HREF = 'https://www.google.com/maps/search/?api=1&query=Ristorante+Mariotti+Via+Casilina+1746+Roma';

// 0 = domenica … 6 = sabato. Orari Europe/Rome.
const HOURS = {
  0: [[12 * 60 + 7, 15 * 60], [19 * 60, 23 * 60]],
  1: [],
  2: [[12 * 60 + 30, 15 * 60], [19 * 60, 23 * 60]],
  3: [[12 * 60 + 30, 15 * 60], [18 * 60, 23 * 60]],
  4: [[12 * 60, 15 * 60], [19 * 60, 23 * 60]],
  5: [[12 * 60 + 30, 15 * 60], [18 * 60, 23 * 60]],
  6: [[11 * 60 + 7, 23 * 60]],
};
const DAY_ROWS = [
  ['Lunedì', 'Chiuso'],
  ['Martedì', '12:30–15:00 · 19:00–23:00'],
  ['Mercoledì', '12:30–15:00 · 18:00–23:00'],
  ['Giovedì', '12:00–15:00 · 19:00–23:00'],
  ['Venerdì', '12:30–15:00 · 18:00–23:00'],
  ['Sabato', '11:07–23:00'],
  ['Domenica', '12:07–15:00 · 19:00–23:00'],
];

function romeNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

function fmtTime(mins) {
  return new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit' })
    .format(new Date(2026, 0, 1, Math.floor(mins / 60), mins % 60));
}

function openStatus() {
  const { day, minutes } = romeNow();
  for (const [open, close] of HOURS[day]) {
    if (minutes >= open && minutes < close) return { open: true, label: `Aperto ora · chiude alle ${fmtTime(close)}` };
    if (minutes < open) return { open: false, label: `Chiuso ora · apre oggi alle ${fmtTime(open)}` };
  }
  for (let i = 1; i <= 7; i += 1) {
    const d = (day + i) % 7;
    if (HOURS[d].length) {
      const when = i === 1 ? 'domani' : DAY_ROWS[(d + 6) % 7][0].toLowerCase();
      return { open: false, label: `Chiuso ora · apre ${when} alle ${fmtTime(HOURS[d][0][0])}` };
    }
  }
  return { open: false, label: 'Chiuso ora' };
}

const MENU = {
  antipasti: {
    label: 'Antipasti',
    img: 'images/insalata-mare.jpg', alt: 'Insalata di mare con seppie, polpo e sedano', w: 756, h: 504,
    dishes: [
      ['Crudo di pesce', 'Il pescato del giorno, servito crudo'],
      ['Insalata di mare', 'Seppie, polpo e sedano'],
      ['Polpo e patate', 'Un classico della casa'],
      ['Cozze con pecorino', 'Cozze gratinate con pecorino'],
      ['Pesce spada marinato al limone', 'Tagliato fine, marinatura al limone'],
      ['Seppie e legumi', 'Seppie in umido con legumi'],
    ],
  },
  primi: {
    label: 'Primi',
    img: 'images/calamarata.jpg', alt: 'Calamarata con mazzancolle e scampi', w: 1224, h: 816,
    dishes: [
      ['Tonnarelli vongole e pistacchio', 'Il primo più richiesto'],
      ['Spaghetti allo scoglio', 'Frutti di mare e pomodorino'],
      ['Spaghetti con vongole', 'Aglio, olio e prezzemolo'],
      ['Tonnarelli cozze e pachino', 'Cozze e pomodorino pachino'],
      ['Gnocchi alla crema di scampi', 'Crema di scampi e gnocchi morbidi'],
      ['Calamarata di mazzancolle e scampi', 'Pasta corta, mazzancolle e scampi'],
    ],
  },
  secondi: {
    label: 'Secondi',
    img: 'images/polpo.jpg', alt: 'Polpo rosticciato servito in piatto fondo', w: 756, h: 504,
    dishes: [
      ['Grigliata di pesce', 'Pescato alla griglia'],
      ['Grigliata mista', 'Pesce e crostacei alla griglia'],
      ['Frittura di calamari', 'Dorata e asciutta'],
      ['Gamberoni', 'Alla griglia'],
      ['Salmone con rughetta', 'Salmone scottato e rucola'],
    ],
  },
};
const MENU_KEYS = Object.keys(MENU);

export default function App() {
  const [status, setStatus] = useState(openStatus);
  const [navOpen, setNavOpen] = useState(false);
  const [tab, setTab] = useState(() => {
    const q = new URLSearchParams(window.location.search).get('menu');
    return MENU_KEYS.includes(q) ? q : 'antipasti';
  });
  const tabRefs = useRef({});
  const rootRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setStatus(openStatus()), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onPop = () => {
      const q = new URLSearchParams(window.location.search).get('menu');
      if (MENU_KEYS.includes(q)) setTab(q);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const selectTab = (key, focus = false) => {
    setTab(key);
    const url = new URL(window.location.href);
    url.searchParams.set('menu', key);
    window.history.pushState({}, '', url);
    if (focus) tabRefs.current[key]?.focus();
  };

  const onTabKey = (e) => {
    const i = MENU_KEYS.indexOf(tab);
    if (e.key === 'ArrowRight') selectTab(MENU_KEYS[(i + 1) % MENU_KEYS.length], true);
    if (e.key === 'ArrowLeft') selectTab(MENU_KEYS[(i - 1 + MENU_KEYS.length) % MENU_KEYS.length], true);
    if (e.key === 'Home') selectTab(MENU_KEYS[0], true);
    if (e.key === 'End') selectTab(MENU_KEYS[MENU_KEYS.length - 1], true);
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;
    let cleanup;
    let cancelled = false;
    (async () => {
      const [{ default: gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import('gsap'), import('gsap/ScrollTrigger'), import('lenis'),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ duration: 1.05 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-img', { scale: 1.08 }, { scale: 1, duration: 1.6, ease: 'power3.out' });
      gsap.utils.toArray('.reveal').forEach((el) => {
        gsap.fromTo(el, { y: 28, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        });
      });
      gsap.utils.toArray('.parallax img').forEach((img) => {
        gsap.fromTo(img, { yPercent: -4 }, {
          yPercent: 4, ease: 'none',
          scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    }, rootRef);
      cleanup = () => { ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
    })();
    return () => { cancelled = true; cleanup?.(); };
  }, []);

  const todayIdx = (romeNow().day + 6) % 7;

  return (
    <div ref={rootRef}>
      <a className="skip" href="#contenuto">Salta al contenuto</a>
      <header className="topbar">
        <a className="brand" href="#inizio" translate="no">Mariotti</a>
        <nav className="nav-desktop" aria-label="Navigazione principale">
          <a href="#menu">Menù</a>
          <a href="#dove">Dove siamo</a>
          <a href="#orari">Orari</a>
        </nav>
        <a className="btn btn-small" href="#prenota">Prenota un tavolo</a>
        <button
          type="button" className="burger" aria-expanded={navOpen} aria-controls="nav-mobile"
          aria-label={navOpen ? 'Chiudi il menù di navigazione' : 'Apri il menù di navigazione'}
          onClick={() => setNavOpen((v) => !v)}
        >
          <span aria-hidden="true" /><span aria-hidden="true" />
        </button>
      </header>
      {navOpen && (
        <nav id="nav-mobile" className="nav-mobile" aria-label="Navigazione mobile">
          <a href="#menu" onClick={() => setNavOpen(false)}>Menù</a>
          <a href="#dove" onClick={() => setNavOpen(false)}>Dove siamo</a>
          <a href="#orari" onClick={() => setNavOpen(false)}>Orari</a>
          <a href="#prenota" onClick={() => setNavOpen(false)}>Prenota un tavolo</a>
          <a href={PHONE_HREF}>Chiama {PHONE_DISPLAY}</a>
        </nav>
      )}

      <main id="contenuto">
        <section className="hero" id="inizio" aria-labelledby="titolo">
          <div className="hero-media parallax">
            <img className="hero-img" src="images/hero-paccheri.jpg" alt="Pasta allo scoglio con cozze e frutti di mare" width="1600" height="1066" fetchPriority="high" />
          </div>
          <div className="hero-text">
            <p className="eyebrow">Via Casilina 1746 · Borghesiana, Roma</p>
            <h1 id="titolo">Ristorante <span translate="no">Mariotti</span></h1>
            <p className="lede">Specialità di pesce: crudi, primi di mare e grigliate, a pranzo e a cena.</p>
            <p className="status" aria-live="polite">
              <span className={status.open ? 'dot dot-open' : 'dot'} aria-hidden="true" />
              {status.label}
            </p>
            <div className="hero-cta">
              <a className="btn" href="#prenota">Prenota un tavolo</a>
              <a className="btn btn-ghost" href="#menu">Guarda il menù</a>
            </div>
          </div>
        </section>

        <section className="strip" aria-label="I piatti più amati">
          <p>“Tonnarelli vongole e pistacchio”</p>
          <p>“Spaghetti allo scoglio”</p>
          <p>“Crudo di pesce”</p>
        </section>

        <section className="section" id="menu" aria-labelledby="menu-titolo">
          <div className="section-head reveal">
            <h2 id="menu-titolo">Il menù</h2>
            <p>Il pescato cambia con il mercato. Per i piatti del giorno e i prezzi, chiama il {PHONE_DISPLAY}.</p>
          </div>
          <div className="tabs" role="tablist" aria-label="Sezioni del menù" onKeyDown={onTabKey}>
            {MENU_KEYS.map((key) => (
              <button
                key={key} type="button" role="tab" id={`tab-${key}`}
                ref={(el) => { tabRefs.current[key] = el; }}
                aria-selected={tab === key} aria-controls={`panel-${key}`}
                tabIndex={tab === key ? 0 : -1}
                className={tab === key ? 'tab tab-active' : 'tab'}
                onClick={() => selectTab(key)}
              >
                {MENU[key].label}
              </button>
            ))}
          </div>
          <div className="menu-grid" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} key={tab}>
            <figure className="menu-photo parallax">
              <img src={MENU[tab].img} alt={MENU[tab].alt} width={MENU[tab].w} height={MENU[tab].h} loading="lazy" />
            </figure>
            <ul className="dishes">
              {MENU[tab].dishes.map(([name, desc]) => (
                <li key={name}>
                  <h3>{name}</h3>
                  <p>{desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section split" aria-labelledby="casa-titolo">
          <figure className="split-photo parallax reveal">
            <img src="images/salmone.jpg" alt="Involtini di salmone serviti su piatto bianco" width="756" height="504" loading="lazy" />
          </figure>
          <div className="reveal">
            <h2 id="casa-titolo">Pesce, senza fronzoli</h2>
            <p>Crudi e cotti per iniziare, i primi di mare che hanno fatto il nome del locale, grigliate e fritture per finire. Una sala semplice ed elegante sulla Casilina, a due passi dalla fermata Borghesiana della metro&nbsp;C.</p>
            <a className="text-link" href={MAPS_HREF} target="_blank" rel="noreferrer">Apri le indicazioni stradali</a>
          </div>
        </section>

        <section className="section" id="prenota" aria-labelledby="prenota-titolo">
          <div className="section-head reveal">
            <h2 id="prenota-titolo">Prenota un tavolo</h2>
            <p>Compila la richiesta: la confermiamo al telefono.</p>
          </div>
          <Reservation />
        </section>

        <section className="section split" id="dove" aria-labelledby="dove-titolo">
          <div className="reveal">
            <h2 id="dove-titolo">Dove siamo</h2>
            <address>
              Via Casilina, 1746<br />
              00133 Roma · Borghesiana
            </address>
            <p><a className="text-link" href={PHONE_HREF}>{PHONE_DISPLAY}</a></p>
            <p><a className="text-link" href={MAPS_HREF} target="_blank" rel="noreferrer">Indicazioni stradali</a></p>
          </div>
          <div className="reveal" id="orari">
            <h2>Orari</h2>
            <table className="hours">
              <caption className="sr-only">Orari di apertura settimanali</caption>
              <tbody>
                {DAY_ROWS.map(([day, hours], i) => (
                  <tr key={day} className={i === todayIdx ? 'today' : undefined}>
                    <th scope="row">{day}{i === todayIdx ? ' · oggi' : ''}</th>
                    <td>{hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p><span translate="no">Ristorante Mariotti</span> · Via Casilina, 1746 · 00133 Roma · <a href={PHONE_HREF}>{PHONE_DISPLAY}</a></p>
        <p className="footer-note">Questo sito non usa cookie di profilazione né strumenti di analisi. I dati della prenotazione restano sul tuo telefono finché non ci chiami o ci scrivi.</p>
      </footer>

      <div className="sticky-cta">
        <a className="btn btn-ghost" href={PHONE_HREF}>Chiama ora</a>
        <a className="btn" href="#prenota">Prenota un tavolo</a>
      </div>
    </div>
  );
}

function Reservation() {
  const [form, setForm] = useState({ nome: '', telefono: '', data: '', ora: '20:00', persone: '2', note: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const refs = useRef({});

  useEffect(() => {
    const dirty = !sent && (form.nome || form.telefono || form.data || form.note);
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [form, sent]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  const preview = useMemo(() => {
    const date = form.data
      ? new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        .format(new Date(`${form.data}T12:00:00`))
      : 'data da scegliere';
    const people = new Intl.NumberFormat('it-IT').format(Number(form.persone) || 0);
    return `${form.nome || 'Il tuo nome'} · ${people} ${Number(form.persone) === 1 ? 'persona' : 'persone'} · ${date} alle ${form.ora}`;
  }, [form]);

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (form.nome.trim().length < 2) err.nome = 'Scrivi il nome per la prenotazione, ad esempio “Marco”.';
    if (!/^[+\d][\d\s]{7,}$/.test(form.telefono.trim())) err.telefono = 'Scrivi un numero valido, ad esempio 333 123 4567.';
    if (!form.data) err.data = 'Scegli il giorno della prenotazione.';
    else if (new Date(`${form.data}T23:59:59`) < new Date()) err.data = 'Scegli un giorno da oggi in poi.';
    if (!form.ora) err.ora = 'Scegli l’orario di arrivo.';
    const p = Number(form.persone);
    if (!Number.isInteger(p) || p < 1 || p > 30) err.persone = 'Scrivi quante persone siete, da 1 a 30.';
    setErrors(err);
    const first = ['nome', 'telefono', 'data', 'ora', 'persone'].find((k) => err[k]);
    if (first) { refs.current[first]?.focus(); return; }
    setSent(true);
  };

  if (sent) {
    const text = encodeURIComponent(`Ciao, vorrei prenotare un tavolo. ${preview}. Telefono: ${form.telefono}.${form.note ? ` Note: ${form.note}` : ''}`);
    return (
      <div className="thanks" aria-live="polite">
        <span className="thanks-check" aria-hidden="true">✓</span>
        <h3>Richiesta pronta</h3>
        <p>{preview}. Inviacela o chiamaci per confermare il tavolo.</p>
        <div className="hero-cta">
          <a className="btn" href={`https://wa.me/393200499740?text=${text}`} target="_blank" rel="noreferrer">Invia su WhatsApp</a>
          <a className="btn btn-ghost" href={PHONE_HREF}>Chiama {PHONE_DISPLAY}</a>
        </div>
        <button type="button" className="text-link as-button" onClick={() => setSent(false)}>Modifica la richiesta</button>
      </div>
    );
  }

  const field = (key, label, input) => (
    <div className="field">
      <label htmlFor={`f-${key}`}>{label}</label>
      {input}
      {errors[key] && <p className="error" id={`e-${key}`} role="alert">{errors[key]}</p>}
    </div>
  );
  const described = (key) => (errors[key] ? `e-${key}` : undefined);

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="form-grid">
        {field('nome', 'Nome', (
          <input id="f-nome" name="nome" type="text" autoComplete="name" placeholder="Ad esempio Marco…"
            value={form.nome} onChange={set('nome')} ref={(el) => { refs.current.nome = el; }}
            aria-invalid={Boolean(errors.nome)} aria-describedby={described('nome')} />
        ))}
        {field('telefono', 'Telefono', (
          <input id="f-telefono" name="telefono" type="tel" autoComplete="tel" inputMode="tel" spellCheck={false}
            placeholder="Ad esempio 333 123 4567…" value={form.telefono} onChange={set('telefono')}
            ref={(el) => { refs.current.telefono = el; }}
            aria-invalid={Boolean(errors.telefono)} aria-describedby={described('telefono')} />
        ))}
        {field('data', 'Giorno', (
          <input id="f-data" name="data" type="date" autoComplete="off" value={form.data} onChange={set('data')}
            ref={(el) => { refs.current.data = el; }}
            aria-invalid={Boolean(errors.data)} aria-describedby={described('data')} />
        ))}
        {field('ora', 'Orario', (
          <input id="f-ora" name="ora" type="time" autoComplete="off" value={form.ora} onChange={set('ora')}
            ref={(el) => { refs.current.ora = el; }}
            aria-invalid={Boolean(errors.ora)} aria-describedby={described('ora')} />
        ))}
        {field('persone', 'Persone', (
          <input id="f-persone" name="persone" type="number" inputMode="numeric" min="1" max="30" autoComplete="off"
            value={form.persone} onChange={set('persone')} ref={(el) => { refs.current.persone = el; }}
            aria-invalid={Boolean(errors.persone)} aria-describedby={described('persone')} />
        ))}
        {field('note', 'Note (facoltativo)', (
          <input id="f-note" name="note" type="text" autoComplete="off" placeholder="Allergie, seggiolone, tavolo fuori…"
            value={form.note} onChange={set('note')} />
        ))}
      </div>
      <p className="preview" aria-live="polite"><span>Anteprima:</span> {preview}</p>
      <button type="submit" className="btn btn-submit">Prepara la prenotazione</button>
    </form>
  );
}
