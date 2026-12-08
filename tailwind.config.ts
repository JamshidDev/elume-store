import type { Config } from 'tailwindcss'

const rgb = (v: string) => `rgb(var(${v}) / <alpha-value>)`

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '12px', md: '16px' }, screens: { '2xl': '1280px' } },
    extend: {
      colors: {
        brand: { DEFAULT: rgb('--brand'), hover: rgb('--brand-hover'), deep: rgb('--brand-deep'), soft: rgb('--brand-soft') },
        gold: { DEFAULT: rgb('--gold'), dark: rgb('--gold-dark'), soft: rgb('--gold-soft') },
        ink: { DEFAULT: rgb('--ink'), 2: rgb('--ink-2'), 3: rgb('--ink-3') },
        line: rgb('--line'),
        surface: rgb('--surface'),
        sale: rgb('--sale'),
        star: rgb('--star'),
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      fontSize: {
        '2xs': ['11px', '16px'],
        xs: ['12px', '16px'],
        sm: ['14px', '18px'],
      },
      keyframes: {
        // Faqat opacity: transform fixed elementlarni (pastki panel, filtr oynasi) sahifaga bog'lab qo'yadi.
        'page-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'fade-out': { from: { opacity: '1' }, to: { opacity: '0' } },
        'sheet-in': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'sheet-out': { from: { transform: 'none' }, to: { transform: 'translateY(100%)' } },
        'drop-in': { from: { opacity: '0', transform: 'translateY(-6px) scale(0.98)' }, to: { opacity: '1', transform: 'none' } },
        'bar-in': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        pop: { '0%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.18)' }, '100%': { transform: 'scale(1)' } },
      },
      animation: {
        'page-in': 'page-in 240ms ease-out backwards',
        'fade-in': 'fade-in 200ms ease-out both',
        'fade-out': 'fade-out 200ms ease-in both',
        'sheet-in': 'sheet-in 320ms cubic-bezier(0.32, 0.72, 0, 1) both',
        'sheet-out': 'sheet-out 220ms cubic-bezier(0.4, 0, 1, 1) both',
        'drop-in': 'drop-in 180ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'bar-in': 'bar-in 360ms cubic-bezier(0.22, 1, 0.36, 1) 150ms both',
        pop: 'pop 320ms ease-out',
      },
      boxShadow: {
        bar: '0 -4px 16px rgb(0 0 0 / 0.06)',
        card: '0 4px 16px rgb(0 0 0 / 0.08)',
      },
    },
  },
  plugins: [],
}

export default config
