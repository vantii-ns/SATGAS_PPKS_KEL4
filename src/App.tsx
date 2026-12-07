import { FormEvent, ReactNode, useEffect, useState } from "react"
import {
  ApiError,
  ArtikelPanduan,
  FormOptionsData,
  getFormOptions,
  LokasiKampus,
  kirimLaporan as kirimLaporanApi,
} from "./services/api"
import type { LaporanPayload } from "./services/api"

type IconName = "home" | "file" | "message" | "book" | "map" | "shield" | "plus" | "arrow" | "clock" | "check" | "lock" | "heart" | "scale" | "bot" | "bell" | "help" | "chevron" | "search" | "send" | "upload" | "user" | "calendar" | "close"
type IconProps = {
  name: IconName
  size?: number
}
const paths: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10M9 20v-6h6v6" />
    </>
  ),
  file: (
    <>
      <path d="M6 2h8l4 4v16H6z" />
      <path d="M14 2v5h5M9 12h6M9 16h6" />
    </>
  ),
  message: (
    <>
      <path d="M20 15a4 4 0 0 1-4 4H8l-5 3 1.5-5A8 8 0 1 1 20 15Z" />
      <path d="M8 10h8M8 14h5" />
    </>
  ),
  book: (
    <>
      <path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3Z" />
      <path d="M7 4v16M18 7h2v13H7" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
      <path d="M9 3v15M15 6v15" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" />
      <path d="m9 12 2 2 4-5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="m14 7 5 5-5 5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6l4 2" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
  ),
  scale: (
    <>
      <path d="M12 3v18M5 6h14M6 6l-3 6h6L6 6ZM18 6l-3 6h6l-3-6ZM7 21h10" />
    </>
  ),
  bot: (
    <>
      <rect x="4" y="7" width="16" height="13" rx="3" />
      <path d="M12 3v4M9 13h.01M15 13h.01M8 17h8" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.8 9a2.3 2.3 0 1 1 3.3 2.1c-.7.4-1.1.9-1.1 1.9M12 17h.01" />
    </>
  ),
  chevron: <path d="m8 10 4 4 4-4" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  send: (
    <>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 17v3h16v-3" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 22a8 8 0 0 1 16 0" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4M17 3v4M3 10h18" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
}

export function Icon({ name, size = 20 }: IconProps) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

export function Button({
  children,
  onClick,
  kind = "primary",
  type = "button",
  icon,
  disabled = false,
}: {
  children: ReactNode
  onClick?: () => void
  kind?: "primary" | "green" | "ghost" | "outline"
  type?: "button" | "submit"
  icon?: IconName
  disabled?: boolean
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-${kind}`}
    >
      {children}
      {icon && <Icon name={icon} size={16} />}
    </button>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand${compact ? " brand-light" : ""}`}>
      <div className="brand-mark"><Icon name="shield" size={22} /></div>
      <div>
        <strong>Sahabat Kampus</strong>
        <span>Satgas PPKS UINSA</span>
      </div>
    </div>
  )
}

