// Kalit so'zlar bazasi: Google va Yandex qidiruv takliflaridan (odamlar real yozadigan so'rovlar).
// Ishga tushirish: npm run keywords → content/keywords/keywords.json
import fs from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const OUT = path.join(ROOT, 'content/keywords/keywords.json')

// Turkum → boshlang'ich so'zlar (uz lotin, uz kirill va ru) hamda tegishlilik ildizlari.
const SEEDS = {
  'qayishlar-va-osma-kamarlar': {
    uz: ['erkaklar kamari', 'kamar erkaklar', 'remen', 'qayish', 'charm kamar', 'avtomatik kamar', 'osma kamar', 'podtyajki', 'bolalar kamari', 'maktab kamari'],
    ru: ['ремень мужской', 'мужской ремень', 'ремень кожаный', 'ремень автомат', 'подтяжки мужские', 'подтяжки для брюк', 'ремень детский', 'ремень школьный', 'ремень ташкент'],
    roots: ['kamar', 'remen', 'qayish', 'podtyaj', 'ремен', 'ремн', 'подтяж', 'пояс'],
  },
  'romolchalar-va-sharflar': {
    uz: ['sharf', 'erkaklar sharfi', 'sharf erkaklar', 'qishki sharf', 'sharf sovga'],
    ru: ['шарф мужской', 'мужской шарф', 'шарф зимний', 'шарф унисекс', 'шарф кашемир', 'шарф ташкент'],
    roots: ['sharf', 'шарф', 'платок', 'romol'],
  },
  'qolqoplar-va-varejkalar': {
    uz: ['qolqop', 'erkaklar qolqopi', 'qishki qolqop', 'charm qolqop', 'sensorli qolqop'],
    ru: ['перчатки мужские', 'мужские перчатки', 'перчатки зимние', 'перчатки кожаные', 'перчатки сенсорные', 'перчатки ташкент'],
    roots: ['qolqop', 'qo‘lqop', 'qoʻlqop', 'перчат', 'варежк'],
  },
  'bosh-kiyimlar': {
    uz: ['shapka', 'qishki shapka', 'erkaklar shapkasi', 'bini shapka', 'qalpoq'],
    ru: ['шапка мужская', 'мужская шапка', 'шапка зимняя', 'шапка бини', 'шапка и шарф', 'шапка ташкент'],
    roots: ['shapka', 'qalpoq', 'bini', 'шапк', 'бини'],
  },
  'sovga-oramlari-otkritkalar': {
    uz: ['sovga', 'erkaklarga sovga', 'sovga toplami', 'sovga paketi', 'sovga erkakka', 'dadamga sovga'],
    ru: ['подарок мужчине', 'подарочный набор мужской', 'подарок для мужчины', 'подарочный пакет', 'подарок папе', 'подарок парню'],
    roots: ['sovg', 'sovga', 'paket', 'toplam', 'подар', 'пакет', 'набор'],
  },
}
// Raqobatchi do'konlar va keraksiz so'zlar — bazaga kirmaydi.
const STOP = new RegExp(
  [
    'wildberries|вайлдберр|\\bwb\\b|ozon|озон|aliexpress|алиэкспресс|lamoda|ламода|авито|avito|olx|барбери|burberry|gucci|гуччи|louis|hermes|эрмес',
    'своими руками|спицами|крючком|схем|выкройк|рисунок|раскраск|скачать|видео|фото|картинк|rasmlari|мем|фильм|kino|aktyor|serial|сериал|uzbek tilida|in english|перевод|tarjima',
    'osman|arsenal|ovqat|boks|бокс|steril|стериль|медицин|хозяйств|рабоч|строител|вратар|velosiped|вело|мото|тактическ|армейск',
    'выпускник|магистр|qizlar|девоч|женск|ayollar uchun|сантехн|ремень безопасности|ремень грм|генератор|приводн|ремни грм',
    '(^| )это( |$)|что значит|\\d{4}|taqdir|mitti|songi sovga|на \\d+ лет|годовщин|год отношений',
    'shtraf|meaning|jang|qismlari|sonlari|soni\\b|vpn|live|\\bhat\\b|ortoped|защитн|вкпо|ushanka|орash|orash|usullari|paxta|bolalar uchun qolqop|qolqop bolalar|калашников|автомата|shapkacha|femra|oynash|dylan|съедоб|косметик|ушанк|для бритья|алкогол|виски|коньяк',
  ].join('|'),
  'i',
)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function google(q, hl) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=${hl}&gl=uz&q=${encodeURIComponent(q)}`
  try {
    const j = await (await fetch(url, { signal: AbortSignal.timeout(8000) })).json()
    return j[1] || []
  } catch {
    return []
  }
}

async function yandex(q) {
  const url = `https://suggest.yandex.ru/suggest-ff.cgi?part=${encodeURIComponent(q)}&uil=ru&lr=10335`
  try {
    const j = await (await fetch(url, { signal: AbortSignal.timeout(8000) })).json()
    return j[1] || []
  } catch {
    return []
  }
}

const clean = (s) => s.toLowerCase().replace(/[ʻʼ’‘`']/g, '').replace(/\s+/g, ' ').trim()

async function collect(seeds, lang, roots) {
  const found = new Map()
  const add = (q, src, w) => {
    const k = clean(q)
    if (k.length < 3 || k.split(' ').length > 7 || STOP.test(k)) return
    if (!roots.some((r) => k.includes(clean(r)))) return
    // O'zbek ro'yxatida kirill — ru ro'yxatida baribir bor.
    if (lang === 'uz' && /[а-я]/.test(k)) return
    // Bir so'zli imlo xatolari (sharfan, sovgaz) — faqat seed bo'lsa qoladi.
    if (!k.includes(' ') && src !== 'seed' && !roots.some((r) => k === clean(r) || k === clean(r) + 'lar')) return
    const cur = found.get(k) || { q: k, score: 0, src: new Set() }
    cur.score += w
    cur.src.add(src)
    found.set(k, cur)
  }
  for (const seed of seeds) {
    add(seed, 'seed', 1)
    const [g, y] = await Promise.all([google(seed, lang), yandex(seed)])
    // Ro'yxatdagi o'rni: birinchi takliflar ko'proq qidiriladi.
    g.forEach((q, i) => add(q, 'google', 10 - i))
    y.forEach((q, i) => add(q, 'yandex', 10 - i))
    await sleep(350)
  }
  return [...found.values()]
    .map((x) => ({ q: x.q, score: x.score, src: [...x.src] }))
    .sort((a, b) => b.score - a.score)
}

const out = { updatedAt: new Date().toISOString().slice(0, 10), categories: {} }
for (const [slug, s] of Object.entries(SEEDS)) {
  const uz = await collect(s.uz, 'uz', s.roots)
  const ru = await collect(s.ru, 'ru', s.roots)
  out.categories[slug] = { uz: uz.slice(0, 40), ru: ru.slice(0, 40) }
  console.log(`  ✓ ${slug}: uz ${uz.length}, ru ${ru.length}`)
}
await fs.mkdir(path.dirname(OUT), { recursive: true })
await fs.writeFile(OUT, JSON.stringify(out, null, 2))
console.log('Tayyor:', path.relative(ROOT, OUT))
