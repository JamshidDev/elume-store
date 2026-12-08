// Uzum'dagi do'kon mahsulotlarini (uz + ru) content/catalog va public/images/products ga sinxronlaydi.
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const SHOP = process.env.UZUM_SHOP || 'elume'
const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'content/catalog')
const IMG_DIR = path.join(ROOT, 'public/images/products')
// Rasmlarni qayta yuklash uchun: FORCE_IMAGES=1 npm run sync
const FORCE_IMAGES = process.env.FORCE_IMAGES === '1'
const MAX_IMAGES = 12
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

const jar = new Map()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Uzum mehmon cookie'sini redirect zanjiri orqali beradi — shuning uchun qo'lda kuzatamiz.
async function get(url, hops = 0) {
  const res = await fetch(url, {
    redirect: 'manual',
    headers: {
      'user-agent': UA,
      'accept-language': 'uz,ru;q=0.8',
      cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; '),
    },
  })
  for (const c of res.headers.getSetCookie()) {
    const kv = c.split(';')[0]
    const i = kv.indexOf('=')
    jar.set(kv.slice(0, i).trim(), kv.slice(i + 1))
  }
  if (res.status >= 300 && res.status < 400 && hops < 8) {
    return get(new URL(res.headers.get('location'), url).href, hops + 1)
  }
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res
}

const getText = async (url) => (await get(url)).text()

function parseLd(html) {
  const nodes = []
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1])
      nodes.push(...(j['@graph'] || [j]))
    } catch {}
  }
  const group = nodes.find((n) => n['@type'] === 'ProductGroup') || nodes.find((n) => n['@type'] === 'Product')
  const crumbs = nodes.find((n) => n['@type'] === 'BreadcrumbList')
  return { group, crumbs }
}

