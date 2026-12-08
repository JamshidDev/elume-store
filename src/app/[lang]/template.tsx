// Har navigatsiyada qayta mount bo'ladi — sahifa yumshoq paydo bo'lishi uchun.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>
}
