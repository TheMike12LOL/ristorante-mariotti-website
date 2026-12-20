import { useEffect, useMemo, useRef, useState } from 'react';

const PHONE_DISPLAY = '320 049 9740';
const PHONE_TEL = 'tel:+393200499740';
const WHATSAPP = '393200499740';
const MAPS = 'https://www.google.com/maps/search/?api=1&query=Ristorante+Mariotti+Via+Casilina+1746+00133+Roma';

// Hours exactly as researched (Europe/Rome). Index 0 = Sunday.
// [open, close] in minutes from midnight. Monday closed.
const HOURS = [
  [[12 * 60 + 7, 15 * 60], [19 * 60, 23 * 60]], // Sun
  [], // Mon
  [[12 * 60 + 30, 15 * 60], [19 * 60, 23 * 60]], // Tue
  [[12 * 60 + 30, 15 * 60], [18 * 60, 23 * 60]], // Wed
  [[12 * 60, 15 * 60], [19 * 60, 23 * 60]], // Thu
  [[12 * 60 + 30, 15 * 60], [18 * 60, 23 * 60]], // Fri
  [[11 * 60 + 7, 23 * 60]], // Sat
];
const DAY_NAMES = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const fmtTime = (mins) =>
  new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(
    new Date(2026, 0, 1, Math.floor(mins / 60), mins % 60),
  );

function romeNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const dayIdx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { dayIdx, mins: Number(get('hour')) * 60 + Number(get('minute')) };
}

function openStatus() {
  const { dayIdx, mins } = romeNow();
  for (const [open, close] of HOURS[dayIdx]) {
    if (mins >= open && mins < close) return { open: true, label: `Aperto ora · chiude alle ${fmtTime(close)}` };
  }
  for (let add = 0; add < 8; add += 1) {
    const d = (dayIdx + add) % 7;
    for (const [open] of HOURS[d]) {
      if (add > 0 || mins < open) {
        const when = add === 0 ? 'oggi' : add === 1 ? 'domani' : DAY_NAMES[d].toLowerCase();
        return { open: false, label: `Chiuso ora · riapre ${when} alle ${fmtTime(open)}` };
      }
    }
  }
  return { open: false, label: 'Chiuso ora' };
}

const CHAPTERS = [
  {
    id: 'crudo', num: '01', word: 'CRUDO', kicker: 'Antipasti', theme: 'coral',
    line: 'Si comincia dal mare, senza girarci intorno.',
    dishes: ['Crudo di pesce', 'Insalata di mare', 'Polpo e patate', 'Cozze con pecorino', 'Seppie e legumi', 'Pesce spada marinato al limone'],
    photos: [
      { src: 'images/insalata-mare.jpg', alt: 'Insalata di mare servita al Ristorante Mariotti', caption: 'Insalata di mare', w: 756, h: 504 },
      { src: 'images/polpo.jpg', alt: 'Polpo servito al Ristorante Mariotti', caption: 'Polpo', w: 756, h: 504 },
    ],
  },
  {
    id: 'pasta', num: '02', word: 'PASTA', kicker: 'Primi di mare', theme: 'sun',
    line: 'Tonnarelli, vongole, pistacchio. Il resto è contorno.',
    dishes: ['Tonnarelli vongole e pistacchio', 'Tonnarelli cozze e pachino', 'Spaghetti con vongole', 'Spaghetti allo scoglio', 'Gnocchi alla crema di scampi', 'Calamarata di mazzancolle e scampi'],
    photos: [
      { src: 'images/tonnarelli.jpg', alt: 'Tonnarelli con vongole al Ristorante Mariotti', caption: 'Tonnarelli', w: 1600, h: 1066 },
    ],
  },
  {
    id: 'griglia', num: '03', word: 'GRIGLIA', kicker: 'Secondi', theme: 'deep',
    line: 'Grigliate, fritture e gamberoni. Diretti.',
    dishes: ['Grigliata di pesce', 'Frittura di calamari', 'Salmone con rughetta', 'Gamberoni'],
    photos: [
      { src: 'images/salmone.jpg', alt: 'Salmone servito al Ristorante Mariotti', caption: 'Salmone', w: 756, h: 504 },
    ],
  },
];

const NAV = [
  ['#crudo', 'Crudo'], ['#pasta', 'Pasta'], ['#griglia', 'Griglia'],
  ['#orari', 'Orari'], ['#prenota', 'Prenota'],
];

function useOpenStatus() {
  const [status, setStatus] = useState(openStatus);
  useEffect(() => {
    const t = setInterval(() => setStatus(openStatus()), 60000);
    return () => clearInterval(t);
  }, []);
  return status;
}

