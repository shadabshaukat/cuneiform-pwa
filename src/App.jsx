import { useMemo, useState } from 'react'
import './App.css'
import TabletPreview from './components/TabletPreview'
import { buildCuneiformTable, phoneticSpell, transliteratePhrase } from './data/cuneiformMapping'

const examplePhrases = ['I want to own the world', 'Shadab', 'Dumuzi']

function App() {
  const [input, setInput] = useState('I want to own the world')
  const [forcePhonetic, setForcePhonetic] = useState(false)

  const result = useMemo(() => {
    if (!input.trim()) return { mode: 'lexicon', tokens: [] }
    if (forcePhonetic) return { mode: 'phonetic', tokens: phoneticSpell(input) }
    return transliteratePhrase(input)
  }, [input, forcePhonetic])

  const tokensWithSigns = useMemo(
    () => buildCuneiformTable(result.tokens),
    [result.tokens],
  )

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="hero__eyebrow">Cuneiform Tablet Maker</p>
          <h1>Write English, see a Sumerian-inspired cuneiform tablet.</h1>
          <p className="hero__subtitle">
            Phrases are matched against a small demo lexicon. Names or unknown words are spelled
            phonetically into syllables to approximate cuneiform sounds.
          </p>
        </div>
        <div className="hero__panel">
          <label className="input-label" htmlFor="phrase-input">
            Enter a phrase or name
          </label>
          <textarea
            id="phrase-input"
            rows={3}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type an English phrase or a name..."
          />
          <div className="controls">
            <label className="toggle">
              <input
                type="checkbox"
                checked={forcePhonetic}
                onChange={(event) => setForcePhonetic(event.target.checked)}
              />
              <span>Force phonetic spelling (names)</span>
            </label>
            <div className="controls__examples">
              {examplePhrases.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  className="ghost"
                  onClick={() => setInput(phrase)}
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="content">
        <section className="panel">
          <h2>Transliteration</h2>
          <p className="panel__subtitle">
            Mode: <strong>{result.mode === 'lexicon' ? 'Sumerian lexicon' : 'Phonetic spelling'}</strong>
          </p>
          {tokensWithSigns.length === 0 ? (
            <p className="muted">Enter a phrase to see the transliteration.</p>
          ) : (
            <div className="token-list">
              {tokensWithSigns.map((token, index) => (
                <div className="token" key={`${token.transliteration}-${index}`}>
                  <div>
                    <p className="token__source">{token.source}</p>
                    <p className="token__transliteration">{token.transliteration}</p>
                    <p className="token__gloss">{token.gloss}</p>
                  </div>
                  <span className="token__sign">{token.sign}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel tablet-panel">
          <h2>Tablet Preview</h2>
          <TabletPreview tokens={tokensWithSigns} />
        </section>
      </main>
    </div>
  )
}

export default App
