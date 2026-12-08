// Qidiruv: kirill→lotin, apostrof, qo'shimchalar va 1-2 harf xatoga chidamli moslash (client + server).

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l',
  м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h',
}

export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[а-яёўқғҳ]/g, (c) => CYR[c] ?? c)
    .replace(/[ʻʼ‘’'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const SUFFIXES = ['larning', 'larni', 'larga', 'larda', 'lari', 'lar', 'ning', 'dan', 'ni', 'ga', 'da', 'iy', 'yy', 'iy', 'oy', 'ey', 'ov', 'ie', 'ye', 'aya', 'ya', 'i', 'a', 'y', 'e']

export function stem(w: string) {
  for (const s of SUFFIXES) if (w.length - s.length >= 4 && w.endsWith(s)) return w.slice(0, -s.length)
  return w
}

function lev(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, cur[j])
    }
    if (best > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

// So'z mosligi: 3 — aniq boshlanish, 2 — xato bilan (faqat asosiy matnda), 0 — mos emas.
function wordScore(q: string, words: string[], fuzzy: boolean) {
  const s = stem(q)
  let score = 0
  for (const w of words) {
    if (w.startsWith(s) || (s.length >= 3 && stem(w) === s)) return 3
    if (!fuzzy || s.length < 4 || w[0] !== s[0]) continue
    const ws = stem(w)
    const tol = s.length >= 8 ? 2 : 1
    if (Math.abs(ws.length - s.length) <= tol && lev(s, ws, tol) <= tol) score = 2
    else if (s.length >= 5 && lev(s, w.slice(0, s.length), 1) <= 1) score = 2
  }
  return score
}

export type Searchable = { primary: string; secondary: string }

// Natija: 0 — mos emas; katta son — yaxshiroq. Hamma so'z topilishi shart.
export function scoreItem(query: string, item: Searchable, mode: 'and' | 'or' = 'and') {
  const tokens = normalize(query).split(' ').filter(Boolean)
  if (!tokens.length) return 1
  const primary = item.primary.split(' ')
  const secondary = item.secondary.split(' ')
  let total = 0
  for (const t of tokens) {
    const p = wordScore(t, primary, true)
    const s = p ? 0 : wordScore(t, secondary, false)
    const sc = p ? p * 2 : s
    if (!sc && mode === 'and') return 0
    total += sc
  }
  return total
}

export function search<T extends Searchable>(query: string, items: T[]) {
  const rank = (mode: 'and' | 'or') =>
    items
      .map((it) => ({ it, s: scoreItem(query, it, mode) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.it)
  const strict = rank('and')
  return strict.length || !query.trim() ? { items: strict, fuzzy: false } : { items: rank('or'), fuzzy: true }
}