function Header({ status }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeRef = useRef(null);
  useEffect(() => {
    if (!menuOpen) return undefined;
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.body.classList.add('menu-open');
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; document.body.classList.remove('menu-open'); };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <a className="brand" href="#top" translate="no">MARIOTTI<span aria-hidden="true">.</span></a>
      <nav className="header-nav" aria-label="Sezioni">
        {NAV.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <span className={`status-pill ${status.open ? 'is-open' : 'is-closed'}`}>
        <span className="status-dot" aria-hidden="true" />
        {status.open ? 'Aperto ora' : 'Chiuso ora'}
      </span>
      <a className="header-call" href={PHONE_TEL}>Chiama</a>
      <button
        type="button" className="menu-button" aria-expanded={menuOpen}
        aria-controls="menu-overlay" aria-label="Apri il menu"
        onClick={() => setMenuOpen(true)}
      >
        <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
      </button>
      {menuOpen && (
        <div className="menu-overlay" id="menu-overlay" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" ref={closeRef} className="menu-close" onClick={() => setMenuOpen(false)}>
            Chiudi ×
          </button>
          <nav aria-label="Sezioni">
            {NAV.map(([href, label], i) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)}>
                <span className="menu-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{label}
              </a>
            ))}
          </nav>
          <a className="menu-phone" href={PHONE_TEL}>{PHONE_DISPLAY}</a>
        </div>
      )}
    </header>
  );
}

function Hero({ status }) {
  const rating = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 1 }).format(4.5);
  const reviews = new Intl.NumberFormat('it-IT').format(834);
  return (
    <section className="hero" id="top">
      <p className="hero-strip">
        <span>Ristorante · Specialità di pesce</span>
        <span>Via Casilina 1746 · Roma</span>
      </p>
      <h1 className="hero-title">
        <span className="sr-only">Ristorante Mariotti, specialità di pesce a Roma</span>
        <span className="hero-word" aria-hidden="true">
          {'MARIOTTI'.split('').map((ch, i) => (
            <span className="hero-letter-mask" key={i}><span className="hero-letter">{ch}</span></span>
          ))}
        </span>
        <span className="hero-pesce" aria-hidden="true">PESCE.</span>
      </h1>
      <figure className="hero-dish dish-photo">
        <img src="images/hero-paccheri.jpg" alt="Piatto di pasta con frutti di mare al Ristorante Mariotti"
          width="1600" height="1066" fetchPriority="high" />
        <figcaption>Specialità di pesce, tutti i giorni tranne il lunedì</figcaption>
      </figure>
      <div className="hero-meta">
        <p className="hero-status" aria-live="polite">
          <span className={`status-dot ${status.open ? 'is-open' : 'is-closed'}`} aria-hidden="true" />
          {status.label}
        </p>
        <p className="hero-rating"><strong>{rating}</strong> su Google · {reviews} recensioni</p>
        <div className="hero-ctas">
          <a className="btn btn-sun" href="#prenota">Prenota un tavolo</a>
          <a className="btn btn-outline" href={PHONE_TEL}>Chiama {PHONE_DISPLAY}</a>
        </div>
      </div>
    </section>
  );
}