const crumbNames = (crumbs) => (crumbs?.itemListElement || []).map((x) => x.name || x.item?.name).filter(Boolean)

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[ʻʼ‘’'`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const shortSlug = (title) => slugify(title).split('-').filter(Boolean).slice(0, 7).join('-')

const imageKey = (url) => url?.match(/images\.uzum\.uz\/([a-z0-9]+)\//)?.[1]

const variantLabel = (groupName, name) =>
  name && groupName && name.startsWith(groupName) ? name.slice(groupName.length).trim() : ''

// Tavsifdagi ortiqcha bo'shliqlarni tozalaydi, paragraf/ro'yxat ko'rinishini saqlaydi.
const cleanText = (s = '') =>
  s
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*•\s*/g, '\n• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

async function listShopProducts() {
  const ids = new Map()
  for (let page = 1; page <= 20; page++) {
    const html = await getText(`https://uzum.uz/uz/shop/${SHOP}?currentPage=${page}`)
    const before = ids.size
    for (const m of html.matchAll(/\/uz\/product\/([a-z0-9-]+)-(\d+)/g)) {
      if (!ids.has(m[2])) ids.set(m[2], m[1])
    }
    console.log(`  sahifa ${page}: +${ids.size - before}`)
    if (ids.size === before) break
    await sleep(400)
  }
  return ids
}

async function downloadImage(key, dir, name) {
  const file = path.join(dir, `${name}.webp`)
  if (!FORCE_IMAGES) try {
    const meta = await sharp(file).metadata()
    return { file, width: meta.width, height: meta.height }
  } catch {}
  const res = await get(`https://images.uzum.uz/${key}/original.jpg`)
  const buf = Buffer.from(await res.arrayBuffer())
  const img = sharp(buf)
  const meta = await img.metadata()
  const shrink = (meta.width || 0) > 1500 || (meta.height || 0) > 2000
  // Yuqori sifat: Next.js yana siqadi, shuning uchun manba deyarli yo'qotishsiz saqlanadi.
  const out = await (shrink ? img.resize({ width: 1500, height: 2000, fit: 'inside' }).sharpen({ sigma: 0.6 }) : img)
    .webp({ quality: 92, smartSubsample: true, effort: 5 })
    .toFile(file)
  return { file, width: out.width, height: out.height }
}

async function syncProduct(id, uzumSlug) {
  const uzHtml = await getText(`https://uzum.uz/uz/product/${uzumSlug}-${id}`)
  // Uzum tavsiyalari ham ro'yxatga tushadi — faqat o'z do'konimiz mahsulotlarini olamiz.
  if (!uzHtml.includes(`href="/uz/shop/${SHOP}" class="seller-container"`)) return null
  const uz = parseLd(uzHtml)
  if (!uz.group?.name) return null
  await sleep(300)
  const ru = parseLd(await getText(`https://uzum.uz/ru/product/${uzumSlug}-${id}`))

  const slug = shortSlug(uz.group.name)
  const uzVariants = uz.group.hasVariant || [uz.group]
  const ruVariants = ru.group?.hasVariant || []

  const keys = []
  const add = (u) => {
    const k = imageKey(u)
    if (k && !keys.includes(k)) keys.push(k)
  }
  ;[].concat(uz.group.image || []).forEach(add)
  uzVariants.forEach((v) => [].concat(v.image || []).forEach(add))

  const dir = path.join(IMG_DIR, id)
  await fs.mkdir(dir, { recursive: true })
  const images = []
  const byKey = {}
  for (const [i, key] of keys.slice(0, MAX_IMAGES).entries()) {
    try {
      const img = await downloadImage(key, dir, `${slug}-${i + 1}`)
      const src = `/images/products/${id}/${path.basename(img.file)}`
      images.push({ src, width: img.width, height: img.height })
      byKey[key] = src
    } catch (e) {
      console.warn(`    rasm o'tkazildi ${key}: ${e.message}`)
    }
  }

  const variants = uzVariants.map((v, i) => {
    const r = ruVariants.find((x) => String(x.sku) === String(v.sku)) || ruVariants[i]
    const color = (v.additionalProperty || []).find((p) => /rang|цвет|color/i.test(p.name))?.value
    return {
      sku: String(v.sku || ''),
      label: {
        uz: variantLabel(uz.group.name, v.name),
        ru: variantLabel(ru.group?.name, r?.name),
      },
      price: Number(v.offers?.price) || null,
      inStock: /InStock/.test(v.offers?.availability || ''),
      color: color && /^#[0-9a-f]{6}$/i.test(color) ? color : undefined,
      image: byKey[imageKey([].concat(v.image || [])[0])] || (i === 0 ? images[0]?.src : undefined),
    }
  })

  const prices = variants.map((v) => v.price).filter(Boolean)
  // Standart variant: sahifadagi joriy narx va eng ko'p uchraydigan skuId (Uzum kartochkasidagi kabi).
  const shownPrice = Number(
    uzHtml.match(/data-test-id="text__product-price"[\s\S]{0,240}?>([\d\s\u00a0]+)</)?.[1]?.replace(/\D/g, ''),
  )
  const skuFreq = {}
  for (const m of uzHtml.matchAll(/skuId=(\d+)/g)) skuFreq[m[1]] = (skuFreq[m[1]] || 0) + 1
  const bySku = variants.find((v) => v.sku === Object.entries(skuFreq).sort((a, b) => b[1] - a[1])[0]?.[0])
  const def =
    (bySku && (!shownPrice || bySku.price === shownPrice) ? bySku : null) ||
    variants.find((v) => v.price === shownPrice) ||
    variants.find((v) => v.inStock) ||
    variants[0]
  const oldPrice = Number(
    uzHtml.match(/data-test-id="text__product-old-price"[\s\S]{0,200}?>([\d\s ]+)</)?.[1]?.replace(/\D/g, ''),
  )
  const orders = uzHtml.match(/data-test-id="text__product-orders"[^>]*>(?:<!--\[-->)?([^<]+)</)?.[1]?.match(/\d+\+?/)?.[0]
  const uzCrumbs = crumbNames(uz.crumbs)
  const ruCrumbs = crumbNames(ru.crumbs)
  const catUz = uzCrumbs.at(-2) || uzCrumbs.at(-1) || 'Boshqa'
  const catRu = ruCrumbs.at(-2) || ruCrumbs.at(-1) || catUz

  return {
    id,
    slug,
    uzumSlug,
    title: { uz: uz.group.name, ru: ru.group?.name || uz.group.name },
    description: { uz: cleanText(uz.group.description), ru: cleanText(ru.group?.description || uz.group.description) },
    category: { slug: slugify(catUz), name: { uz: catUz, ru: catRu } },
    defaultSku: def?.sku || null,
    price: def?.price || (prices.length ? Math.min(...prices) : 0),
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
    oldPrice: def?.price && oldPrice > def.price ? oldPrice : null,
    orders: orders || null,
    rating: uz.group.aggregateRating?.ratingValue ?? null,
    reviewsCount: uz.group.aggregateRating?.reviewCount ?? 0,
    inStock: variants.some((v) => v.inStock),
    images,
    variants,
    updatedAt: new Date().toISOString(),
  }
}

async function main() {
  console.log(`Uzum do'koni: ${SHOP}`)
  const list = await listShopProducts()
  console.log(`Nomzodlar: ${list.size}`)
  const products = []
  for (const [id, uzumSlug] of list) {
    try {
      const p = await syncProduct(id, uzumSlug)
      if (p) {
        products.push(p)
        console.log(`  ✓ ${id} ${p.title.uz.slice(0, 60)} (${p.images.length} rasm)`)
      }
    } catch (e) {
      console.warn(`  ✗ ${id}: ${e.message}`)
    }
    await sleep(400)
  }
  if (!products.length) throw new Error("Hech qanday mahsulot topilmadi — eski katalog saqlab qolindi.")

  const categories = Object.values(
    products.reduce((acc, p) => {
      acc[p.category.slug] ??= { ...p.category, count: 0 }
      acc[p.category.slug].count++
      return acc
    }, {}),
  ).sort((a, b) => b.count - a.count)

  await fs.mkdir(OUT_DIR, { recursive: true })
  await fs.writeFile(path.join(OUT_DIR, 'products.json'), JSON.stringify(products, null, 2) + '\n')
  await fs.writeFile(path.join(OUT_DIR, 'categories.json'), JSON.stringify(categories, null, 2) + '\n')
  console.log(`Tayyor: ${products.length} mahsulot, ${categories.length} kategoriya.`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
