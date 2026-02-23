import sumerianLexiconData from './sumerianLexicon.json'

const sumerianLexicon = {
  i: { word: 'ĝeš', gloss: 'I / me' },
  want: { word: 'ga-še', gloss: 'want / desire' },
  to: { word: 'ana', gloss: 'to / for' },
  own: { word: 'sahar', gloss: 'possess / own' },
  the: { word: 'šu', gloss: 'the (marker)' },
  world: { word: 'ki', gloss: 'earth / world' },
}

const lexiconIndex = new Map()

const phraseOverrides = {
  'king of the world': {
    transliteration: 'lugal ki-en-gi',
    gloss: 'king of the world (polytranslator)'
  },
  'the barley has not yet got ripe': {
    transliteration: '𒁹𒉡𒀭𒊏𒉡 𒀭𒊏𒉡 𒉡𒀭𒊏𒉡 𒀭𒊏𒉡𒀭𒊏𒉡',
    gloss: 'polytranslator output'
  },
}

const englishGlossary = {
  king: { word: 'lugal', gloss: 'king' },
  world: { word: 'ki-en-gi', gloss: 'world / land of Sumer' },
  barley: { word: 'še', gloss: 'barley' },
}

const buildLexiconIndex = () => {
  if (lexiconIndex.size > 0) return
  Object.entries(sumerianLexiconData).forEach(([lemma, definition]) => {
    const normalizedDefinition = definition.toLowerCase()
    const keywords = normalizedDefinition
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2)

    keywords.forEach((keyword) => {
      if (!lexiconIndex.has(keyword)) {
        lexiconIndex.set(keyword, { word: lemma, gloss: definition })
      }
    })
  })
}

const phoneticMap = {
  a: 'a',
  b: 'ba',
  c: 'ka',
  d: 'da',
  e: 'e',
  f: 'fa',
  g: 'ga',
  h: 'ha',
  i: 'i',
  j: 'ja',
  k: 'ka',
  l: 'la',
  m: 'ma',
  n: 'na',
  o: 'u',
  p: 'pa',
  q: 'qa',
  r: 'ra',
  s: 'sa',
  t: 'ta',
  u: 'u',
  v: 'va',
  w: 'wa',
  x: 'ksa',
  y: 'ya',
  z: 'za',
}

const cuneiformSigns = {
  a: '𒀀',
  ba: '𒁀',
  da: '𒁕',
  e: '𒂊',
  fa: '𒄩',
  ga: '𒂵',
  ha: '𒄩',
  i: '𒄿',
  ja: '𒃻',
  ka: '𒅗',
  la: '𒆷',
  ma: '𒈠',
  na: '𒈾',
  pa: '𒉺',
  qa: '𒋡',
  ra: '𒊏',
  sa: '𒊓',
  ta: '𒋫',
  u: '𒌋',
  va: '𒉿',
  wa: '𒉿',
  ya: '𒅀',
  za: '𒍝',
  ksa: '𒍣',
  geš: '𒄑',
  'ga-še': '𒂵𒊺',
  ana: '𒀀𒈾',
  sahar: '𒊓𒄩𒊏',
  šu: '𒋗',
  ki: '𒆠',
}

const normalize = (text) => text.toLowerCase().replace(/[^a-z\s]/g, '').trim()

export const transliteratePhrase = (input) => {
  const normalized = normalize(input)
  if (phraseOverrides[normalized]) {
    const override = phraseOverrides[normalized]
    return {
      mode: 'override',
      tokens: [
        {
          source: normalized,
          transliteration: override.transliteration,
          gloss: override.gloss,
          type: 'override',
        },
      ],
    }
  }
  const words = normalized.split(/\s+/).filter(Boolean)
  buildLexiconIndex()
  const lexiconHits = words.map((word) => {
    if (englishGlossary[word]) {
      return {
        source: word,
        transliteration: englishGlossary[word].word,
        gloss: englishGlossary[word].gloss,
        type: 'glossary',
      }
    }
    const entry = sumerianLexicon[word]
    if (entry) {
      return {
        source: word,
        transliteration: entry.word,
        gloss: entry.gloss,
        type: 'lexicon',
      }
    }
    const lexiconMatch = lexiconIndex.get(word)
    if (!lexiconMatch) return null
    return {
      source: word,
      transliteration: lexiconMatch.word,
      gloss: lexiconMatch.gloss,
      type: 'lexicon',
    }
  })

  const hasLexicon = lexiconHits.some(Boolean)
  if (!hasLexicon) {
    return {
      mode: 'phonetic',
      tokens: phoneticSpell(normalized),
    }
  }

  return {
    mode: 'lexicon',
    tokens: lexiconHits.filter(Boolean),
  }
}

export const phoneticSpell = (input) => {
  const normalized = normalize(input)
  const letters = normalized.replace(/\s+/g, '').split('')
  return letters.map((letter) => {
    const syllable = phoneticMap[letter] || letter
    return {
      source: letter,
      transliteration: syllable,
      gloss: 'phonetic',
      type: 'phonetic',
    }
  })
}

export const toCuneiform = (transliteration) => {
  if (!transliteration) return ''
  const key = transliteration.toLowerCase()
  if (cuneiformSigns[key]) return cuneiformSigns[key]

  return key
    .split(/[-\s]/)
    .map((syllable) => cuneiformSigns[syllable] || syllable)
    .join('')
}

export const buildCuneiformTable = (tokens) =>
  tokens.map((token) => ({
    ...token,
    sign: toCuneiform(token.transliteration),
  }))

export { sumerianLexicon, phoneticMap, cuneiformSigns }