function Chapter({ chapter }) {
  return (
    <section className={`chapter theme-${chapter.theme}`} id={chapter.id} aria-labelledby={`${chapter.id}-title`}>
      <p className="chapter-kicker"><span aria-hidden="true">{chapter.num}</span> {chapter.kicker}</p>
      <h2 className="chapter-word" id={`${chapter.id}-title`}>{chapter.word}</h2>
      <p className="chapter-line reveal">{chapter.line}</p>
      <div className={`chapter-grid ${chapter.photos.length === 1 ? 'one-photo' : ''}`}>
        <ul className="dish-list">
          {chapter.dishes.map((dish, i) => (
            <li className="dish-row reveal" key={dish}>
              <span className="dish-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="dish-name">{dish}</span>
            </li>
          ))}
        </ul>
        <div className="chapter-photos">
          {chapter.photos.map((p) => (
            <figure className="dish-photo reveal" key={p.src}>
              <img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" />
              <figcaption>{p.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function SalaOrari({ status }) {
  const today = romeNow().dayIdx;
  const order = [2, 3, 4, 5, 6, 0, 1]; // Tue..Mon
  return (
    <section className="sala" id="orari" aria-labelledby="orari-title">
      <p className="chapter-kicker dark"><span aria-hidden="true">04</span> La sala · Orari · Dove</p>
      <h2 className="chapter-word dark" id="orari-title"><span>VIENI A</span><span>TROVARCI</span></h2>
      <figure className="sala-photo dish-photo reveal">
        <img src="images/calamarata.jpg" alt="Calamarata con mazzancolle e scampi al Ristorante Mariotti"
          width="1224" height="816" loading="lazy" />
        <figcaption>Via Casilina 1746, 00133 Roma · zona Borghesiana, Metro C Borghesiana</figcaption>
      </figure>
      <div className="sala-grid">
        <div className="hours reveal">
          <h3>Orari</h3>
          <p className="hero-status dark" aria-live="polite">
            <span className={`status-dot ${status.open ? 'is-open' : 'is-closed'}`} aria-hidden="true" />
            {status.label}
          </p>
          <table className="hours-table">
            <caption className="sr-only">Orari di apertura settimanali</caption>
            <tbody>
              {order.map((d) => (
                <tr key={d} className={d === today ? 'is-today' : ''}>
                  <th scope="row">{DAY_NAMES[d]}{d === today ? <span className="today-tag">oggi</span> : null}</th>
                  <td>{HOURS[d].length === 0 ? 'Chiuso' : HOURS[d].map(([o, c]) => (
                    <span className="hours-range" key={o}>{fmtTime(o)}–{fmtTime(c)}</span>
                  ))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="sala-side">
          <p className="big-rating reveal">
            <span className="big-rating-num" data-rating="4.5">4,5</span>
            <span>su Google<br />{new Intl.NumberFormat('it-IT').format(834)} recensioni</span>
          </p>
          <address className="reveal">
            <strong>Ristorante Mariotti</strong><br />
            Via Casilina, 1746<br />00133 Roma
          </address>
          <div className="sala-ctas reveal">
            <a className="btn btn-ink" href={MAPS} target="_blank" rel="noreferrer">Indicazioni stradali</a>
            <a className="btn btn-coral" href={PHONE_TEL}>Chiama {PHONE_DISPLAY}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

const TIME_OPTIONS = ['12:30', '13:00', '13:30', '14:00', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];

function Prenota() {
  const params = new URLSearchParams(window.location.search);
  const [form, setForm] = useState({
    nome: '', telefono: '',
    data: params.get('data') || '', ora: params.get('ora') || '20:00',
    persone: params.get('persone') || '2', note: '',
  });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const formRef = useRef(null);

  const set = (key) => (e) => {
    const next = { ...form, [key]: e.target.value };
    setForm(next);
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (['data', 'ora', 'persone'].includes(key)) {
      const p = new URLSearchParams(window.location.search);
      p.set(key, e.target.value);
      history.replaceState(null, '', `${window.location.pathname}?${p}${window.location.hash}`);
    }
  };

  const todayStr = useMemo(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date()), []);
  const dateLabel = form.data
    ? new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
        .format(new Date(`${form.data}T12:00:00`))
    : 'scegli la data';

  const message = `Ciao, sono ${form.nome || '…'}. Vorrei prenotare un tavolo per ${form.persone} ${Number(form.persone) === 1 ? 'persona' : 'persone'} ${form.data ? dateLabel : ''} alle ${form.ora}.${form.note ? ` Note: ${form.note}` : ''}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

  const validate = () => {
    const errs = {};
    if (!form.nome.trim()) errs.nome = 'Scrivi il tuo nome, così sappiamo a chi intestare il tavolo.';
    if (!/^[+\d][\d\s]{7,}$/.test(form.telefono.trim())) errs.telefono = 'Scrivi un numero di telefono valido, per esempio 333 123 4567.';
    if (!form.data) errs.data = 'Scegli la data della prenotazione.';
    else if (form.data < todayStr) errs.data = 'Questa data è già passata: scegli un giorno da oggi in poi.';
    else if (new Date(`${form.data}T12:00:00`).getDay() === 1) errs.data = 'Il lunedì siamo chiusi: scegli un altro giorno.';
    if (!form.persone || Number(form.persone) < 1 || Number(form.persone) > 30) errs.persone = 'Indica da 1 a 30 persone. Per gruppi più grandi chiama il ristorante.';
    return errs;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      formRef.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    window.open(waLink, '_blank', 'noopener');
    setSent(true);
  };

  const fieldError = (key) => errors[key] && (
    <p className="field-error" id={`err-${key}`} role="alert">{errors[key]}</p>
  );
  const describedBy = (key) => (errors[key] ? `err-${key}` : undefined);

  return (
    <section className="prenota" id="prenota" aria-labelledby="prenota-title">
      <p className="chapter-kicker"><span aria-hidden="true">05</span> Prenotazioni</p>
      <h2 className="chapter-word" id="prenota-title">PRENOTA</h2>
      <p className="chapter-line reveal">Compila, controlla il biglietto, invia. Oppure chiama: rispondiamo noi.</p>
      {sent ? (
        <div className="thankyou reveal" aria-live="polite">
          <p className="thankyou-big">Fatto.</p>
          <p>Si è aperto WhatsApp con la tua richiesta pronta da inviare. Se non si è aperto, chiama il <a href={PHONE_TEL}>{PHONE_DISPLAY}</a> e prenoti in un minuto.</p>
          <button type="button" className="btn btn-sun" onClick={() => setSent(false)}>Modifica la richiesta</button>
        </div>
      ) : (
        <div className="prenota-grid">
          <form className="book-form" ref={formRef} onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="f-nome">Nome</label>
              <input id="f-nome" name="nome" type="text" autoComplete="name" placeholder="Il tuo nome…"
                value={form.nome} onChange={set('nome')} aria-invalid={!!errors.nome} aria-describedby={describedBy('nome')} />
              {fieldError('nome')}
            </div>
            <div className="field">
              <label htmlFor="f-telefono">Telefono</label>
              <input id="f-telefono" name="telefono" type="tel" autoComplete="tel" inputMode="tel" spellCheck={false}
                placeholder="333 123 4567…" value={form.telefono} onChange={set('telefono')}
                aria-invalid={!!errors.telefono} aria-describedby={describedBy('telefono')} />
              {fieldError('telefono')}
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="f-data">Data</label>
                <input id="f-data" name="data" type="date" min={todayStr} autoComplete="off"
                  value={form.data} onChange={set('data')} aria-invalid={!!errors.data} aria-describedby={describedBy('data')} />
                {fieldError('data')}
              </div>
              <div className="field">
                <label htmlFor="f-ora">Ora</label>
                <select id="f-ora" name="ora" value={form.ora} onChange={set('ora')} autoComplete="off">
                  {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-persone">Persone</label>
                <input id="f-persone" name="persone" type="number" min="1" max="30" inputMode="numeric" autoComplete="off"
                  value={form.persone} onChange={set('persone')} aria-invalid={!!errors.persone} aria-describedby={describedBy('persone')} />
                {fieldError('persone')}
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-note">Note <span className="optional">(facoltative)</span></label>
              <textarea id="f-note" name="note" rows="3" autoComplete="off" placeholder="Allergie, seggiolone, tavolo fuori…"
                value={form.note} onChange={set('note')} />
            </div>
            <button type="submit" className="btn btn-sun btn-big">Invia la richiesta su WhatsApp</button>
            <a className="btn btn-outline-light btn-big" href={PHONE_TEL}>Oppure chiama {PHONE_DISPLAY}</a>
          </form>
          <aside className="ticket" aria-label="Anteprima della prenotazione">
            <p className="ticket-head" translate="no">MARIOTTI · PESCE.</p>
            <p className="ticket-row"><span>Nome</span><strong>{form.nome || 'Il tuo nome'}</strong></p>
            <p className="ticket-row"><span>Quando</span><strong>{dateLabel} · {form.ora}</strong></p>
            <p className="ticket-row"><span>Persone</span><strong>{form.persone || '—'}</strong></p>
            <p className="ticket-row"><span>Dove</span><strong>Via Casilina 1746, Roma</strong></p>
            <p className="ticket-foot">La prenotazione è confermata solo quando il ristorante risponde.</p>
          </aside>
        </div>
      )}
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-cols">
        <address>
          <strong>Ristorante Mariotti</strong><br />
          Via Casilina, 1746 · 00133 Roma<br />
          <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
        </address>
        <nav aria-label="Sezioni a piè di pagina">
          {NAV.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="footer-social">
          <a href="https://www.instagram.com/ristorante_mariotti" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://www.facebook.com/Ristorante-Mariotti-102664794780365" target="_blank" rel="noreferrer">Facebook</a>
          <a href={MAPS} target="_blank" rel="noreferrer">Indicazioni</a>
        </div>
      </div>
      <p className="privacy-note">
        Privacy in breve: questo sito non usa cookie di profilazione e non raccoglie dati.
        La richiesta di prenotazione parte dal tuo telefono, via WhatsApp o chiamata.
        I caratteri tipografici sono caricati da Google Fonts.
      </p>
      <p className="footer-word" aria-hidden="true" translate="no">MARIOTTI</p>
    </footer>
  );
}

export default function App() {
  const status = useOpenStatus();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let cleanup;
    let cancelled = false;
    import('./motion.js').then(({ initMotion }) => {
      if (!cancelled) cleanup = initMotion();
    }).catch(() => {});
    return () => { cancelled = true; cleanup?.(); };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Salta al contenuto</a>
      <Header status={status} />
      <main id="main">
        <Hero status={status} />
        {CHAPTERS.map((c) => <Chapter key={c.id} chapter={c} />)}
        <SalaOrari status={status} />
        <Prenota />
      </main>
      <Footer />
      <nav className="sticky-cta" aria-label="Azioni rapide">
        <a href={PHONE_TEL}>Chiama</a>
        <a href="#prenota" className="sticky-main">Prenota</a>
        <a href={MAPS} target="_blank" rel="noreferrer">Indicazioni</a>
      </nav>
    </>
  );
}
