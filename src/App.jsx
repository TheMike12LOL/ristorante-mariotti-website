import { useEffect, useMemo, useRef, useState } from 'react';

const PHONE_DISPLAY = '320 049 9740';
const PHONE_TEL = '+393200499740';
const MAPS = 'https://www.google.com/maps/search/?api=1&query=Ristorante+Mariotti+Via+Casilina+1746+Roma';

// Minutes from midnight, Europe/Rome. Monday closed. Researched hours, exact.
const HOURS = {
  0: [[727, 900], [1140, 1380]], // Sunday 12:07-15:00, 19:00-23:00
  1: [], // Monday closed
  2: [[750, 900], [1140, 1380]],
  3: [[750, 900], [1080, 1380]],
  4: [[720, 900], [1140, 1380]],
  5: [[750, 900], [1080, 1380]],
  6: [[667, 1380]], // Saturday 11:07-23:00
};
const DAY_NAMES = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];

const SCENES = [
  {
    id: 'mariotti', pos: '48% 64%',
    img: 'images/hero-paccheri.jpg',
    w: 1600, h: 1066,
    alt: 'Paccheri allo scoglio con cozze e pomodorini',
    kicker: 'Specialità di pesce · Via Casilina 1746, Roma',
    title: 'MARIOTTI',
    line: 'Scorri. Un piatto alla volta.',
    accent: 'sun',
  },
  {
    id: 'insalata-di-mare', pos: '50% 46%',
    img: 'images/insalata-mare.jpg',
    w: 756, h: 504,
    alt: 'Insalata di mare con gamberi e verdure',
    kicker: 'Antipasti',
    title: 'INSALATA DI MARE',
    line: 'Crudo di pesce, polpo e patate, pesce spada marinato al limone.',
    accent: 'coral',
  },
  {
    id: 'polpo', pos: '54% 44%',
    img: 'images/polpo.jpg',
    w: 756, h: 504,
    alt: 'Polpo servito in piatto',
    kicker: 'Antipasti',
    title: 'POLPO E PATATE',
    line: 'Cozze con pecorino, seppie e legumi.',
    accent: 'aqua',
  },
  {
    id: 'tonnarelli', pos: '42% 58%',
    img: 'images/tonnarelli.jpg',
    w: 1600, h: 1066,
    alt: 'Tonnarelli con vongole',
    kicker: 'Primi',
    title: 'TONNARELLI',
    line: 'Vongole e pistacchio. Anche cozze e pachino.',
    accent: 'sun',
  },
  {
    id: 'calamarata', pos: '38% 58%',
    img: 'images/calamarata.jpg',
    w: 1224, h: 816,
    alt: 'Calamarata con mazzancolle e scampi',
    kicker: 'Primi',
    title: 'CALAMARATA',
    line: 'Mazzancolle e scampi. Spaghetti allo scoglio, gnocchi alla crema di scampi.',
    accent: 'coral',
  },
  {
    id: 'salmone', pos: '50% 42%',
    img: 'images/salmone.jpg',
    w: 756, h: 504,
    alt: 'Involtini di salmone',
    kicker: 'Secondi',
    title: 'SALMONE',
    line: 'Con rughetta. Grigliata di pesce, frittura di calamari, gamberoni.',
    accent: 'aqua',
  },
];

function romeNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    day: dayMap[get('weekday')],
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
    date: `${get('year')}-${get('month')}-${get('day')}`,
  };
}