export function Information() {
  const [topic, setTopic] = useState("Semua")
  const [query, setQuery] = useState("")
  const [articles, setArticles] = useState<ArtikelPanduan[]>([])
  const [selected, setSelected] = useState<ArtikelPanduan | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    getFormOptions()
      .then((options) => { if (active) setArticles(options.artikel_panduan) })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Gagal memuat panduan.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const visible = articles.filter((article) =>
    (topic === "Semua" || article.kategori_topik === topic) &&
    `${article.kategori_topik} ${article.judul} ${article.ringkasan}`.toLowerCase().includes(query.toLowerCase()),
  )

  // Kunci scroll saat article modal terbuka
  useEffect(() => {
    if (selected) {
      document.body.classList.add("modal-open")
    } else {
      document.body.classList.remove("modal-open")
    }
    return () => document.body.classList.remove("modal-open")
  }, [selected])
  return (
    <main className="content info-page">
      <section className="info-hero">
        <div>
          <span className="eyebrow">PUSAT EDUKASI PPKS</span>
          <h2>
            Pengetahuan adalah awal
            <br />
            dari perlindungan.
          </h2>
          <p>
            Temukan informasi tepercaya untuk membantu Anda memahami, mencegah,
            dan mengambil langkah dengan aman.
          </p>
          <label className="info-search">
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari topik atau panduan..."
            />
          </label>
        </div>
        <div className="book-art">
          <Icon name="book" size={74} />
          <span>
            <Icon name="shield" size={28} />
          </span>
        </div>
      </section>
      <div className="topic-filters">
        {[
          "Semua",
          "Kenali Kekerasan",
          "Panduan Pelaporan",
          "Hak Korban",
          "Pencegahan",
        ].map((t) => (
          <button
            key={t}
            className={topic === t ? "active" : ""}
            onClick={() => setTopic(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {loading && <div className="info-empty"><strong>Memuat panduan</strong><p>Mengambil materi yang telah diterbitkan.</p></div>}
      {error && <div className="info-empty"><strong>Panduan tidak dapat dimuat</strong><p>{error}</p></div>}
      <section className="article-grid">
        {!loading && !error && visible.map((a, i) => (
          <article className="article-card" key={a.id_artikel}>
            <div className="article-visual green">
              <span>{String(i + 1).padStart(2, "0")}</span>
              <Icon
                name={
                  i === 0
                    ? "shield"
                    : i === 1
                      ? "file"
                      : i === 2
                        ? "heart"
                        : "book"
                }
                size={32}
              />
            </div>
            <div>
              <span className="mini-label">{a.kategori_topik}</span>
              <h3>{a.judul}</h3>
              <p>{a.ringkasan}</p>
              <footer>
                <span>Materi terbit</span>
                <button onClick={() => setSelected(a)}>
                  Baca ringkasan <Icon name="arrow" size={13} />
                </button>
              </footer>
            </div>
          </article>
        ))}
      </section>
      {!loading && !error && !visible.length && (
        <div className="info-empty">
          <Icon name="book" size={25} />
          <strong>{articles.length ? "Artikel tidak ditemukan" : "Belum ada panduan diterbitkan"}</strong>
          <p>{articles.length ? "Coba kata kunci atau kategori lain." : "Materi panduan akan ditampilkan setelah diterbitkan oleh pengelola."}</p>
        </div>
      )}
      <section className="emergency">
        <span>
          <Icon name="help" size={21} />
        </span>
        <div>
          <strong>Butuh bantuan segera?</strong>
          <p>
            Kanal bantuan resmi belum dicantumkan karena masih menunggu
            verifikasi institusi.
          </p>
        </div>
        <span className="verification-label">MENUNGGU VERIFIKASI</span>
      </section>
      {selected && (
        <div className="article-modal" role="dialog" aria-modal="true">
          <article>
            <button
              aria-label="Tutup artikel"
              onClick={() => setSelected(null)}
            >
              <Icon name="close" />
            </button>
            <span className="mini-label">{selected.kategori_topik}</span>
            <h2>{selected.judul}</h2>
            <p>{selected.ringkasan}</p>
            <div className="article-copy">
              <p>
                Informasi ini berasal dari materi yang diterbitkan pengelola layanan.
              </p>
              <p>
                Jika Anda ingin membuat laporan, gunakan alur pelaporan dan isi
                hanya informasi yang nyaman Anda sampaikan.
              </p>
            </div>
            <Button kind="green" onClick={() => setSelected(null)}>
              Selesai membaca
            </Button>
          </article>
        </div>
      )}
    </main>
  )
}

// ─── Fungsi warna risiko berdasarkan kategori_zona ────────────────
function risikoFromKategori(kategori: string): "merah" | "kuning" | "hijau" {
  const k = kategori.toLowerCase()
  if (k.includes("parkir") || k.includes("penunjang") || k.includes("luar") || k.includes("publik")) return "kuning"
  if (k.includes("rawan") || k.includes("risiko")) return "merah"
  return "hijau"
}

export function SafeMap() {
  const [locations, setLocations] = useState<LokasiKampus[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState<LokasiKampus | null>(null)

  useEffect(() => {
    let active = true
    getFormOptions()
      .then((options) => { if (active) setLocations(options.lokasi_kampus) })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Gagal memuat lokasi kampus.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  // Posisi pin relatif di peta ilustrasi (% dari lebar/tinggi container)
  const pinPositions: Record<number, { top: string; left: string }> = {
    1: { top: "22%", left: "62%" },
    2: { top: "38%", left: "45%" },
    3: { top: "58%", left: "28%" },
    4: { top: "30%", left: "78%" },
    5: { top: "68%", left: "55%" },
  }

  const warnaCss = {
    merah:  { dot: "#b95d59", bg: "#fdf0f0", border: "#e8c5c3", text: "#8b3835" },
    kuning: { dot: "#d39c45", bg: "#fdf7ea", border: "#eed9a8", text: "#8b6a1f" },
    hijau:  { dot: "#4c9a79", bg: "#edf6f2", border: "#c0ddd0", text: "#1a6045" },
  }

  return (
    <main className="internal-content">
      <div className="data-label">LOKASI KAMPUS UINSA — DATA DARI DATABASE</div>

      {/* Legenda */}
      <div style={{ display: "flex", gap: 16, marginBottom: 14, flexWrap: "wrap" }}>
        {(["merah", "kuning", "hijau"] as const).map((w) => (
          <div key={w} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: warnaCss[w].dot, flexShrink: 0 }} />
            <span style={{ color: "var(--heading)" }}>
              {w === "merah" ? "Rawan kejadian" : w === "kuning" ? "Jarang, perlu waspada" : "Relatif aman"}
            </span>
          </div>
        ))}
      </div>

      {/* Peta ilustrasi */}
      <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", border: "1px solid var(--border)", background: "#dfe9e3", minHeight: 360, marginBottom: 16 }}>
        {/* Latar belakang peta */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(30deg,rgba(255,255,255,.18) 12%,transparent 12.5%,transparent 87%,rgba(255,255,255,.18) 87.5%),linear-gradient(150deg,rgba(255,255,255,.18) 12%,transparent 12.5%,transparent 87%,rgba(255,255,255,.18) 87.5%)", backgroundSize: "60px 100px" }} />
        {/* Jalan */}
        <div style={{ position: "absolute", width: "140%", height: 42, top: "44%", left: "-20%", transform: "rotate(-7deg)", background: "#f7f8f5", boxShadow: "0 0 0 1px rgba(173,191,181,.3)" }} />
        <div style={{ position: "absolute", height: "140%", width: 38, left: "50%", top: "-20%", transform: "rotate(18deg)", background: "#f7f8f5", boxShadow: "0 0 0 1px rgba(173,191,181,.3)" }} />
        {/* Label kampus */}
        <div style={{ position: "absolute", top: 12, left: 14, background: "rgba(255,255,255,.85)", borderRadius: 6, padding: "5px 10px", fontSize: 10, fontWeight: 800, color: "#637b70", display: "flex", alignItems: "center", gap: 6 }}>
          <Icon name="map" size={13} /> KAMPUS UINSA WONOCOLO
        </div>
        {/* Pin lokasi */}
        {loading && (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "var(--text)", fontSize: 13 }}>Memuat lokasi...</div>
        )}
        {!loading && locations.map((loc) => {
          const pos = pinPositions[loc.id_lokasi] ?? { top: `${20 + (loc.id_lokasi * 15) % 60}%`, left: `${25 + (loc.id_lokasi * 20) % 50}%` }
          const risiko = risikoFromKategori(loc.kategori_zona ?? "")
          const warna = warnaCss[risiko]
          const isSelected = selected?.id_lokasi === loc.id_lokasi
          return (
            <button
              key={loc.id_lokasi}
              onClick={() => setSelected(isSelected ? null : loc)}
              style={{ position: "absolute", top: pos.top, left: pos.left, transform: "translate(-50%, -100%)", border: "none", background: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", zIndex: isSelected ? 10 : 5 }}
              title={loc.nama_area}
            >
              {/* Jarum pin */}
              <div style={{ width: isSelected ? 22 : 18, height: isSelected ? 22 : 18, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: warna.dot, border: `3px solid #fff`, boxShadow: `0 3px 8px ${warna.dot}66`, transition: ".2s" }} />
              {/* Label */}
              <div style={{ background: "#fff", borderRadius: 5, padding: "3px 7px", fontSize: 9, fontWeight: 700, color: warna.text, boxShadow: "0 2px 8px rgba(0,0,0,.12)", marginTop: 3, whiteSpace: "nowrap", maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis" }}>
                {loc.nama_area}
              </div>
            </button>
          )
        })}
        {/* Popup detail */}
        {selected && (() => {
          const risiko = risikoFromKategori(selected.kategori_zona ?? "")
          const warna = warnaCss[risiko]
          return (
            <div style={{ position: "absolute", right: 16, bottom: 16, width: 240, background: "#fff", borderRadius: 12, padding: 16, boxShadow: "0 12px 32px rgba(0,0,0,.18)", zIndex: 20 }}>
              <button onClick={() => setSelected(null)} style={{ position: "absolute", right: 8, top: 8, border: "none", background: "none", color: "#899690", cursor: "pointer", fontSize: 16 }}>×</button>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span style={{ width: 11, height: 11, borderRadius: "50%", background: warna.dot, flexShrink: 0 }} />
                <small style={{ fontSize: 9, fontWeight: 800, letterSpacing: ".1em", color: warna.text, textTransform: "uppercase" }}>
                  {risiko === "merah" ? "Rawan Kejadian" : risiko === "kuning" ? "Perlu Waspada" : "Relatif Aman"}
                </small>
              </div>
              <strong style={{ fontFamily: "Manrope", fontSize: 13, display: "block" }}>{selected.nama_area}</strong>
              <p style={{ fontSize: 10, color: "var(--text)", margin: "5px 0 0" }}>{selected.kategori_zona}</p>
              {selected.keterangan_zona && <p style={{ fontSize: 9, color: "var(--text)", marginTop: 4 }}>{selected.keterangan_zona}</p>}
              <div style={{ marginTop: 10, background: warna.bg, border: `1px solid ${warna.border}`, borderRadius: 7, padding: "8px 10px", fontSize: 9, color: warna.text }}>
                {risiko === "merah" && "⚠ Area ini memiliki riwayat kejadian. Hindari berada sendirian."}
                {risiko === "kuning" && "☀ Area ini jarang terjadi kejadian namun tetap perlu kewaspadaan."}
                {risiko === "hijau" && "✓ Area ini relatif aman. Tetap jaga kewaspadaan."}
              </div>
            </div>
          )
        })()}
      </div>

      {/* Daftar kartu lokasi */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 10 }}>
        {error && <p className="form-alert error">{error}</p>}
        {!loading && locations.map((loc) => {
          const risiko = risikoFromKategori(loc.kategori_zona ?? "")
          const warna = warnaCss[risiko]
          return (
            <button
              key={loc.id_lokasi}
              onClick={() => setSelected(selected?.id_lokasi === loc.id_lokasi ? null : loc)}
              style={{ background: selected?.id_lokasi === loc.id_lokasi ? warna.bg : "#fff", border: `1px solid ${selected?.id_lokasi === loc.id_lokasi ? warna.border : "var(--border)"}`, borderRadius: 11, padding: "13px 15px", textAlign: "left", cursor: "pointer", transition: ".2s" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: warna.dot, flexShrink: 0 }} />
                <strong style={{ fontSize: 11, fontFamily: "Manrope" }}>{loc.nama_area}</strong>
              </div>
              <p style={{ fontSize: 9, color: warna.text, margin: 0 }}>
                {risiko === "merah" ? "Rawan kejadian" : risiko === "kuning" ? "Perlu waspada" : "Relatif aman"}
                {loc.kategori_zona ? ` · ${loc.kategori_zona}` : ""}
              </p>
            </button>
          )
        })}
      </div>
    </main>
  )
}

export type ReportData = {
  method: string
  role: string
  reporterName: string
  reporterGender: string
  type: string
  date: string
  time: string
  location: string
  perpetratorCategory: string
  perpetratorIdentity: string
  perpetratorGender: string
  perpetratorDescription: string
  story: string
  files: File[]
  phone: string
  email: string
  agree: boolean
}
const initialData: ReportData = {
  method: "Pelaporan privat",
  role: "Korban langsung",
  reporterName: "",
  reporterGender: "",
  type: "",
  date: "",
  time: "",
  location: "",
  perpetratorCategory: "",
  perpetratorIdentity: "",
  perpetratorGender: "",
  perpetratorDescription: "",
  story: "",
  files: [],
  phone: "",
  email: "",
  agree: true,
}
export function ReportWizard({
  close,
  finish,
}: {
  close: () => void
  finish: (id: string, data: ReportData, submittedAt: string) => void
}) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState(initialData)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState("")   // error dari server
  const [submitting, setSubmitting] = useState(false)
  const [ticket, setTicket] = useState("")
  const [submittedAt, setSubmittedAt] = useState("")

  // --- Data master dari backend ---
  const [formOptions, setFormOptions] = useState<FormOptionsData | null>(null)
  const [formOptionsError, setFormOptionsError] = useState("")
  useEffect(() => {
    getFormOptions()
      .then((options) => {
        setFormOptions(options)
        setFormOptionsError("")
      })
      .catch((error) => {
        setFormOptions(null)
        setFormOptionsError(
          error instanceof ApiError
            ? error.message
            : "Gagal memuat opsi formulir dari server.",
        )
      })
  }, [])

  // --- Clipboard toast ---
  const [copied, setCopied] = useState(false)
  const copyTicket = () => {
    navigator.clipboard?.writeText(ticket).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    })
  }

  // Kunci scroll halaman saat wizard terbuka
  useEffect(() => {
    document.body.classList.add("modal-open")
    return () => document.body.classList.remove("modal-open")
  }, [])
  const set = (
    key: keyof ReportData,
    value: string | boolean | ReportData["files"],
  ) => setData((d) => ({ ...d, [key]: value }))
  const validateStep = () => {
    const next: Record<string, string> = {}
    if (step === 1) {
      if (!data.reporterGender)
        next.reporterGender = "Pilih jenis kelamin untuk melanjutkan."
    }
    if (step === 2) {
      if (!formOptions) {
        next.type = formOptionsError || "Opsi formulir belum berhasil dimuat."
      } else if (!data.type) {
        next.type = "Pilih jenis kejadian untuk melanjutkan."
      }
      if (!data.date) next.date = "Tanggal kejadian wajib diisi."
      else if (data.date > new Date().toISOString().slice(0, 10))
        next.date = "Tanggal kejadian tidak boleh setelah hari ini."
      if (!data.perpetratorCategory)
        next.perpetratorCategory = "Pilih kategori pelaku."
      if (!data.perpetratorIdentity.trim())
        next.perpetratorIdentity =
          "Identitas wajib diisi. Gunakan tombol 'Isi Tidak diketahui' jika tidak tahu."
      if (!data.perpetratorDescription.trim())
        next.perpetratorDescription = "Deskripsi pelaku wajib diisi."
    }
    if (step === 3 && data.story.trim().length < 10)
      next.story = "Kronologi minimal 10 karakter agar laporan dapat ditinjau."
    if (step === 4) {
      if (data.phone.trim() && !/^[0-9+][0-9\s-]{8,14}$/.test(data.phone.trim()))
        next.phone = "Nomor handphone tidak valid jika diisi (9–15 digit)."
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
        next.email = "Email wajib diisi dan harus berformat valid."
      if (!data.agree) next.agree = "Persetujuan diperlukan untuk melanjutkan."
      if (data.files.length > 3) next.files = "Lampiran maksimal 3 file."
      if (data.files.some((file) => file.size > 10 * 1024 * 1024)) next.files = "Ukuran setiap lampiran maksimal 10 MB."
      if (data.files.some((file) => !["image/jpeg", "image/png", "application/pdf", "audio/mpeg", "video/mp4"].includes(file.type))) {
        next.files = "Format lampiran harus JPG, PNG, PDF, MP3, atau MP4."
      }
    }
    setErrors(next)
    return !Object.keys(next).length
  }
  const next = () => {
    if (validateStep()) setStep(step + 1)
  }
  const submit = async () => {
    if (submitting) return
    setSubmitting(true)
    setSubmitError("")
    const stamp = new Date().toLocaleString("id-ID")
    setSubmittedAt(stamp)

    // --- Map helpers ---
    const mapGender = (g: string): "perempuan" | "laki_laki" | "tidak_menyebutkan" => {
      if (g === "Perempuan") return "perempuan"
      if (g === "Laki-laki") return "laki_laki"
      return "tidak_menyebutkan"
    }
    const mapGenderTerlapor = (g: string): "perempuan" | "laki_laki" | "tidak_diketahui" => {
      if (g === "Perempuan") return "perempuan"
      if (g === "Laki-laki") return "laki_laki"
      return "tidak_diketahui"
    }
    const mapKategori = (k: string): LaporanPayload["terlapor"][0]["kategori_terlapor"] => {
      const m: Record<string, LaporanPayload["terlapor"][0]["kategori_terlapor"]> = {
        "Mahasiswa": "mahasiswa",
        "Dosen": "dosen",
        "Tenaga Kependidikan": "tendik",
        "Warga / Tamu Kampus": "lainnya",
        "Belum diketahui": "tidak_diketahui",
      }
      return m[k] ?? "tidak_diketahui"
    }

    const jenisKejadian = formOptions?.jenis_kejadian.find(
      (j) => j.nama_jenis === data.type,
    )
    if (!jenisKejadian) {
      setSubmitError("Jenis kejadian tidak ditemukan di data master server.")
      setSubmitting(false)
      return
    }

    // Cari id_lokasi dari master data (opsional)
    const idLokasi = formOptions?.lokasi_kampus.find(
      (l) => l.nama_area === data.location,
    )?.id_lokasi

    const payload: LaporanPayload = {
      metode_pelaporan: "anonim_terlindungi",
      peran_pelapor: data.role === "Korban langsung" ? "korban" : "saksi",
      jenis_kelamin: mapGender(data.reporterGender),
      nama_pelapor: data.reporterName || undefined,
      email_pelapor: data.email,
      no_hp_pelapor: data.phone.trim() || undefined,
      id_jenis_kejadian: jenisKejadian.id_jenis_kejadian,
      tanggal_kejadian: data.date,
      perkiraan_waktu: data.time || undefined,
      id_lokasi: idLokasi,
      detail_lokasi_terbatas: data.location || undefined,
      kronologi: data.story,
      kebutuhan_pelapor: undefined,
      persetujuan_privasi: data.agree,
      terlapor: [
        {
          kategori_terlapor: mapKategori(data.perpetratorCategory),
          jenis_kelamin_terlapor: mapGenderTerlapor(data.perpetratorGender),
          identitas_diketahui: data.perpetratorIdentity.trim() || "Tidak diketahui",
          deskripsi_tambahan: data.perpetratorDescription || undefined,
        },
      ],
    }

    try {
      const res = await kirimLaporanApi(payload, data.files)
      setTicket(res.nomor_tiket)
      setSuccess(true)
      setSubmitting(false)
    } catch (err) {
      // Tampilkan pesan error spesifik dari server — tidak ada fallback diam
      const msg =
        err instanceof ApiError
          ? err.message
          : "Terjadi kesalahan saat mengirim laporan. Periksa koneksi dan coba lagi."
      setSubmitError(msg)
      setSubmitting(false)
    }
  }
  if (success)
    return (
      <div className="modal-overlay">
        <section className="success-card">
          {/* Toast notifikasi salin */}
          {copied && (
            <div
              className="form-alert success"
              style={{ position: "sticky", top: 0, zIndex: 10, marginBottom: "10px" }}
            >
              <Icon name="check" size={16} />
              Kode laporan <strong>{ticket}</strong> berhasil disalin ke clipboard
            </div>
          )}

          <div className="success-icon">
            <Icon name="check" size={35} />
          </div>
          <span className="mini-label">LAPORAN BERHASIL DIKIRIM & TERSIMPAN</span>
          <h2>Terima kasih sudah mempercayai kami.</h2>
          <p>
            Laporan tersimpan di database. Simpan kode ini untuk melacak
            perkembangan laporan Anda.
          </p>
          <div className="ticket">
            <span>ID LAPORAN ANDA</span>
            <strong>{ticket}</strong>
            <button onClick={copyTicket}>
              {copied ? "Tersalin ✓" : "Salin ID"}
            </button>
          </div>
          <p className="submitted-time">
            Tersimpan di database pada {submittedAt} waktu lokal
          </p>
          <div className="next-steps">
            <strong>CARA MELANJUTKAN</strong>
            {[
              "Simpan ID laporan untuk digunakan saat pelacakan",
              "Buka halaman Lacak Laporan",
              "Masukkan ID laporan dan nomor HP untuk verifikasi akses",
            ].map((x, i) => (
              <div key={i}>
                <b>{i + 1}</b>
                <span>{x}</span>
              </div>
            ))}
          </div>
          <Button
            kind="green"
            onClick={() => finish(ticket, data, submittedAt)}
            icon="arrow"
          >
            Lacak laporan
          </Button>
        </section>
      </div>
    )
  const titles = [
    "Pilih cara melapor",
    "Tentang kejadian",
    "Ceritakan kejadian",
    "Kontak pelapor",
    "Tinjau laporan",
  ]
  return (
    <div className="modal-overlay">
      <section className="wizard">
        <button className="wizard-close" onClick={close}>
          <Icon name="close" />
        </button>
        <aside className="wizard-side">
          <Brand compact />
          <div className="wizard-intro">
            <span>PELAPORAN AMAN</span>
            <h2>Anda memegang kendali di setiap langkah.</h2>
            <p>Isi sesuai kenyamanan Anda. Anda dapat berhenti kapan saja.</p>
          </div>
          <div className="stepper">
            {titles.map((t, i) => (
              <div
                className={`${step === i + 1 ? "active" : ""} ${
                  step > i + 1 ? "done" : ""
                }`}
                key={t}
              >
                <b>{step > i + 1 ? "✓" : i + 1}</b>
                <span>
                  <small>LANGKAH {i + 1}</small>
                  {t}
                </span>
              </div>
            ))}
          </div>
          <div className="wizard-safe">
            <Icon name="lock" size={15} /> Data laporan dikirim melalui layanan
            backend dan dibatasi untuk petugas berwenang.
          </div>
        </aside>
        <div className="wizard-main">
          <div className="wizard-progress">
            <i style={{ width: `${step * 20}%` }} />
          </div>
          <div className="wizard-content">
            <span className="mini-label">LANGKAH {step} DARI 5</span>
            <h2>{titles[step - 1]}</h2>
            <p className="step-lead">
              {step === 1
                ? "Lengkapi data dasar pelapor. Seluruh laporan menggunakan satu alur privat."
                : step === 2
                  ? "Bagikan informasi dasar yang Anda ingat. Anda dapat melewati bagian yang belum siap diisi."
                  : step === 3
                    ? "Ceritakan dengan kata-kata Anda sendiri. Tidak perlu sempurna."
                    : step === 4
                      ? "Tentukan cara kami menghubungi Anda."
                      : "Pastikan informasi berikut sesuai dengan yang ingin Anda sampaikan."}
            </p>
            {step === 1 && <StepOne data={data} set={set} errors={errors} />}{" "}
            {step === 2 && <StepTwo data={data} set={set} errors={errors} formOptions={formOptions} formOptionsError={formOptionsError} />}{" "}
            {step === 3 && <StepThree data={data} set={set} errors={errors} />}{" "}
            {step === 4 && <StepFour data={data} set={set} errors={errors} />}{" "}
            {step === 5 && <StepReview data={data} />}
          </div>
          <footer className="wizard-footer">
            {step === 1 ? (
              <Button kind="outline" onClick={close}>
                Batal
              </Button>
            ) : (
              <Button
                kind="outline"
                onClick={() => {
                  setErrors({})
                  setSubmitError("")
                  setStep(step - 1)
                }}
              >
                Kembali
              </Button>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              {submitError && (
                <div className="form-alert error" style={{ marginBottom: "8px" }}>
                  <Icon name="help" size={15} />
                  <span>{submitError}</span>
                </div>
              )}
            </div>
            <Button
              disabled={submitting}
              onClick={() => (step === 5 ? submit() : next())}
              icon="arrow"
            >
              {submitting
                ? "Memproses..."
                : step === 5
                  ? "Kirim laporan"
                  : "Lanjutkan"}
            </Button>
          </footer>
        </div>
      </section>
    </div>
  )
}

function StepOne({
  data,
  set,
  errors,
}: {
  data: ReportData
  set: (k: keyof ReportData, v: string | boolean) => void
  errors?: Record<string, string>
}) {
  return (
    <>
      <div className="single-choice">
        <div className="selected">
          <span className="choice-icon">
            <Icon name="shield" />
          </span>
          <em>Satu alur pelaporan</em>
          <strong>Pelaporan privat</strong>
          <p>
            Identitas dan kontak hanya digunakan untuk verifikasi serta tindak
            lanjut oleh petugas yang berwenang.
          </p>
        </div>
      </div>
      <div className="field-group">
        <label>PERAN ANDA DALAM KEJADIAN INI</label>
        <div className="role-grid">
          {["Korban langsung", "Saksi kejadian"].map((r) => (
            <button
              className={data.role === r ? "selected" : ""}
              onClick={() => set("role", r)}
              key={r}
            >
              <i className="radio" />
              {r}
            </button>
          ))}
        </div>
      </div>
      <div className="form-grid reporter-fields">
        <label>
          NAMA PELAPOR <span className="optional-label">OPSIONAL</span>
          <input
            value={data.reporterName}
            onChange={(e) => set("reporterName", e.target.value)}
            placeholder="Nama dapat dikosongkan"
          />
        </label>
        <label>
          JENIS KELAMIN
          <select
            value={data.reporterGender}
            onChange={(e) => set("reporterGender", e.target.value)}
          >
            <option value="">Pilih jenis kelamin</option>
            <option>Perempuan</option>
            <option>Laki-laki</option>
            <option>Tidak ingin menyebutkan</option>
          </select>
          {errors?.reporterGender && (
            <small className="field-error">{errors.reporterGender}</small>
          )}
        </label>
      </div>
    </>
  )
}
function StepTwo({
  data,
  set,
  errors,
  formOptions,
  formOptionsError,
}: {
  data: ReportData
  set: (k: keyof ReportData, v: string) => void
  errors?: Record<string, string>
  formOptions?: FormOptionsData | null
  formOptionsError?: string
}) {
  const jenisOptions: string[] = formOptions?.jenis_kejadian.map((j) => j.nama_jenis) ?? []
  const lokasiOptions = formOptions?.lokasi_kampus ?? []

  return (
    <div className="form-grid">
      <label className="full">
        JENIS KEJADIAN
        <select value={data.type} onChange={(e) => set("type", e.target.value)}>
          <option value="">Pilih jenis kejadian</option>
          {jenisOptions.map((j) => (
            <option key={j}>{j}</option>
          ))}
        </select>
        {errors?.type && <small className="field-error">{errors.type}</small>}
        <small className="field-hint">
          {formOptions
            ? `${jenisOptions.length} jenis kejadian dimuat dari database.`
            : formOptionsError || "Memuat jenis kejadian dari server..."}
        </small>
      </label>
      <label>
        TANGGAL KEJADIAN
        <input
          type="date"
          max={new Date().toISOString().slice(0, 10)}
          value={data.date}
          onChange={(e) => set("date", e.target.value)}
        />
        {errors?.date && <small className="field-error">{errors.date}</small>}
      </label>
      <label>
        PERKIRAAN WAKTU
        <input
          type="time"
          value={data.time}
          onChange={(e) => set("time", e.target.value)}
        />
      </label>
      <label className="full">
        LOKASI KEJADIAN
        {lokasiOptions.length > 0 ? (
          <select value={data.location} onChange={(e) => set("location", e.target.value)}>
            <option value="">Pilih area atau ketik manual</option>
            {lokasiOptions.map((l) => (
              <option key={l.id_lokasi} value={l.nama_area}>
                {l.kampus} — {l.nama_area}
              </option>
            ))}
          </select>
        ) : (
          <input
            value={data.location}
            onChange={(e) => set("location", e.target.value)}
            placeholder="Contoh: Gedung C, lantai 2"
          />
        )}
      </label>
      <div className="form-section-title full">
        <Icon name="user" size={16} />
        <div>
          <strong>Deskripsi pelaku</strong>
          <span>Isi berdasarkan informasi yang diketahui.</span>
        </div>
      </div>
      <label>
        KATEGORI PELAKU
        <select
          value={data.perpetratorCategory}
          onChange={(e) => set("perpetratorCategory", e.target.value)}
        >
          <option value="">Pilih kategori</option>
          <option>Mahasiswa</option>
          <option>Dosen</option>
          <option>Tenaga Kependidikan</option>
          <option>Warga / Tamu Kampus</option>
          <option>Belum diketahui</option>
        </select>
        {errors?.perpetratorCategory && (
          <small className="field-error">{errors.perpetratorCategory}</small>
        )}
      </label>
      <label>
        JENIS KELAMIN PELAKU
        <select
          value={data.perpetratorGender}
          onChange={(e) => set("perpetratorGender", e.target.value)}
        >
          <option value="">Belum diketahui</option>
          <option>Perempuan</option>
          <option>Laki-laki</option>
          <option>Lainnya / tidak diketahui</option>
        </select>
      </label>
      <label className="full">
        IDENTITAS YANG DIKETAHUI <b>WAJIB</b>
        <input
          value={data.perpetratorIdentity}
          onChange={(e) => set("perpetratorIdentity", e.target.value)}
          placeholder="Contoh: nama, program studi, unit, atau ciri pengenal"
        />
        {errors?.perpetratorIdentity && (
          <small className="field-error">{errors.perpetratorIdentity}</small>
        )}
        <button
          type="button"
          className="btn btn-outline"
          style={{ marginTop: "6px", fontSize: "10px" }}
          onClick={() => set("perpetratorIdentity", "Tidak diketahui")}
        >
          Isi &quot;Tidak diketahui&quot;
        </button>
      </label>
      <label className="full">
        DESKRIPSI PELAKU
        <textarea
          rows={3}
          value={data.perpetratorDescription}
          onChange={(e) => set("perpetratorDescription", e.target.value)}
          placeholder="Tuliskan ciri, hubungan dengan pelapor, atau informasi lain yang diketahui"
        />
        {errors?.perpetratorDescription && (
          <small className="field-error">{errors.perpetratorDescription}</small>
        )}
      </label>
      <div className="form-note full">
        <Icon name="shield" size={17} />
        <p>
          Lokasi hanya digunakan untuk klasifikasi area dan tidak ditampilkan sebagai titik presisi.
        </p>
      </div>
    </div>
  )
}
function StepThree({
  data,
  set,
  errors,
}: {
  data: ReportData
  set: (k: keyof ReportData, v: string) => void
  errors?: Record<string, string>
}) {
  return (
    <div className="story-field">
      <label>KRONOLOGI KEJADIAN</label>
      <textarea
        rows={9}
        maxLength={2000}
        value={data.story}
        onChange={(e) => set("story", e.target.value)}
        placeholder="Ceritakan kejadian secara berurutan..."
      />
      {errors?.story && <small className="field-error">{errors.story}</small>}
      <div>
        <span>
          <Icon name="clock" size={12} /> Draf hanya tersimpan selama wizard ini
          terbuka
        </span>
        <b>{data.story.length} / 2.000</b>
      </div>
      <aside>
        <Icon name="heart" size={18} />
        <p>
          <strong>Luangkan waktu yang Anda butuhkan.</strong> Anda tidak harus
          mengingat atau menuliskan semuanya sekaligus.
        </p>
      </aside>
    </div>
  )
}
function StepFour({
  data,
  set,
  errors,
}: {
  data: ReportData
  set: (k: keyof ReportData, v: string | boolean | ReportData["files"]) => void
  errors?: Record<string, string>
}) {
  return (
    <div className="evidence">
      <label className="contact">
        NOMOR HANDPHONE <span className="optional-label">OPSIONAL</span>
        <input
          value={data.phone}
          onChange={(e) => set("phone", e.target.value)}
          placeholder="Contoh: 081234567890 (opsional)"
        />
        {errors?.phone && <small className="field-error">{errors.phone}</small>}
      </label>
      <label className="contact">
        EMAIL <b>WAJIB</b>
        <input
          type="email"
          value={data.email}
          onChange={(e) => set("email", e.target.value)}
          placeholder="nama@email.com"
        />
        {errors?.email && <small className="field-error">{errors.email}</small>}
      </label>
      <label className="contact full">
        LAMPIRAN BUKTI <span className="optional-label">OPSIONAL · MAKS. 3 FILE, 10 MB/FILE</span>
        <input
          type="file"
          accept="image/jpeg,image/png,application/pdf,audio/mpeg,video/mp4"
          multiple
          onChange={(e) => set("files", Array.from(e.target.files ?? []))}
        />
        <small className="field-hint">Format: JPG, PNG, PDF, MP3, MP4. Lampiran disimpan privat dan hanya dapat diakses petugas berwenang.</small>
        {errors?.files && <small className="field-error">{errors.files}</small>}
        {data.files.length > 0 && (
          <div className="upload-list">
            {data.files.map((file, index) => (
              <div key={`${file.name}-${index}`}>
                <Icon name="file" size={15} />
                <span><strong>{file.name}</strong><small>{(file.size / (1024 * 1024)).toFixed(2)} MB</small></span>
                <button type="button" onClick={() => set("files", data.files.filter((_, fileIndex) => fileIndex !== index))}>Hapus</button>
              </div>
            ))}
          </div>
        )}
      </label>
      <label className="agree">
        <input
          type="checkbox"
          checked={data.agree}
          onChange={(e) => set("agree", e.target.checked)}
        />
        <i>
          <Icon name="check" size={12} />
        </i>
        <span>
          Saya menyetujui penggunaan kontak untuk verifikasi akses dan
          komunikasi tindak lanjut laporan.
        </span>
      </label>
      {errors?.agree && <small className="field-error">{errors.agree}</small>}
    </div>
  )
}
function StepReview({ data }: { data: ReportData }) {
  const items = [
    ["Metode pelaporan", data.method],
    ["Peran Anda", data.role],
    [
      "Data pelapor",
      `${data.reporterName || "Nama tidak dicantumkan"} · ${data.reporterGender || "Jenis kelamin tidak dicantumkan"}`,
    ],
    ["Jenis kejadian", data.type || "Belum dipilih"],
    [
      "Waktu & lokasi",
      `${data.date || "Tanggal belum diisi"}${
        data.time ? `, ${data.time}` : ""
      } · ${data.location || "Lokasi belum diisi"}`,
    ],
    ["Kronologi", data.story || "Kronologi belum diisi"],
    [
      "Deskripsi pelaku",
      `${data.perpetratorCategory || "Kategori belum dipilih"} · ${data.perpetratorGender || "Jenis kelamin belum diketahui"} · ${data.perpetratorIdentity || "Identitas belum diketahui"} · ${data.perpetratorDescription || "Deskripsi belum diisi"}`,
    ],
    [
      "Kontak verifikasi",
      `${data.phone}${data.email ? ` · ${data.email}` : ""}`,
    ],
    ["Lampiran bukti", data.files.length ? data.files.map((file) => file.name).join(", ") : "Tidak ada"],
  ]
  return (
    <>
      <div className="review-grid">
        {items.map((x, i) => (
          <div className={i === 4 ? "full" : ""} key={x[0]}>
            <span>{x[0]}</span>
            <p>{x[1]}</p>
          </div>
        ))}
      </div>
    </>
  )
}
