import 'server-only'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export type ClickInfo = {
  title: string
  variant?: string
  price: number
  pageUrl: string
  uzumUrl: string
  from: string
  source: string
  landing: string
  device: string
  city?: string
}

export function formatClick(c: ClickInfo) {
  const time = new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short' })
  return [
    '🛒 <b>Sotib olish bosildi</b>',
    `📦 <a href="${esc(c.pageUrl)}">${esc(c.title)}</a>`,
    c.variant ? `🎨 Variant: ${esc(c.variant)}` : '',
    `💰 ${c.price.toLocaleString('ru-RU').replace(/ /g, ' ')} so‘m`,
    `🌐 Manba: ${esc(c.source)}`,
    `🛬 Birinchi sahifa: ${esc(c.landing)}`,
    `📍 Tugma: ${esc(c.from)}`,
    `📱 ${esc(c.device)}${c.city ? ` · 🏙 ${esc(c.city)}` : ''}`,
    `🕒 ${time}`,
    `🔗 <a href="${esc(c.uzumUrl)}">Uzum'da ochish</a>`,
  ]
    .filter(Boolean)
    .join('\n')
}

// Telegram javobini uzoq kutmaymiz — foydalanuvchi yo'naltirishi sekinlashmasin.
export async function sendTelegram(html: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) return
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: html, parse_mode: 'HTML', disable_web_page_preview: true }),
      signal: AbortSignal.timeout(1500),
    })
  } catch (e) {
    console.error('telegram', e)
  }
}