function fmt(min) {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

function openStatus(now) {
  const today = HOURS[now.day];
  for (const [open, close] of today) {
    if (now.minutes >= open && now.minutes < close) return { open: true, text: `Aperto ora · chiude alle ${fmt(close)}` };
    if (now.minutes < open) return { open: false, text: `Chiuso ora · apre oggi alle ${fmt(open)}` };
  }
  for (let i = 1; i <= 7; i += 1) {
    const d = (now.day + i) % 7;
    if (HOURS[d].length) {
      const when = i === 1 ? 'domani' : DAY_NAMES[d];
      return { open: false, text: `Chiuso ora · apre ${when} alle ${fmt(HOURS[d][0][0])}` };
    }
  }
  return { open: false, text: 'Chiuso ora' };
}

function timeOptions(dateStr) {
  if (!dateStr) return [];
  const day = new Date(`${dateStr}T12:00:00`).getDay();
  const out = [];
  for (const [open, close] of HOURS[day]) {
    const start = Math.ceil(open / 30) * 30;
    for (let t = start; t <= close - 60; t += 30) out.push(fmt(t));
  }
  return out;
}

export default function App() {
  const deckRef = useRef(null);
  const [active, setActive] = useState(0);
  const [now, setNow] = useState(romeNow);
  const total = SCENES.length + 1;

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [people, setPeople] = useState('2');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(romeNow()), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return undefined;
    const scenes = deck.querySelectorAll('.scene');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio > 0.55) {
            setActive(Number(e.target.dataset.index));
            e.target.classList.add('is-active');
          }
        }
      },
      { root: deck, threshold: [0.55] },
    );
    scenes.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const status = openStatus(now);
  const options = useMemo(() => timeOptions(date), [date]);
  const isMonday = date ? new Date(`${date}T12:00:00`).getDay() === 1 : false;

  function goTo(index) {
    const deck = deckRef.current;
    const target = deck?.querySelector(`[data-index="${index}"]`);
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function book(event) {
    event.preventDefault();
    if (!date) { setError('Scegli una data per continuare.'); document.getElementById('data')?.focus(); return; }
    if (date < now.date) { setError('Quella data è passata. Scegli un giorno da oggi in poi.'); document.getElementById('data')?.focus(); return; }
    if (isMonday) { setError('Il lunedì siamo chiusi. Scegli un altro giorno.'); document.getElementById('data')?.focus(); return; }
    if (!time) { setError('Scegli un orario per continuare.'); document.getElementById('ora')?.focus(); return; }
    setError('');
    const niceDate = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
      .format(new Date(`${date}T12:00:00`));
    const msg = `Ciao Ristorante Mariotti, vorrei prenotare un tavolo per ${people} ${people === '1' ? 'persona' : 'persone'} ${niceDate} alle ${time}.${name.trim() ? ` Nome: ${name.trim()}.` : ''}`;
    setSent(true);
    window.open(`https://wa.me/393200499740?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }

  return (
    <>
      <a className="skip" href="#prenota">Vai alla prenotazione</a>

      <div className="chrome chrome-top">
        <button type="button" className="wordmark" onClick={() => goTo(0)} aria-label="Ristorante Mariotti, torna alla prima schermata">
          MARIOTTI<span aria-hidden="true">.</span>
        </button>
        <p className="counter" aria-live="polite">
          <span className="sr-only">Schermata </span>
          {String(active + 1).padStart(2, '0')}<span aria-hidden="true"> / </span>{String(total).padStart(2, '0')}
        </p>
      </div>

      {active < total - 1 && (
      <nav className="dots" aria-label="Schermate">
        {[...SCENES.map((s) => s.title), 'PRENOTA'].map((label, i) => (
          <button
            key={label}
            type="button"
            className={i === active ? 'dot is-on' : 'dot'}
            aria-label={`Vai a ${label.toLowerCase()}`}
            aria-current={i === active ? 'true' : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </nav>
      )}

      {active < total - 1 && (
        <button type="button" className="chrome-book" onClick={() => goTo(total - 1)}>
          Prenota
        </button>
      )}

      <main className="deck" ref={deckRef}>
        {SCENES.map((scene, i) => (
          <section
            key={scene.id}
            id={scene.id}
            data-index={i}
            className={`scene scene-photo accent-${scene.accent}${i === 0 ? ' is-active' : ''}`}
            aria-labelledby={`${scene.id}-title`}
          >
            <img
              className="scene-img"
              src={scene.img}
              width={scene.w}
              height={scene.h}
              alt={scene.alt}
              fetchPriority={i === 0 ? 'high' : undefined}
              loading={i === 0 ? undefined : 'lazy'}
              style={{ objectPosition: scene.pos }}
            />
            <div className="caption">
              <p className="kicker">{scene.kicker}</p>
              {i === 0 ? (
                <h1 id={`${scene.id}-title`} className="dish-name" translate="no">{scene.title}</h1>
              ) : (
                <h2 id={`${scene.id}-title`} className="dish-name">{scene.title}</h2>
              )}
              <p className="dish-line">{scene.line}</p>
              {i === 0 && (
                <p className="meta">
                  <span className={status.open ? 'status is-open' : 'status'}>{status.text}</span>
                  <span aria-hidden="true"> · </span>
                  <span>4,5 su Google · 834 recensioni</span>
                </p>
              )}
            </div>
            {i < total - 1 && (
              <button type="button" className="next" onClick={() => goTo(i + 1)} aria-label="Piatto successivo">
                <span aria-hidden="true">↓</span>
              </button>
            )}
          </section>
        ))}

        <section
          id="prenota"
          data-index={total - 1}
          className="scene scene-book"
          aria-labelledby="prenota-title"
        >
          <div className="book-inner">
            <p className="kicker kicker-sun">Via Casilina 1746, Roma · lunedì chiuso</p>
            <h2 id="prenota-title" className="book-title">PRENOTA</h2>
            <a className="book-phone" href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
            <p className="meta meta-light">
              <span className={status.open ? 'status is-open' : 'status'}>{status.text}</span>
              <span aria-hidden="true"> · </span>
              <span>mar–dom, pranzo e cena</span>
            </p>

            <form className="book-form" onSubmit={book} noValidate>
              <div className="field">
                <label htmlFor="nome">Nome</label>
                <input
                  id="nome" name="nome" type="text" autoComplete="name"
                  placeholder="Es. Marco…" value={name}
                  onChange={(e) => { setName(e.target.value); setSent(false); }}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="data">Data</label>
                  <input
                    id="data" name="data" type="date" autoComplete="off" min={now.date}
                    value={date}
                    onChange={(e) => { setDate(e.target.value); setTime(''); setError(''); setSent(false); }}
                    aria-describedby={error ? 'book-error' : undefined}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ora">Ora</label>
                  <select
                    id="ora" name="ora" autoComplete="off" value={time}
                    onChange={(e) => { setTime(e.target.value); setError(''); setSent(false); }}
                  >
                    <option value="">{isMonday ? 'Chiuso' : 'Scegli…'}</option>
                    {options.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="persone">Persone</label>
                  <select
                    id="persone" name="persone" autoComplete="off" value={people}
                    onChange={(e) => { setPeople(e.target.value); setSent(false); }}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
                    <option value="9+">9+</option>
                  </select>
                </div>
              </div>
              {error && <p id="book-error" className="error" role="alert">{error}</p>}
              {sent && !error && (
                <p className="sent" aria-live="polite">Messaggio pronto su WhatsApp. Premi invio lì per confermare.</p>
              )}
              <div className="book-actions">
                <button type="submit" className="btn btn-sun">Prenota su WhatsApp</button>
                <a className="btn btn-ghost" href={`tel:${PHONE_TEL}`}>Chiama</a>
                <a className="btn btn-ghost" href={MAPS} target="_blank" rel="noreferrer">Indicazioni</a>
              </div>
            </form>

            <p className="fine">
              Orari: mar 12:30–15:00 e 19:00–23:00 · mer e ven 12:30–15:00 e 18:00–23:00 ·
              gio 12:00–15:00 e 19:00–23:00 · sab 11:07–23:00 · dom 12:07–15:00 e 19:00–23:00.
              Nessun cookie: la prenotazione parte dal tuo WhatsApp o dalla tua chiamata.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
