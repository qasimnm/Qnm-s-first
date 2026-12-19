import { useMemo, useState } from 'react';
import {
  ArrowLeftRight, BookOpen, Check, ChevronDown, Clock3, Copy, Languages,
  LoaderCircle, Moon, Search, Sparkles, Sun, X
} from 'lucide-react';

const LANGUAGES = [
  { code: 'auto', name: 'Detect language' },
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'Arabic' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ur', name: 'Urdu' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'tr', name: 'Turkish' },
  { code: 'id', name: 'Indonesian' },
  { code: 'bn', name: 'Bengali' },
  { code: 'ta', name: 'Tamil' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' }
];

const HISTORY_KEY = 'linguabridge-history-v1';

function readHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

export default function App() {
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('ml');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState(readHistory);
  const [dark, setDark] = useState(false);
  const [copied, setCopied] = useState(false);
  const [word, setWord] = useState('');
  const [definition, setDefinition] = useState('');
  const [dictionaryBusy, setDictionaryBusy] = useState(false);
  const [dictionaryError, setDictionaryError] = useState('');

  const sourceName = useMemo(
    () => LANGUAGES.find(l => l.code === sourceLang)?.name || 'English',
    [sourceLang]
  );

  const targetName = useMemo(
    () => LANGUAGES.find(l => l.code === targetLang)?.name || 'Malayalam',
    [targetLang]
  );

  function saveHistory(item) {
    const next = [item, ...history].slice(0, 8);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }

  async function translate() {
    const text = sourceText.trim();

    if (!text) {
      setError('Enter some text to translate.');
      return;
    }

    if (sourceLang !== 'auto' && sourceLang === targetLang) {
      setError('Choose two different languages.');
      return;
    }

    setBusy(true);
    setError('');
    setTranslatedText('');

    try {
      const pair = `${sourceLang === 'auto' ? 'autodetect' : sourceLang}|${targetLang}`;

      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('The translation service is unavailable. Please try again.');
      }

      const data = await response.json();
      const result = data?.responseData?.translatedText;

      if (!result) {
        throw new Error(data?.responseDetails || 'No translation was returned.');
      }

      const clean = result
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&');

      setTranslatedText(clean);

      saveHistory({
        id: Date.now(),
        from: sourceLang,
        to: targetLang,
        input: text,
        output: clean,
        date: new Date().toISOString()
      });

    } catch (err) {
      setError(
        err.message || 'Something went wrong. Check your connection and try again.'
      );
    } finally {
      setBusy(false);
    }
  }

  function swapLanguages() {
    if (sourceLang === 'auto') return;

    setSourceLang(targetLang);
    setTargetLang(sourceLang);

    setSourceText(translatedText);
    setTranslatedText(sourceText);

    setError('');
  }

  async function copyTranslation() {
    if (!translatedText) return;

    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError('Clipboard access was blocked by your browser.');
    }
  }

  async function lookupWord(event) {
    event.preventDefault();

    if (!word.trim()) return;

    setDictionaryBusy(true);
    setDictionaryError('');
    setDefinition('');

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`
      );

      if (!response.ok) {
        throw new Error('No English definition found for that word.');
      }

      const data = await response.json();

      const meanings = data.flatMap(entry =>
        (entry.meanings || []).map(m => ({
          part: m.partOfSpeech,
          text: m.definitions?.[0]?.definition
        }))
      );

      setDefinition(
        meanings
          .filter(m => m.text)
          .slice(0, 4)
          .map(m => `${m.part}: ${m.text}`)
          .join('\n\n')
      );

      if (!meanings.length) {
        throw new Error('No definition was available.');
      }

    } catch (err) {
      setDictionaryError(
        err.message || 'Dictionary lookup failed.'
      );
    } finally {
      setDictionaryBusy(false);
    }
  }

  return (
    <div className={`app-shell ${dark ? 'dark' : ''}`}>

      <header className="topbar">
        <a className="brand" href="#top" aria-label="LinguaBridge home">
          <span className="brand-mark">
            <Languages size={21} />
          </span>

          <span>
            Lingua<span className="brand-accent">Bridge</span>
            <small>LANGUAGE WITHOUT LIMITS</small>
          </span>
        </a>

        <nav className="nav-links">
          <a href="#translator">Translator</a>
          <a href="#dictionary">Dictionary</a>
          <a href="#history">History</a>
        </nav>

        <button
          className="icon-button theme-toggle"
          onClick={() => setDark(!dark)}
          aria-label="Toggle theme"
        >
          {dark ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </header>

      <main id="top">

        <section className="hero">
          <div className="eyebrow">
            <Sparkles size={14} />
            A COMMUNITY-MINDED LANGUAGE WORKSPACE
          </div>

          <h1>
            Words connect us.
            <br />
            <span>Language shouldn't divide us.</span>
          </h1>

          <p>
            Translate ideas, explore meanings, and make every conversation
            a little more accessible.
          </p>
        </section>

        <section className="translator-card" id="translator">

          <div className="card-heading">
            <div>
              <span className="section-kicker">TRANSLATION STUDIO</span>
              <h2>What would you like to say?</h2>
            </div>

            <span className="live-pill">
              <i />
              Ready to translate
            </span>
          </div>

          <div className="language-bar">

            <label className="language-select">
              <span>FROM</span>

              <select
                value={sourceLang}
                onChange={e => setSourceLang(e.target.value)}
              >
                {LANGUAGES.map(l => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>

              <ChevronDown size={15} />
            </label>

            <button
              className="swap-button"
              onClick={swapLanguages}
              disabled={sourceLang === 'auto'}
              aria-label="Swap languages"
            >
              <ArrowLeftRight size={18} />
            </button>

            <label className="language-select">
              <span>TO</span>

              <select
                value={targetLang}
                onChange={e => setTargetLang(e.target.value)}
              >
                {LANGUAGES.filter(l => l.code !== 'auto').map(l => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>

              <ChevronDown size={15} />
            </label>

          </div>

          <div className="translation-grid">

            <div className="text-panel">
              <div className="panel-label">{sourceName}</div>

              <textarea
                value={sourceText}
                onChange={e => setSourceText(e.target.value)}
                maxLength={4500}
                placeholder="Type or paste your text here..."
                aria-label="Text to translate"
              />

              <div className="panel-footer">
                <span>{sourceText.length} / 4500</span>

                <button
                  className="text-action"
                  onClick={() => {
                    setSourceText('');
                    setError('');
                  }}
                >
                  <X size={14} />
                  Clear
                </button>
              </div>
            </div>

            <div className="text-panel output-panel">
              <div className="panel-label">{targetName}</div>

              <div className={`output-text ${translatedText ? 'has-result' : ''}`}>
                {busy ? (
                  <div className="loading-state">
                    <LoaderCircle className="spin" size={22} />
                    Translating your text...
                  </div>
                ) : (
                  translatedText || (
                    <span className="placeholder">
                      Your translation will appear here...
                    </span>
                  )
                )}
              </div>

              <div className="panel-footer">
                <span>{translatedText.length} characters</span>

                <button
                  className="text-action"
                  onClick={copyTranslation}
                  disabled={!translatedText}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

          </div>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <div className="translate-actions">
            <span className="privacy-note">
              Your text is sent to the translation provider to process your request.
            </span>

            <button
              className="primary-button"
              onClick={translate}
              disabled={busy}
            >
              {busy ? (
                <LoaderCircle className="spin" size={17} />
              ) : (
                <Languages size={17} />
              )}

              {busy ? 'Translating' : 'Translate text'}
            </button>
          </div>

        </section>

        <section className="lower-grid">

          <section className="utility-card" id="dictionary">

            <div className="utility-heading">
              <div className="utility-icon">
                <BookOpen size={19} />
              </div>

              <div>
                <span className="section-kicker">WORD EXPLORER</span>
                <h3>English dictionary</h3>
              </div>
            </div>

            <p className="utility-description">
              Look up a word and discover its meaning.
            </p>

            <form className="search-form" onSubmit={lookupWord}>
              <input
                value={word}
                onChange={e => setWord(e.target.value)}
                placeholder="Try a word, e.g. curious"
                aria-label="Dictionary word"
              />

              <button
                type="submit"
                disabled={dictionaryBusy}
                aria-label="Search dictionary"
              >
                {dictionaryBusy ? (
                  <LoaderCircle className="spin" size={18} />
                ) : (
                  <Search size={18} />
                )}
              </button>
            </form>

            {dictionaryError && (
              <p className="error-message">{dictionaryError}</p>
            )}

            {definition && (
              <div className="definition-box">{definition}</div>
            )}

          </section>

          <section className="utility-card" id="history">

            <div className="utility-heading">
              <div className="utility-icon">
                <Clock3 size={19} />
              </div>

              <div>
                <span className="section-kicker">YOUR RECENT WORK</span>
                <h3>Translation history</h3>
              </div>
            </div>

            {history.length ? (
              <div className="history-list">
                {history.slice(0, 4).map(item => (
                  <button
                    className="history-item"
                    key={item.id}
                    onClick={() => {
                      setSourceLang(item.from);
                      setTargetLang(item.to);
                      setSourceText(item.input);
                      setTranslatedText(item.output);
                      setError('');
                    }}
                  >
                    <span className="history-languages">
                      {LANGUAGES.find(l => l.code === item.from)?.name || item.from}
                      <span>→</span>
                      {LANGUAGES.find(l => l.code === item.to)?.name || item.to}
                    </span>

                    <span className="history-preview">
                      {item.input}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-history">
                Your recent translations will show up here.
              </div>
            )}

          </section>

        </section>

        <section className="mission-strip">

          <div className="mission-symbol">
            <Languages size={22} />
          </div>

          <div>
            <strong>Built for everyone, improved by everyone.</strong>

            <p>
              LinguaBridge is an open-source project.
              Contributions, ideas, and language support are welcome.
            </p>
          </div>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
          >
            Explore GitHub ↗
          </a>

        </section>

      </main>

      <footer>
        <span>© {new Date().getFullYear()} LinguaBridge</span>
        <span>Made for a more connected world.</span>

        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
        >
          Open-source project
        </a>
      </footer>

    </div>
  );
}
