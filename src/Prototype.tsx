import React, { FormEvent, useEffect, useRef, useState } from "react"
import {
  Button,
  Icon,
  Information,
  ReportData,
  ReportWizard,
  SafeMap,
} from "./App"
import * as Api from "./services/api"

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
type PublicPage = "Beranda" | "Informasi & Panduan" | "Lacak Laporan" | "Pusat Bantuan"
type Role = "admin" | "psychologist" | "legal"
type SupportType = "Psikolog" | "Hukum"
type Status = "Diterima" | "Dalam Verifikasi" | "Dalam Penanganan" | "Menunggu Tindak Lanjut" | "Selesai"
type InternalPage =
  | "Dashboard"
  | "Daftar Laporan"
  | "Kelola Pengguna"
  | "Chat"
  | "Statistik Kasus"
  | "Report"
  | "Peta Lokasi Rawan"
  | "Kasus Ditugaskan"
  | "Pendampingan"

type PetugasInfo = {
  id_petugas: number
  nama_lengkap: string
  role: "admin" | "pendamping"
  bidang?: "psikolog" | "hukum" | null
  unit_kerja: string
  isLive: boolean   // true = login dari DB nyata
}

type Companion = {
  id: string
  name: string
  role: Exclude<Role, "admin">
  service: SupportType
  gender: "Perempuan" | "Laki-laki"
  unit: string
}
type ReportHistory = { label: string; at: string; actor: string }
type DemoNotification = { label: string; state: string }
type HeadingProps = { overline: string; title: string }
type EmptyProps = { title: string; text: string }
type DemoReport = {
  id: string
  idLaporan?: number   // id_laporan dari DB jika tersedia
  data: ReportData
  submittedAt: string
  status: Status
  statusDb?: string    // status_laporan raw dari DB
  verified: boolean
  assigned: boolean
  assignedType: SupportType | null
  assignedTo: string | null
  distributionStatus: "Belum didistribusikan" | "Ditugaskan" | "Pendampingan aktif" | "Selesai"
  statusDescription: string
  supportStarted: boolean
  history: ReportHistory[]
  notifications: DemoNotification[]
  notes: string[]
  isLive?: boolean   // dari DB jika true
}

// ─────────────────────────────────────────────
// Seed data (fallback simulasi)
// ─────────────────────────────────────────────
const seedData: ReportData = {
  method: "Pelaporan privat",
  role: "Korban langsung",
  reporterName: "Pelapor Contoh",
  reporterGender: "Perempuan",
  type: "Perundungan / kekerasan mental",
  date: "2026-03-14",
  time: "13:30",
  location: "Area akademik kampus",
  perpetratorCategory: "Mahasiswa",
  perpetratorIdentity: "Mahasiswa pada program studi terkait",
  perpetratorGender: "Laki-laki",
  perpetratorDescription: "Pelaku dikenal oleh pelapor dan berada dalam lingkungan akademik yang sama.",
  story: "Pelapor menyampaikan kejadian perundungan berulang di lingkungan kampus.",
  files: [{ name: "bukti-percakapan.png", size: "0.82 MB", type: "image/png" }],
  phone: "081234567890",
  email: "pelapor.demo@example.test",
  agree: true,
}
const initialReports: DemoReport[] = [
  {
    id: "PPKS-260314-DEMO",
    data: seedData,
    submittedAt: "14 Maret 2026, 14.10",
    status: "Dalam Verifikasi",
    verified: false,
    assigned: false,
    assignedType: null,
    assignedTo: null,
    distributionStatus: "Belum didistribusikan",
    statusDescription: "Laporan menunggu proses verifikasi awal.",
    supportStarted: false,
    history: [{ label: "Laporan diterima", at: "14 Maret 2026, 14.10", actor: "Sistem simulasi" }],
    notifications: [{ label: "Konfirmasi penerimaan", state: "Simulasi terkirim" }],
    notes: [],
  },
]
const companionsFallback: Companion[] = [
  { id: "PSI-01", name: "Ayu Rahma, M.Psi.", role: "psychologist", service: "Psikolog", gender: "Perempuan", unit: "Layanan Konseling UINSA" },
  { id: "PSI-02", name: "Raka Aditya, M.Psi.", role: "psychologist", service: "Psikolog", gender: "Laki-laki", unit: "Layanan Konseling UINSA" },
  { id: "HKM-01", name: "Dimas H., S.H.", role: "legal", service: "Hukum", gender: "Laki-laki", unit: "Pendampingan Hukum UINSA" },
  { id: "HKM-02", name: "Nadia Putri, S.H.", role: "legal", service: "Hukum", gender: "Perempuan", unit: "Pendampingan Hukum UINSA" },
]

const JENIS_SESI_PSIKOLOG = ["Konseling Awal", "Konseling Lanjutan", "Dukungan Emosional", "Rencana Rasa Aman", "Asesmen Trauma"]
const JENIS_SESI_HUKUM = ["Konsultasi Hak Korban", "Pendampingan Prosedur", "Advokasi Kebijakan Kampus", "Persiapan Pemeriksaan", "Konsultasi Hukum Lanjutan"]

const roleLabel = (role: Role) =>
  role === "admin" ? "Admin PPKS" : role === "psychologist" ? "Pendamping Psikolog" : "Pendamping Hukum"

function statusDbToUi(s: string): Status {
  const m: Record<string, Status> = {
    baru: "Diterima",
    terverifikasi: "Dalam Verifikasi",
    ditugaskan: "Dalam Verifikasi",
    dalam_pendampingan: "Dalam Penanganan",
    selesai: "Selesai",
  }
  return m[s] ?? "Diterima"
}

function mapApiReport(item: Api.LaporanItem): DemoReport {
  return {
    id: item.nomor_tiket,
    idLaporan: item.id_laporan,
    data: { ...seedData, type: String(item.id_jenis_kejadian), date: item.tanggal_kejadian },
    submittedAt: item.created_at,
    status: statusDbToUi(item.status_laporan),
    statusDb: item.status_laporan,
    verified: item.status_laporan !== "baru",
    assigned: false,
    assignedType: null,
    assignedTo: null,
    distributionStatus: "Belum didistribusikan",
    statusDescription: "",
    supportStarted: false,
    history: [],
    notifications: [],
    notes: [],
    isLive: true,
  }
}

// ─────────────────────────────────────────────
// Shared UI
// ─────────────────────────────────────────────
function Brand() {
  return (
    <div className="public-brand">
      <span><Icon name="shield" size={23} /></span>
      <div>
        <strong>Sahabat Kampus</strong>
        <small>Satgas PPKS UINSA</small>
      </div>
    </div>
  )
}
function Heading({ overline, title }: HeadingProps) {
  return (
    <div className="card-heading">
      <div><span>{overline}</span><h2>{title}</h2></div>
    </div>
  )
}
function Empty({ title, text }: EmptyProps) {
  return (
    <div className="empty-state">
      <span><Icon name="shield" size={30} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}
function Alert({ kind, children }: { kind: "success" | "error"; children: React.ReactNode }) {
  return (
    <div className={`form-alert ${kind}`}>
      <Icon name={kind === "success" ? "check" : "help"} size={15} />
      <span>{children}</span>
    </div>
  )
}

// ─────────────────────────────────────────────
// Public pages
// ─────────────────────────────────────────────
function PublicHeader({
  page, navigate, startReport, login,
}: {
  page: PublicPage
  navigate: (p: PublicPage) => void
  startReport: () => void
  login: () => void
}) {
  const [open, setOpen] = useState(false)
  const pages: PublicPage[] = ["Beranda", "Informasi & Panduan", "Lacak Laporan", "Pusat Bantuan"]
  return (
    <header className="public-header">
      <Brand />
      <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Menu">
        <Icon name={open ? "close" : "book"} />
      </button>
      <nav className={open ? "open" : ""}>
        {pages.map((p) => (
          <button key={p} className={page === p ? "active" : ""} onClick={() => { navigate(p); setOpen(false) }}>
            {p}
          </button>
        ))}
        <button className="mobile-staff" onClick={login}>Masuk Petugas</button>
      </nav>
      <div className="public-actions">
        <button className="staff-link" onClick={login}>Masuk Petugas</button>
        <Button kind="green" onClick={startReport}>Buat Laporan</Button>
      </div>
    </header>
  )
}

function PublicHome({ start, track, info }: { start: () => void; track: () => void; info: () => void }) {
  return (
    <main className="public-main">
      <section className="public-hero">
        <div className="hero-copy">
          <div className="eyebrow light"><Icon name="shield" size={14} /> RUANG AMAN KAMPUS</div>
          <h1>Anda tidak harus<br />menghadapinya sendiri.</h1>
          <p>Ruang pelaporan dan panduan yang suportif untuk warga kampus. Gunakan satu alur pelaporan privat tanpa perlu membuat akun.</p>
          <div className="hero-actions">
            <Button onClick={start} icon="arrow">Buat laporan</Button>
            <Button kind="ghost" onClick={track}><Icon name="search" size={16} /> Lacak laporan</Button>
          </div>
          <div className="prototype-note"><Icon name="help" size={14} /> Laporan nyata tersimpan di database jika backend aktif; akun simulasi hanya untuk demo.</div>
        </div>
        <div className="hero-symbol">
          <div>
            <Icon name="shield" size={110} />
            <span><Icon name="heart" size={30} /></span>
          </div>
        </div>
      </section>
      <section className="public-section">
        <div className="public-title">
          <span>LAYANAN UNTUK ANDA</span>
          <h2>Dukungan pada setiap langkah</h2>
          <p>Pilih layanan sesuai kebutuhan dan kendali Anda.</p>
        </div>
        <div className="public-services">
          <button><i className="rose"><Icon name="heart" /></i><h3>Pendampingan Psikologis</h3><p>Dukungan empatik melalui petugas yang ditugaskan.</p><b>Pelajari alur <Icon name="arrow" size={14} /></b></button>
          <button><i className="gold"><Icon name="scale" /></i><h3>Bantuan Hukum</h3><p>Informasi pendampingan hukum sesuai kebutuhan.</p><b>Pelajari alur <Icon name="arrow" size={14} /></b></button>
          <button onClick={info}><i className="blue"><Icon name="book" /></i><h3>Informasi & Panduan</h3><p>Materi edukasi hak, pelaporan, dan pencegahan.</p><b>Buka informasi <Icon name="arrow" size={14} /></b></button>
        </div>
      </section>
      <section className="how-it-works">
        <div className="public-title"><span>ALUR SEDERHANA</span><h2>Anda tetap memegang kendali</h2></div>
        <div>
          {["Pilih cara melapor", "Ceritakan kejadian", "Simpan ID laporan", "Lacak dengan verifikasi"].map((x, i) => (
            <article key={x}><b>{String(i + 1).padStart(2, "0")}</b><span>{x}</span></article>
          ))}
        </div>
      </section>
    </main>
  )
}

function Tracker({ reports, openChat }: { reports: DemoReport[]; openChat: (r: DemoReport) => void }) {
  const [id, setId] = useState(""), [phone, setPhone] = useState(""),
    [result, setResult] = useState<DemoReport | null>(null),
    [error, setError] = useState(""), [loading, setLoading] = useState(false)

  const verify = async (e: FormEvent) => {
    e.preventDefault()
    setError(""); setResult(null); setLoading(true)
    try {
      const res = await Api.lacakLaporan(id.trim(), phone.trim())
      const lap = res.laporan
      const demoFromApi: DemoReport = {
        id: lap.nomor_tiket,
        idLaporan: lap.id_laporan,
        data: { method: "Pelaporan privat", role: lap.peran_pelapor, reporterName: "", reporterGender: lap.jenis_kelamin, type: "", date: "", time: "", location: "", perpetratorCategory: "", perpetratorIdentity: "", perpetratorGender: "", perpetratorDescription: "", story: "", files: [], phone: phone.trim(), email: "", agree: true },
        submittedAt: lap.created_at,
        status: statusDbToUi(lap.status_laporan),
        statusDb: lap.status_laporan,
        verified: lap.status_laporan !== "baru",
        assigned: lap.rujukan_aktif.length > 0,
        assignedType: null,
        assignedTo: null,
        distributionStatus: lap.rujukan_aktif.length > 0 ? "Ditugaskan" : "Belum didistribusikan",
        statusDescription: lap.riwayat_status.length > 0 ? lap.riwayat_status[lap.riwayat_status.length - 1].keterangan : "Laporan diterima.",
        supportStarted: lap.status_laporan === "dalam_pendampingan",
        history: lap.riwayat_status.map((r) => ({ label: `${r.status_sebelumnya ?? "—"} → ${r.status_baru}`, at: r.created_at, actor: "Satgas PPKS" })),
        notifications: [{ label: "ID tiket dikirim ke email", state: "Terkirim" }],
        notes: [],
        isLive: true,
      }
      setResult(demoFromApi)
    } catch {
      const found = reports.find((r) => r.id.toLowerCase() === id.trim().toLowerCase())
      if (!found) { setError("ID laporan tidak ditemukan."); setLoading(false); return }
      if (found.data.phone.replace(/\D/g, "") !== phone.replace(/\D/g, "")) { setError("Verifikasi gagal. Nomor handphone tidak sesuai."); setLoading(false); return }
      setResult(found)
    }
    setLoading(false)
  }

  return (
    <main className="public-subpage">
      <div className="subpage-heading">
        <span className="eyebrow">PELACAKAN DENGAN VERIFIKASI</span>
        <h1>Lacak perkembangan laporan</h1>
        <p>ID saja tidak cukup. Masukkan nomor handphone yang digunakan saat melapor.</p>
      </div>
      <div className="tracker-grid">
        <form className="track-form" onSubmit={verify}>
          <div className="demo-tag">AKSES TERVERIFIKASI</div>
          <label>ID LAPORAN<input value={id} onChange={(e) => setId(e.target.value)} placeholder="PPKS-260314-DEMO" disabled={loading} /></label>
          <label>NOMOR HANDPHONE<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Nomor saat melapor" disabled={loading} /></label>
          {error && <Alert kind="error">{error}</Alert>}
          <Button type="submit" kind="green" icon="search" disabled={loading}>{loading ? "Memverifikasi..." : "Verifikasi & lacak"}</Button>
          <p className="demo-hint">Data contoh: <button type="button" onClick={() => { setId("PPKS-260314-DEMO"); setPhone("081234567890") }}>isi otomatis</button></p>
        </form>
        <section className="track-result">
          {!result ? (
            <Empty title="Status laporan tampil di sini" text="Verifikasi akses untuk menjaga informasi laporan." />
          ) : (
            <>
              <div className="result-head">
                <div><span>{result.id}</span><h2>{result.data.type || "Menunggu klasifikasi"}</h2></div>
                <b className="status done"><Icon name="clock" size={13} />{result.status}</b>
              </div>
              <div className="safe-summary">
                <strong>Ringkasan aman</strong>
                <p>Diterima {result.submittedAt}. Detail sensitif tidak ditampilkan.</p>
                <p><b>Keterangan:</b> {result.statusDescription}</p>
              </div>
              <div className="timeline">
                <h3>Riwayat status</h3>
                {result.history.map((h, i) => (
                  <div key={i}><i /><p><strong>{h.label}</strong><span>{h.at} · {h.actor}</span></p></div>
                ))}
              </div>
              <Button kind="green" onClick={() => openChat(result)} icon="message">Buka chat privat</Button>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

function PrivateChat({ report, back }: { report: DemoReport; back: () => void }) {
  const [draft, setDraft] = useState(""),
    [messages, setMessages] = useState<{ mine: boolean; text: string; time: string; sender: string }[]>([]),
    [loading, setLoading] = useState(false),
    [apiError, setApiError] = useState("")

  useEffect(() => {
    if (!report.data.phone) return
    Api.getPesanPublik(report.id, report.data.phone)
      .then((pesan) => setMessages(pesan.map((m) => ({
        mine: m.peran_pengirim === "pelapor",
        text: m.isi_pesan,
        time: new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        sender: m.nama_tampilan_pengirim,
      }))))
      .catch(() => setMessages([{ mine: false, text: "Ruang chat ini terikat khusus pada laporan Anda. Petugas akan membalas setelah laporan diverifikasi.", time: "—", sender: "Sistem" }]))
  }, [report.id, report.data.phone])

  const send = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft.trim() || loading) return
    setLoading(true); setApiError("")
    const optimistic = { mine: true, text: draft.trim(), time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }), sender: "Pelapor" }
    setMessages((prev) => [...prev, optimistic])
    const sent = draft.trim(); setDraft("")
    try { await Api.kirimPesanPublik(report.id, report.data.phone, sent) }
    catch (err) { setApiError(err instanceof Api.ApiError && err.status !== 0 ? err.message : "Pesan terkirim lokal. Backend diperlukan untuk menyimpan ke database.") }
    finally { setLoading(false) }
  }

  return (
    <main className="public-subpage chat-page">
      <button className="back-link" onClick={back}>← Kembali</button>
      <div className="chat-shell">
        <header>
          <div><span>CHAT PRIVAT · {report.id}</span><h2>{report.id}</h2></div>
          <b><i /> Akses terverifikasi</b>
        </header>
        <div className="public-chat-body">
          {messages.map((m, i) => (
            <div className={`message ${m.mine ? "mine" : ""}`} key={i}>
              {!m.mine && <small className="msg-sender">{m.sender}</small>}
              <p>{m.text}</p><span>{m.time}</span>
            </div>
          ))}
        </div>
        {apiError && <div className="form-alert error" style={{ margin: "0 16px 8px" }}><Icon name="help" size={14} /> {apiError}</div>}
        <form className="composer" onSubmit={send}>
          <div className="composer-input"><Icon name="message" size={16} /><input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tulis pesan ke petugas..." disabled={loading} /></div>
          <Button type="submit" kind="green" icon="send" disabled={loading}>{loading ? "..." : "Kirim"}</Button>
        </form>
      </div>
    </main>
  )
}

const faqs = [
  ["Apakah saya perlu membuat akun?", "Tidak. Pelapor dapat membuat laporan tanpa login."],
  ["Kontak apa yang wajib diisi?", "Email dan nomor handphone wajib untuk verifikasi serta notifikasi ID laporan."],
  ["Apakah data tersimpan permanen?", "Jika backend aktif, laporan tersimpan di database. Jika backend tidak tersedia dan Anda memilih simulasi, data hanya ada selama sesi browser yang sama."],
  ["Mengapa tidak ada kontak darurat?", "Prototype tidak menampilkan kanal yang belum diverifikasi resmi."],
]
function HelpCenter() {
  const [open, setOpen] = useState(0)
  return (
    <main className="public-subpage">
      <div className="subpage-heading">
        <span className="eyebrow">PUSAT BANTUAN</span>
        <h1>Ada yang ingin Anda pahami?</h1>
        <p>Panduan menggunakan prototype Sahabat Kampus.</p>
      </div>
      <section className="help-grid">
        <div className="guide-card">
          <Icon name="book" size={30} />
          <h2>Panduan penggunaan</h2>
          <ol>
            <li>Buat laporan tanpa login.</li>
            <li>Simpan ID laporan.</li>
            <li>Lacak dengan ID dan nomor HP.</li>
            <li>Buka chat setelah verifikasi.</li>
          </ol>
        </div>
        <div className="faq-list">
          {faqs.map((f, i) => (
            <article className={open === i ? "open" : ""} key={f[0]}>
              <button onClick={() => setOpen(open === i ? -1 : i)}><span>{f[0]}</span><Icon name="chevron" size={17} /></button>
              {open === i && <p>{f[1]}</p>}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

// ─────────────────────────────────────────────
// Staff Login
// ─────────────────────────────────────────────
function StaffLogin({ enter, close }: { enter: (r: Role, info: PetugasInfo) => void; close: () => void }) {
  const [show, setShow] = useState(false),
    [loading, setLoading] = useState<Role | "login" | null>(null),
    [error, setError] = useState(""),
    [username, setUsername] = useState(""),
    [password, setPassword] = useState("")

  useEffect(() => {
    document.body.classList.add("modal-open")
    return () => document.body.classList.remove("modal-open")
  }, [])

  const tryLogin = async () => {
    if (!username.trim() || !password.trim()) { setError("Username dan password wajib diisi, atau gunakan akun simulasi."); return }
    setLoading("login"); setError("")
    try {
      const res = await Api.login(username.trim(), password.trim())
      const { id_petugas, nama_lengkap, role, bidang, unit_kerja } = res.petugas
      let mapped: Role = "admin"
      if (role === "pendamping") mapped = bidang === "hukum" ? "legal" : "psychologist"
      enter(mapped, { id_petugas, nama_lengkap, role, bidang, unit_kerja, isLive: true })
    } catch (e) {
      setError(e instanceof Api.ApiError && e.status !== 0 ? e.message : "Backend tidak terjangkau — gunakan akun simulasi.")
    } finally { setLoading(null) }
  }

  const demo = (r: Role) => {
    setLoading(r)
    const info: PetugasInfo = { id_petugas: 0, nama_lengkap: roleLabel(r), role: r === "admin" ? "admin" : "pendamping", bidang: r === "legal" ? "hukum" : r === "psychologist" ? "psikolog" : null, unit_kerja: "Satgas PPKS UINSA", isLive: false }
    setTimeout(() => enter(r, info), 450)
  }

  return (
    <div className="login-screen">
      <button className="login-back" onClick={close}>← Kembali ke area publik</button>
      <section className="login-card">
        <Brand />
        <div className="demo-tag">LOGIN PETUGAS</div>
        <h1>Masuk ke ruang kerja</h1>
        <p>Login menggunakan akun backend, atau pilih akun simulasi di bawah.</p>
        <label>USERNAME ATAU EMAIL<input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="siti.rahma@uinsa.ac.id" disabled={!!loading} /></label>
        <label>PASSWORD
          <div>
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" disabled={!!loading} onKeyDown={(e) => e.key === "Enter" && tryLogin()} />
            <button type="button" onClick={() => setShow(!show)}>{show ? "Sembunyikan" : "Tampilkan"}</button>
          </div>
        </label>
        {error && <Alert kind="error">{error}</Alert>}
        <Button kind="green" disabled={!!loading} onClick={tryLogin}>{loading === "login" ? "Memuat..." : "Masuk"}</Button>
        <div className="demo-accounts">
          <span>AKUN SIMULASI (tanpa backend)</span>
          <button onClick={() => demo("admin")} disabled={!!loading}><b>Admin PPKS</b><small>{loading === "admin" ? "Memuat..." : "Masuk dashboard admin →"}</small></button>
          <button onClick={() => demo("psychologist")} disabled={!!loading}><b>Pendamping Psikolog</b><small>{loading === "psychologist" ? "Memuat..." : "Masuk dashboard psikolog →"}</small></button>
          <button onClick={() => demo("legal")} disabled={!!loading}><b>Pendamping Hukum</b><small>{loading === "legal" ? "Memuat..." : "Masuk dashboard hukum →"}</small></button>
        </div>
      </section>
    </div>
  )
}

// ─────────────────────────────────────────────
// Internal Portal (admin & pendamping)
// ─────────────────────────────────────────────
const adminMenu: InternalPage[] = ["Dashboard", "Daftar Laporan", "Kelola Pengguna", "Chat", "Statistik Kasus", "Report", "Peta Lokasi Rawan"]
const counselorMenu: InternalPage[] = ["Dashboard", "Kasus Ditugaskan", "Chat", "Pendampingan"]

function InternalPortal({ role, petugas, reports, setReports, logout }: {
  role: Role
  petugas: PetugasInfo
  reports: DemoReport[]
  setReports: (r: DemoReport[]) => void
  logout: () => void
}) {
  const [page, setPage] = useState<InternalPage>("Dashboard"),
    [selected, setSelected] = useState<DemoReport | null>(null),
    [chatTarget, setChatTarget] = useState("")

  const menu = role === "admin" ? adminMenu : counselorMenu

  const assignedReports = role === "admin"
    ? reports
    : reports.filter((r) => r.assignedTo && companionsFallback.find((c) => c.id === r.assignedTo)?.role === role)

  const openReport = (r: DemoReport) => { setSelected(r); setPage(role === "admin" ? "Daftar Laporan" : "Kasus Ditugaskan") }

  const update = (id: string, c: Partial<DemoReport>, event?: string) =>
    setReports(reports.map((r) => r.id === id
      ? { ...r, ...c, history: event ? [...r.history, { label: event, at: new Date().toLocaleString("id-ID"), actor: petugas.nama_lengkap }] : r.history }
      : r))

  const current = selected && reports.find((r) => r.id === selected.id)

  const pageIcon = (p: InternalPage) => {
    if (p === "Dashboard") return "home"
    if (p === "Chat") return "message"
    if (p.includes("Peta")) return "map"
    if (p.includes("Statistik")) return "calendar"
    if (p === "Report") return "book"
    if (p === "Kelola Pengguna") return "user"
    return "file"
  }

  return (
    <div className="internal-shell">
      <aside className="internal-sidebar">
        <Brand />
        <div className="role-badge">
          <Icon name={role === "admin" ? "shield" : role === "legal" ? "scale" : "heart"} size={17} />
          <div>
            <small>{petugas.isLive ? "TERHUBUNG DATABASE" : "MODE SIMULASI"}</small>
            <strong>{roleLabel(role)}</strong>
          </div>
        </div>
        <nav>
          {menu.map((p) => (
            <button className={page === p ? "active" : ""} key={p} onClick={() => { setPage(p); setSelected(null) }}>
              <Icon name={pageIcon(p) as "home" | "file" | "message" | "book" | "map" | "shield" | "plus" | "arrow" | "clock" | "check" | "lock" | "heart" | "scale" | "bot" | "bell" | "help" | "chevron" | "search" | "send" | "upload" | "user" | "calendar" | "close"} size={18} />
              <span>{p}</span>
            </button>
          ))}
        </nav>
        <button className="internal-logout" onClick={logout}>{petugas.isLive ? "Keluar" : "Keluar simulasi"}</button>
      </aside>
      <div className="internal-workspace">
        <header className="internal-header">
          <div>
            <span>{role === "admin" ? "AREA ADMIN PPKS" : `AREA ${roleLabel(role).toUpperCase()}`}</span>
            <h1>{current ? "Detail Laporan" : page}</h1>
          </div>
          <div className="internal-profile">
            <span>{petugas.nama_lengkap.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
            <div>
              <strong>{petugas.nama_lengkap}</strong>
              <small>{petugas.isLive ? petugas.unit_kerja : "Akun simulasi"}</small>
            </div>
          </div>
        </header>
        {current ? (
          <ReportDetail role={role} report={current} petugas={petugas} update={update} back={() => setSelected(null)} />
        ) : (
          <>
            {page === "Dashboard" && <Dashboard role={role} petugas={petugas} reports={reports} open={openReport} />}
            {page === "Daftar Laporan" && <ReportListPage reports={reports} petugas={petugas} open={setSelected} openChat={(id) => { setChatTarget(id); setPage("Chat") }} />}
            {page === "Kasus Ditugaskan" && <ReportListPage reports={assignedReports} petugas={petugas} open={setSelected} assigned />}
            {page === "Statistik Kasus" && <Stats petugas={petugas} />}
            {page === "Report" && <FlexibleReport petugas={petugas} />}
            {page === "Kelola Pengguna" && <KelolaPengguna petugas={petugas} />}
            {page === "Peta Lokasi Rawan" && (
              <div className="embedded-map">
                <div className="data-label">ILUSTRASI / DATA CONTOH · TANPA TITIK PRESISI</div>
                <SafeMap />
              </div>
            )}
            {page === "Chat" && <InternalChat petugas={petugas} initialId={chatTarget} />}
            {page === "Pendampingan" && <PendampinganPage role={role} petugas={petugas} simReports={assignedReports} simUpdate={update} />}
          </>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────────
function Dashboard({ role, petugas, reports, open }: { role: Role; petugas: PetugasInfo; reports: DemoReport[]; open: (r: DemoReport) => void }) {
  const [apiStats, setApiStats] = useState<Record<string, number> | null>(null)
  const [tren, setTren] = useState<{ bulan: string; total: number }[]>([])
  const [loadingStats, setLoadingStats] = useState(false)
  const [statsError, setStatsError] = useState("")
  const [apiReports, setApiReports] = useState<DemoReport[] | null>(null)
  const [loadingReports, setLoadingReports] = useState(false)
  const [reportsError, setReportsError] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (role !== "admin" || !petugas.isLive) return
    setLoadingStats(true)
    setStatsError("")
    Api.getStatistikDashboard()
      .then((res) => { setApiStats(res.data.distribusi_status); setTren(res.data.tren_bulanan) })
      .catch((error) => {
        setApiStats(null)
        setStatsError(error instanceof Error ? error.message : "Gagal memuat statistik dari server.")
      })
      .finally(() => setLoadingStats(false))
  }, [role, petugas.isLive])

  useEffect(() => {
    if (role !== "admin" || !petugas.isLive) return
    let active = true
    setLoadingReports(true)
    setReportsError("")
    Api.getLaporan()
      .then((items) => {
        if (active) setApiReports(items.map(mapApiReport))
      })
      .catch((error) => {
        if (!active) return
        setApiReports([])
        setReportsError(error instanceof Error ? error.message : "Gagal memuat laporan dari server.")
      })
      .finally(() => {
        if (active) setLoadingReports(false)
      })
    return () => { active = false }
  }, [role, petugas.isLive, refreshKey])

  const list = role === "admin"
    ? petugas.isLive ? apiReports ?? [] : reports
    : reports.filter((r) => r.assignedTo && companionsFallback.find((c) => c.id === r.assignedTo)?.role === role)

  const dist = apiStats ?? {}
  const liveReports = apiReports ?? []
  const stats = role === "admin"
    ? [
        ["Total laporan", dist._total ?? (petugas.isLive ? liveReports.length : reports.length), "file"],
        ["Laporan baru", dist._baru ?? dist.baru ?? (petugas.isLive
          ? liveReports.filter((r) => r.statusDb === "baru").length
          : reports.filter((r) => !r.verified).length), "bell"],
        ["Dalam proses", dist._dalam_proses ?? (petugas.isLive
          ? liveReports.filter((r) => ["terverifikasi", "ditugaskan", "dalam_pendampingan"].includes(r.statusDb ?? "")).length
          : reports.filter((r) => ["Dalam Verifikasi", "Dalam Penanganan"].includes(r.status)).length), "clock"],
        ["Selesai", dist._selesai ?? dist.selesai ?? (petugas.isLive
          ? liveReports.filter((r) => r.statusDb === "selesai").length
          : reports.filter((r) => r.status === "Selesai").length), "check"],
      ]
    : [
        ["Kasus ditugaskan", list.length, "file"],
        ["Perlu tindak lanjut", list.filter((r) => r.status === "Menunggu Tindak Lanjut").length, "clock"],
        ["Pendampingan berjalan", list.filter((r) => r.status === "Dalam Penanganan").length, "heart"],
        ["Selesai", list.filter((r) => r.status === "Selesai").length, "check"],
      ]

  return (
    <main className="internal-content">
      {!petugas.isLive && <div className="data-label" style={{ marginBottom: 12 }}>DATA CONTOH · TERSIMPAN SELAMA SESI</div>}
      {petugas.isLive && loadingStats && <div className="data-label" style={{ marginBottom: 12 }}>MEMUAT DATA DARI DATABASE...</div>}
      {petugas.isLive && !loadingReports && apiReports && !reportsError && <div className="data-label" style={{ marginBottom: 12 }}>DATA LIVE DARI DATABASE</div>}
      {statsError && <Alert kind="error">{statsError}</Alert>}
      {reportsError && <Alert kind="error">{reportsError}</Alert>}
      <section className="internal-stats">
        {stats.map(([x, n, icon]) => (
          <article key={x as string}>
            <span><Icon name={icon as "file" | "bell" | "clock" | "check" | "heart"} /></span>
            <strong>{n as number}</strong>
            <p>{x as string}</p>
          </article>
        ))}
      </section>
      <section className="dashboard-grid">
        <div className="internal-card">
          <Heading overline="LAPORAN TERBARU" title={role === "admin" ? "Daftar laporan masuk" : "Kasus yang ditugaskan"} />
          {loadingReports && petugas.isLive ? (
            <Empty title="Memuat laporan" text="Mengambil laporan terbaru dari database." />
          ) : reportsError ? null : list.length ? (
            <div className="compact-list">
              {list.slice(0, 8).map((r) => (
                <button key={r.id} onClick={() => open(r)}>
                  <span><strong>{r.id}</strong><small>{r.data.type || "Belum diklasifikasi"}</small></span>
                  <b className="status">{r.status}</b>
                </button>
              ))}
            </div>
          ) : <Empty
            title={role === "admin" ? "Belum ada laporan masuk" : "Belum ada kasus"}
            text={role === "admin" ? "Laporan yang dikirim akan tampil di sini." : "Kasus tampil setelah Admin membuat rujukan."}
          />}
          {role === "admin" && petugas.isLive && (
            <Button kind="outline" disabled={loadingReports} onClick={() => setRefreshKey((key) => key + 1)}>Muat ulang laporan</Button>
          )}
        </div>
        <div className="internal-card">
          <Heading overline="TREN BULANAN" title="6 bulan terakhir" />
          {tren.length > 0 ? (
            <div className="bar-chart">
              {tren.map((t) => {
                const max = Math.max(1, ...tren.map((x) => x.total))
                return (
                  <div key={t.bulan}>
                    <span style={{ fontSize: "9px" }}>{t.bulan}</span>
                    <i><b style={{ width: `${(t.total / max) * 100}%` }} /></i>
                    <strong>{t.total}</strong>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="activity">
              <Heading overline="AKTIVITAS" title="Riwayat terkini" />
              {list.flatMap((r) => r.history.map((h) => ({ ...h, id: r.id }))).slice(-4).reverse().map((h, i) => (
                <div key={i}><i /><p><strong>{h.label}</strong><span>{h.id} · {h.at}</span></p></div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

// ─────────────────────────────────────────────
// Daftar Laporan (tabel)
// ─────────────────────────────────────────────
function ReportListPage({ reports, petugas, open, openChat, assigned = false }: {
  reports: DemoReport[]
  petugas: PetugasInfo
  open: (r: DemoReport) => void
  openChat?: (id: string) => void
  assigned?: boolean
}) {
  const [q, setQ] = useState(""), [filter, setFilter] = useState("Semua")
  const [apiReports, setApiReports] = useState<DemoReport[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState("")

  useEffect(() => {
    if (!petugas.isLive) {
      setApiReports(null)
      setApiError("")
      return
    }
    let active = true
    setLoading(true)
    setApiError("")
    Api.getLaporan()
      .then((items) => {
        if (active) setApiReports(items.map(mapApiReport))
      })
      .catch((error) => {
        if (!active) return
        setApiReports([])
        setApiError(error instanceof Error ? error.message : "Gagal memuat laporan dari server.")
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [petugas.isLive])

  const source = petugas.isLive ? apiReports ?? [] : reports
  const visible = source.filter((r) =>
    (r.id.toLowerCase().includes(q.toLowerCase()) || r.data.type.toLowerCase().includes(q.toLowerCase())) &&
    (filter === "Semua" || r.status === filter),
  )

  return (
    <main className="internal-content">
      {!petugas.isLive && <div className="data-label" style={{ marginBottom: 10 }}>DATA CONTOH · TERSIMPAN SELAMA SESI</div>}
      {petugas.isLive && loading && <div className="data-label" style={{ marginBottom: 10 }}>MEMUAT DARI DATABASE...</div>}
      {petugas.isLive && !loading && apiReports && !apiError && <div className="data-label" style={{ marginBottom: 10 }}>DATA LIVE DARI DATABASE</div>}
      {apiError && <Alert kind="error">{apiError}</Alert>}
      <div className="table-tools">
        <label><Icon name="search" size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari ID atau jenis..." /></label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>Semua</option>
          <option>Dalam Verifikasi</option>
          <option>Dalam Penanganan</option>
          <option>Selesai</option>
        </select>
      </div>
      <div className="internal-card table-card">
        <Heading overline={petugas.isLive ? "DATA LIVE" : "DATA CONTOH"} title={assigned ? "Kasus yang ditugaskan" : "Daftar laporan"} />
        {loading && petugas.isLive ? (
          <Empty title="Memuat laporan" text="Mengambil data terbaru dari database." />
        ) : apiError ? null : visible.length ? (
          <div className="report-table">
            <div className="table-row table-head"><span>ID</span><span>Tanggal masuk</span><span>Jenis kejadian</span><span>Status</span><span>Aksi</span></div>
            {visible.map((r) => (
              <div className="table-row" key={r.id}>
                <strong>{r.id}</strong>
                <span>{r.submittedAt}</span>
                <span>{r.data.type || "Menunggu klasifikasi"}</span>
                <span className="status-stack"><b className="status">{r.status}</b><small>{r.distributionStatus}</small></span>
                <span className="table-actions">
                  <button onClick={() => open(r)}>Detail</button>
                  {openChat && <button onClick={() => openChat(r.id)}><Icon name="message" size={13} /> Chat</button>}
                </span>
              </div>
            ))}
          </div>
        ) : <Empty title="Tidak ada data" text="Ubah pencarian atau filter." />}
        <div className="pagination"><button disabled>←</button><b>1</b><button disabled>→</button></div>
      </div>
    </main>
  )
}

// ─────────────────────────────────────────────
// Detail Laporan
// ─────────────────────────────────────────────
function ReportDetail({ role, report, petugas, update, back }: {
  role: Role
  report: DemoReport
  petugas: PetugasInfo
  update: (id: string, c: Partial<DemoReport>, e?: string) => void
  back: () => void
}) {
  const [status, setStatus] = useState<Status>(report.status)
  const [notice, setNotice] = useState("")
  const [noticeKind, setNoticeKind] = useState<"success" | "error">("success")
  const [statusDescription, setStatusDescription] = useState(report.statusDescription)
  const [referralType, setReferralType] = useState<SupportType>(report.assignedType || "Psikolog")
  const [companionId, setCompanionId] = useState("")
  const [pendampingList, setPendampingList] = useState<Api.PendampingItem[]>([])
  const [loadingAction, setLoadingAction] = useState(false)
  const [detail, setDetail] = useState<Api.LaporanDetail | null>(null)

  // Muat detail dari DB jika tersedia
  useEffect(() => {
    if (!petugas.isLive || !report.idLaporan) return
    Api.getLaporanDetail(report.idLaporan)
      .then(setDetail)
      .catch(() => setDetail(null))
  }, [petugas.isLive, report.idLaporan])

  // Muat daftar pendamping dari DB
  useEffect(() => {
    if (!petugas.isLive) {
      const mapped = companionsFallback
        .filter((c) => c.service === referralType)
        .map((c) => ({ id_petugas: parseInt(c.id.split("-")[1] || "1"), nama_lengkap: c.name, jenis_kelamin: c.gender === "Perempuan" ? "perempuan" : "laki_laki", unit_kerja: c.unit, bidang: c.service === "Psikolog" ? "psikolog" as const : "hukum" as const, gelar_spesialisasi: "", is_tersedia: 1 }))
      setPendampingList(mapped)
      setCompanionId(mapped[0]?.id_petugas.toString() || "")
      return
    }
    const bidang: "psikolog" | "hukum" = referralType === "Psikolog" ? "psikolog" : "hukum"
    Api.getPendampingByBidang(bidang)
      .then((list) => { setPendampingList(list); setCompanionId(list[0]?.id_petugas.toString() || "") })
      .catch(() => setPendampingList([]))
  }, [referralType, petugas.isLive])

  const act = (msg: string, kind: "success" | "error", c: Partial<DemoReport>, e: string) => {
    update(report.id, c, e)
    setNotice(msg); setNoticeKind(kind)
    setTimeout(() => setNotice(""), 3000)
  }

  const handleVerifikasi = async () => {
    setLoadingAction(true)
    if (petugas.isLive && report.idLaporan) {
      try {
        await Api.verifikasiLaporan(report.idLaporan)
        act("Laporan berhasil diverifikasi dan tersimpan ke database.", "success", { verified: true, status: "Dalam Verifikasi", statusDb: "terverifikasi" }, "Laporan diverifikasi")
      } catch (e) {
        act(e instanceof Api.ApiError ? e.message : "Verifikasi gagal.", "error", {}, "")
      }
    } else {
      act("Laporan diverifikasi (simulasi).", "success", { verified: true, status: "Dalam Verifikasi" }, "Laporan diverifikasi")
    }
    setLoadingAction(false)
  }

  const handleDistribusi = async () => {
    if (!companionId) return
    setLoadingAction(true)
    const companion = pendampingList.find((c) => c.id_petugas.toString() === companionId)
    if (!companion) { setLoadingAction(false); return }
    if (petugas.isLive && report.idLaporan) {
      try {
        await Api.buatRujukan(report.idLaporan, {
          bidang_rujukan: referralType === "Psikolog" ? "psikolog" : "hukum",
          id_petugas_tujuan: companion.id_petugas,
          instruksi_penugasan: `Distribusi kasus ${report.id}`,
        })
        act(`Kasus berhasil didistribusikan ke ${companion.nama_lengkap} (tersimpan ke database).`, "success", { assigned: true, assignedType: referralType, distributionStatus: "Ditugaskan", statusDb: "ditugaskan", status: "Dalam Verifikasi" }, `Distribusi ${referralType} kepada ${companion.nama_lengkap}`)
      } catch (e) {
        act(e instanceof Api.ApiError ? e.message : "Distribusi gagal.", "error", {}, "")
      }
    } else {
      act(`Kasus didistribusikan ke ${companion.nama_lengkap} (simulasi).`, "success", { assigned: true, assignedType: referralType, assignedTo: companionsFallback.find((c) => c.name === companion.nama_lengkap)?.id ?? "", distributionStatus: "Ditugaskan" }, `Distribusi ${referralType} kepada ${companion.nama_lengkap}`)
    }
    setLoadingAction(false)
  }

  const statusDbMap: Record<Status, string> = {
    "Diterima": "baru",
    "Dalam Verifikasi": "terverifikasi",
    "Dalam Penanganan": "dalam_pendampingan",
    "Menunggu Tindak Lanjut": "terverifikasi",
    "Selesai": "selesai",
  }

  const handleSimpanStatus = async () => {
    if (!statusDescription.trim()) return
    setLoadingAction(true)
    if (petugas.isLive && report.idLaporan) {
      try {
        await Api.updateStatusLaporan(report.idLaporan, statusDbMap[status], statusDescription)
        act("Status diperbarui dan tersimpan ke database.", "success", { status, statusDescription, distributionStatus: status === "Selesai" ? "Selesai" : report.distributionStatus, notifications: [...report.notifications, { label: `Status: ${status}`, state: "Tersimpan ke DB" }] }, `Status diubah: ${status}`)
      } catch (e) {
        act(e instanceof Api.ApiError ? e.message : "Gagal memperbarui status.", "error", {}, "")
      }
    } else {
      act("Status diperbarui (simulasi).", "success", { status, statusDescription, distributionStatus: status === "Selesai" ? "Selesai" : report.distributionStatus, notifications: [...report.notifications, { label: `Status: ${status}`, state: "Simulasi terkirim" }] }, `Status diubah menjadi ${status}: ${statusDescription}`)
    }
    setLoadingAction(false)
  }

  const infoRow = (label: string, value: string) => (
    <div key={label}><dt>{label}</dt><dd>{value || "—"}</dd></div>
  )

  return (
    <main className="internal-content">
      <button className="back-link" onClick={back}>← Kembali</button>
      {notice && <Alert kind={noticeKind}>{notice}</Alert>}
      <div className="detail-layout">
        <section className="internal-card report-detail">
          <div className="detail-title">
            <div><span>{report.id}</span><h2>{detail ? String(detail.id_jenis_kejadian) : report.data.type || "Belum diklasifikasi"}</h2></div>
            <b className="status">{report.status}</b>
          </div>
          <div className="restricted">
            <Icon name="lock" size={16} />
            <p><strong>Akses terbatas.</strong> {petugas.isLive ? "Data sensitif dienkripsi dan hanya admin yang dapat melihat kontak pelapor." : "Informasi hanya untuk kebutuhan demo sesuai peran."}</p>
          </div>
          {detail ? (
            <>
              <h3>Informasi kejadian</h3>
              <dl>
                {infoRow("Nomor Tiket", detail.nomor_tiket)}
                {infoRow("Peran Pelapor", detail.peran_pelapor)}
                {infoRow("Tanggal Kejadian", detail.tanggal_kejadian)}
                {infoRow("Status", detail.status_laporan)}
                {infoRow("Jenis Kelamin Pelapor", detail.jenis_kelamin)}
              </dl>
              {detail.kronologi && (
                <><h3>Kronologi</h3><p className="story-copy">{detail.kronologi}</p></>
              )}
              {detail.terlapor?.length > 0 && (
                <>
                  <h3>Data Terlapor</h3>
                  {detail.terlapor.map((t, i) => (
                    <dl key={i}>
                      {infoRow("Kategori", t.kategori_terlapor)}
                      {infoRow("Jenis Kelamin", t.jenis_kelamin_terlapor)}
                      {infoRow("Identitas", t.identitas_diketahui)}
                      {t.deskripsi_tambahan && infoRow("Deskripsi", t.deskripsi_tambahan)}
                    </dl>
                  ))}
                </>
              )}
              {detail.riwayat_status?.length > 0 && (
                <>
                  <h3>Riwayat Status</h3>
                  <div className="timeline">
                    {detail.riwayat_status.map((r, i) => (
                      <div key={i}><i /><p><strong>{r.status_sebelumnya ?? "—"} → {r.status_baru}</strong><span>{r.keterangan} · {r.created_at}</span></p></div>
                    ))}
                  </div>
                </>
              )}
              {role === "admin" && detail.email_pelapor_plain && (
                <>
                  <h3>Kontak pelapor · terbatas</h3>
                  <div className="contact-restricted">{detail.no_hp_plain} {detail.email_pelapor_plain}</div>
                </>
              )}
            </>
          ) : (
            <>
              <h3>Informasi kejadian</h3>
              <dl>
                {infoRow("Metode", report.data.method)}
                {infoRow("Peran", report.data.role)}
                {infoRow("Waktu", `${report.data.date} ${report.data.time}`)}
                {infoRow("Lokasi umum", report.data.location)}
                {infoRow("Jenis kelamin pelapor", report.data.reporterGender || "Tidak dicantumkan")}
                {infoRow("Status distribusi", report.distributionStatus)}
              </dl>
              <h3>Deskripsi pelaku</h3>
              <dl>
                {infoRow("Kategori", report.data.perpetratorCategory)}
                {infoRow("Jenis kelamin", report.data.perpetratorGender || "Belum diketahui")}
                {infoRow("Identitas", report.data.perpetratorIdentity || "Belum diketahui")}
                {infoRow("Deskripsi", report.data.perpetratorDescription)}
              </dl>
              <h3>Kronologi</h3>
              <p className="story-copy">{report.data.story}</p>
              <h3>Lampiran</h3>
              {report.data.files.map((f) => <div className="attachment-row" key={f.name}><Icon name="file" size={16} />{f.name} · {f.size}</div>)}
              {role === "admin" && <><h3>Kontak pelapor · terbatas</h3><div className="contact-restricted">{report.data.phone} {report.data.email}</div></>}
            </>
          )}
        </section>
        <aside className="detail-actions">
          <section className="internal-card">
            <h3>{role === "admin" ? "Tindakan Admin" : "Pendampingan"}</h3>
            {role === "admin" ? (
              <>
                <Button kind="green" disabled={report.verified || loadingAction} onClick={handleVerifikasi}>
                  {loadingAction ? "Memproses..." : report.verified ? "Sudah diverifikasi" : "Verifikasi laporan"}
                </Button>
                <Button kind="outline" disabled={!report.verified || loadingAction} onClick={handleDistribusi}>
                  {loadingAction ? "Memproses..." : report.assigned ? "Perbarui distribusi" : "Distribusikan kasus"}
                </Button>
                <label>JENIS PENDAMPING
                  <select value={referralType} onChange={(e) => { setReferralType(e.target.value as SupportType); setCompanionId("") }}>
                    <option>Psikolog</option>
                    <option>Hukum</option>
                  </select>
                </label>
                <label>PETUGAS PENDAMPING
                  <select value={companionId} onChange={(e) => setCompanionId(e.target.value)}>
                    {pendampingList.length === 0 && <option value="">Memuat daftar...</option>}
                    {pendampingList.map((item) => (
                      <option value={item.id_petugas.toString()} key={item.id_petugas}>
                        {item.nama_lengkap} · {item.jenis_kelamin === "perempuan" ? "P" : "L"} · {item.is_tersedia ? "Tersedia" : "Tidak tersedia"}
                      </option>
                    ))}
                  </select>
                </label>
                <label>PERBARUI STATUS
                  <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
                    {(["Diterima", "Dalam Verifikasi", "Dalam Penanganan", "Menunggu Tindak Lanjut", "Selesai"] as Status[]).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label>KETERANGAN STATUS (wajib)
                  <textarea rows={4} value={statusDescription} onChange={(e) => setStatusDescription(e.target.value)} placeholder="Jelaskan perkembangan atau alasan perubahan status" />
                </label>
                <Button disabled={!statusDescription.trim() || loadingAction} onClick={handleSimpanStatus}>
                  {loadingAction ? "Menyimpan..." : "Simpan status"}
                </Button>
              </>
            ) : (
              <div className="support-direction"><Icon name="arrow" size={16} /><p>Mulai dan kelola proses melalui menu <b>Pendampingan</b>. Status saat ini: {report.distributionStatus}.</p></div>
            )}
          </section>
          <section className="internal-card history-card">
            <h3>Riwayat</h3>
            {report.history.map((h, i) => <div key={i}><i /><p><strong>{h.label}</strong><span>{h.at}<br />{h.actor}</span></p></div>)}
          </section>
          <section className="internal-card">
            <h3>Notifikasi</h3>
            {report.notifications.map((n, i) => <p className="notification-row" key={i}><span>{n.label}</span><b>{n.state}</b></p>)}
            <small className="integration-note">{petugas.isLive ? "Notifikasi email memerlukan konfigurasi SMTP." : "Pengiriman nyata membutuhkan backend."}</small>
          </section>
        </aside>
      </div>
    </main>
  )
}

// ─────────────────────────────────────────────
// Statistik
// ─────────────────────────────────────────────
function Stats({ petugas }: { petugas: PetugasInfo }) {
  const [apiStats, setApiStats] = useState<Record<string, number> | null>(null)
  const [tren, setTren] = useState<{ bulan: string; total: number }[]>([])

  useEffect(() => {
    if (!petugas.isLive) return
    Api.getStatistikDashboard()
      .then((res) => { setApiStats(res.data.distribusi_status); setTren(res.data.tren_bulanan) })
      .catch(() => setApiStats(null))
  }, [petugas.isLive])

  const rows: [string, number][] = apiStats
    ? [
        ["Baru", apiStats.baru ?? 0],
        ["Terverifikasi", apiStats.terverifikasi ?? 0],
        ["Ditugaskan", apiStats.ditugaskan ?? 0],
        ["Dalam Pendampingan", apiStats.dalam_pendampingan ?? 0],
        ["Selesai", apiStats.selesai ?? 0],
      ]
    : [["Baru", 0], ["Verifikasi", 0], ["Penanganan", 0], ["Selesai", 0]]
  const max = Math.max(1, ...rows.map((r) => r[1]))

  return (
    <main className="internal-content">
      <div className="data-label">{petugas.isLive && apiStats ? "DATA LIVE DARI DATABASE" : "DATA CONTOH · ANONIM / AGREGAT"}</div>
      <section className="internal-card chart-card">
        <Heading overline="RINGKASAN KASUS" title="Distribusi status laporan" />
        <div className="bar-chart">
          {rows.map(([x, n]) => (
            <div key={x}><span>{x}</span><i><b style={{ width: `${(n / max) * 100}%` }} /></i><strong>{n}</strong></div>
          ))}
        </div>
      </section>
      {tren.length > 0 && (
        <section className="internal-card chart-card" style={{ marginTop: 14 }}>
          <Heading overline="TREN 6 BULAN" title="Laporan masuk per bulan" />
          <div className="bar-chart">
            {tren.map((t) => {
              const m = Math.max(1, ...tren.map((x) => x.total))
              return <div key={t.bulan}><span style={{ fontSize: "9px" }}>{t.bulan}</span><i><b style={{ width: `${(t.total / m) * 100}%` }} /></i><strong>{t.total}</strong></div>
            })}
          </div>
        </section>
      )}
    </main>
  )
}

// ─────────────────────────────────────────────
// Report & Ekspor
// ─────────────────────────────────────────────
function FlexibleReport({ petugas }: { petugas: PetugasInfo }) {
  const [periodeMulai, setPeriodeMulai] = useState(""),
    [periodeSelesai, setPeriodeSelesai] = useState(""),
    [eksporStatus, setEksporStatus] = useState<"idle" | "loading" | "done" | "error">("idle"),
    [eksporMsg, setEksporMsg] = useState(""),
    [eksporData, setEksporData] = useState<{ total_data: number; nama_file: string } | null>(null)

  const handleEkspor = async () => {
    if (!periodeMulai || !periodeSelesai) { setEksporMsg("Pilih rentang tanggal terlebih dahulu."); setEksporStatus("error"); return }
    setEksporStatus("loading"); setEksporMsg("")
    try {
      const res = await Api.eksporReport(periodeMulai, periodeSelesai)
      setEksporData({ total_data: res.total_data, nama_file: res.nama_file })
      setEksporMsg(`Log ekspor dicatat ke database: ${res.nama_file} · ${res.total_data} laporan.`)
      setEksporStatus("done")
    } catch (e) {
      setEksporMsg(e instanceof Api.ApiError && e.status !== 0 ? e.message : "Backend tidak terjangkau. Pastikan server berjalan.")
      setEksporStatus("error")
    }
  }

  return (
    <main className="internal-content">
      <div className="data-label">REPORT DINAMIS · DATA ANONIM / AGREGAT{petugas.isLive ? " · TERSAMBUNG DATABASE" : ""}</div>
      <div className="report-filters">
        <label>DARI TANGGAL<input type="date" value={periodeMulai} max={periodeSelesai || undefined} onChange={(e) => setPeriodeMulai(e.target.value)} /></label>
        <label>SAMPAI TANGGAL<input type="date" value={periodeSelesai} min={periodeMulai || undefined} onChange={(e) => setPeriodeSelesai(e.target.value)} /></label>
        <Button kind="outline" icon="file" disabled={eksporStatus === "loading"} onClick={handleEkspor}>
          {eksporStatus === "loading" ? "Memproses..." : "Unduh report"}
        </Button>
      </div>
      {eksporMsg && <Alert kind={eksporStatus === "error" ? "error" : "success"}>{eksporMsg}</Alert>}
      <section className="annual-sheet">
        <div className="annual-cover">
          <Brand />
          <span>REPORT PENANGANAN</span>
          <h1>Ringkasan Laporan<br />Satgas PPKS</h1>
          <p>{periodeMulai && periodeSelesai ? `Periode: ${periodeMulai} s/d ${periodeSelesai} · Data anonim` : "Pilih rentang tanggal untuk ekspor"}</p>
        </div>
        <div className="annual-numbers">
          <div><strong>{eksporData?.total_data ?? "—"}</strong><span>Laporan diekspor</span></div>
          <div><strong>{periodeMulai || "—"}</strong><span>Dari tanggal</span></div>
          <div><strong>{periodeSelesai || "—"}</strong><span>Sampai tanggal</span></div>
        </div>
        {eksporData && <p style={{ padding: "12px 28px", fontSize: "10px", color: "var(--text)" }}>File: {eksporData.nama_file} · Log dicatat ke tabel ekspor_report dengan is_anonimisasi = 1.</p>}
        {!eksporData && <p style={{ padding: "12px 28px", fontSize: "10px", color: "var(--text)" }}>Log ekspor akan dicatat ke database dengan anonimisasi penuh. Unduhan file memerlukan library PDF/XLSX.</p>}
      </section>
    </main>
  )
}

// ─────────────────────────────────────────────
// Kelola Pengguna
// ─────────────────────────────────────────────
function KelolaPengguna({ petugas }: { petugas: PetugasInfo }) {
  const [list, setList] = useState<Api.PenggunaItem[]>([])
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState("")
  const [noticeKind, setNoticeKind] = useState<"success" | "error">("success")
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nama_lengkap: "", jenis_kelamin: "perempuan", email: "", username: "", password: "", role: "pendamping" as "admin" | "pendamping", bidang: "psikolog" as "psikolog" | "hukum", unit_kerja: "Satgas PPKS UINSA" })
  const [submitting, setSubmitting] = useState(false)

  const load = () => {
    setLoading(true)
    Api.getPengguna()
      .then(setList)
      .catch(() => setList([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { if (petugas.isLive) load() }, [petugas.isLive])

  const notify = (msg: string, kind: "success" | "error") => { setNotice(msg); setNoticeKind(kind); setTimeout(() => setNotice(""), 4000) }

  const handleBuat = async (e: FormEvent) => {
    e.preventDefault(); setSubmitting(true)
    try {
      await Api.buatPengguna({ ...form, bidang: form.role === "pendamping" ? form.bidang : undefined })
      notify("Pengguna baru berhasil dibuat.", "success")
      setShowForm(false)
      setForm({ nama_lengkap: "", jenis_kelamin: "perempuan", email: "", username: "", password: "", role: "pendamping", bidang: "psikolog", unit_kerja: "Satgas PPKS UINSA" })
      load()
    } catch (e) {
      notify(e instanceof Api.ApiError ? e.message : "Gagal membuat pengguna.", "error")
    } finally { setSubmitting(false) }
  }

  const handleNonaktifkan = async (id: number, nama: string) => {
    if (!confirm(`Nonaktifkan ${nama}?`)) return
    try {
      await Api.nonaktifkanPengguna(id)
      notify(`${nama} berhasil dinonaktifkan.`, "success")
      load()
    } catch (e) {
      notify(e instanceof Api.ApiError ? e.message : "Gagal menonaktifkan.", "error")
    }
  }

  const setF = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <main className="internal-content">
      <div className="data-label">{petugas.isLive ? "DATA LIVE DARI DATABASE" : "FITUR INI MEMERLUKAN LOGIN BACKEND"}</div>
      {notice && <Alert kind={noticeKind}>{notice}</Alert>}
      {!petugas.isLive ? (
        <div className="internal-card"><Empty title="Login backend diperlukan" text="Gunakan akun database aktif untuk mengelola pengguna." /></div>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700 }}>Daftar Petugas</h3>
            <Button kind="green" icon="plus" onClick={() => setShowForm(!showForm)}>Tambah Pengguna</Button>
          </div>
          {showForm && (
            <section className="internal-card" style={{ marginBottom: 14 }}>
              <Heading overline="FORM" title="Tambah pengguna baru" />
              <form onSubmit={handleBuat}>
                <div className="form-grid" style={{ marginTop: 10 }}>
                  <label className="full">NAMA LENGKAP<input value={form.nama_lengkap} onChange={(e) => setF("nama_lengkap", e.target.value)} required /></label>
                  <label>JENIS KELAMIN
                    <select value={form.jenis_kelamin} onChange={(e) => setF("jenis_kelamin", e.target.value)}>
                      <option value="perempuan">Perempuan</option>
                      <option value="laki_laki">Laki-laki</option>
                    </select>
                  </label>
                  <label>ROLE
                    <select value={form.role} onChange={(e) => setF("role", e.target.value as "admin" | "pendamping")}>
                      <option value="admin">Admin</option>
                      <option value="pendamping">Pendamping</option>
                    </select>
                  </label>
                  {form.role === "pendamping" && (
                    <label>BIDANG
                      <select value={form.bidang} onChange={(e) => setF("bidang", e.target.value as "psikolog" | "hukum")}>
                        <option value="psikolog">Psikolog</option>
                        <option value="hukum">Hukum</option>
                      </select>
                    </label>
                  )}
                  <label>EMAIL<input type="email" value={form.email} onChange={(e) => setF("email", e.target.value)} required /></label>
                  <label>USERNAME<input value={form.username} onChange={(e) => setF("username", e.target.value)} required /></label>
                  <label>PASSWORD<input type="password" value={form.password} onChange={(e) => setF("password", e.target.value)} required /></label>
                  <label className="full">UNIT KERJA<input value={form.unit_kerja} onChange={(e) => setF("unit_kerja", e.target.value)} /></label>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <Button type="submit" kind="green" disabled={submitting}>{submitting ? "Menyimpan..." : "Simpan pengguna"}</Button>
                  <Button kind="outline" onClick={() => setShowForm(false)}>Batal</Button>
                </div>
              </form>
            </section>
          )}
          <div className="internal-card table-card">
            <Heading overline={loading ? "MEMUAT..." : `${list.length} PETUGAS`} title="Daftar pengguna sistem" />
            {list.length > 0 ? (
              <div className="report-table">
                <div className="table-row table-head" style={{ gridTemplateColumns: "1.5fr 1fr 1fr 1fr .8fr" }}>
                  <span>Nama</span><span>Email</span><span>Role</span><span>Status</span><span>Aksi</span>
                </div>
                {list.map((u) => (
                  <div className="table-row" key={u.id_petugas} style={{ gridTemplateColumns: "1.5fr 1fr 1fr 1fr .8fr" }}>
                    <span>
                      <strong style={{ display: "block", fontSize: "11px" }}>{u.nama_lengkap}</strong>
                      <small style={{ color: "var(--text)", fontSize: "9px" }}>{u.bidang ? `Pendamping ${u.bidang}` : u.role}</small>
                    </span>
                    <span style={{ fontSize: "10px" }}>{u.email}</span>
                    <span><b className="status" style={{ background: u.role === "admin" ? "#e9f5ef" : "#faf1de", color: u.role === "admin" ? "var(--green)" : "var(--gold-dark)" }}>{u.role}</b></span>
                    <span><b className="status" style={{ background: u.is_active ? "#e9f5ef" : "#fdf0f0", color: u.is_active ? "var(--green)" : "var(--risk)" }}>{u.is_active ? "Aktif" : "Nonaktif"}</b></span>
                    <span className="table-actions">
                      {u.is_active === 1 && (
                        <button onClick={() => handleNonaktifkan(u.id_petugas, u.nama_lengkap)} style={{ color: "var(--risk)" }}>Nonaktifkan</button>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ) : !loading && <Empty title="Belum ada data pengguna" text="Tambah pengguna baru atau periksa koneksi." />}
          </div>
        </>
      )}
    </main>
  )
}

// ─────────────────────────────────────────────
// Chat Internal
// ─────────────────────────────────────────────
function InternalChat({ petugas, initialId = "" }: { petugas: PetugasInfo; initialId?: string }) {
  const [query, setQuery] = useState(""),
    [draft, setDraft] = useState(""),
    [apiRuang, setApiRuang] = useState<Api.RuangChatItem[]>([]),
    [apiPesan, setApiPesan] = useState<Api.PesanItem[]>([]),
    [selectedRuangId, setSelectedRuangId] = useState<number | null>(null),
    [pesanSearch, setPesanSearch] = useState(""),
    [chatError, setChatError] = useState("")
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    Api.getRuangChat(query || undefined)
      .then((ruang) => {
        setApiRuang(ruang)
        if (ruang.length > 0 && !selectedRuangId) {
          const target = initialId ? ruang.find((r) => r.nomor_tiket === initialId) : ruang[0]
          setSelectedRuangId(target?.id_ruang ?? ruang[0].id_ruang)
        }
      })
      .catch(() => setApiRuang([]))
  }, [query])

  useEffect(() => {
    if (!selectedRuangId) return
    Api.getPesanRuang(selectedRuangId, pesanSearch || undefined)
      .then(setApiPesan)
      .catch(() => setApiPesan([]))
  }, [selectedRuangId, pesanSearch])

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [apiPesan])

  const kirimPesan = async (e: FormEvent) => {
    e.preventDefault(); if (!draft.trim() || !selectedRuangId) return
    setChatError("")
    const opt = { id_pesan: Date.now(), id_ruang: selectedRuangId, peran_pengirim: "admin" as const, nama_tampilan_pengirim: petugas.nama_lengkap, isi_pesan: draft, is_read: 1, created_at: new Date().toISOString() }
    setApiPesan((p) => [...p, opt]); setDraft("")
    try {
      await Api.kirimPesanRuang(selectedRuangId, opt.isi_pesan)
      const updated = await Api.getPesanRuang(selectedRuangId); setApiPesan(updated)
    } catch (e) {
      setChatError(e instanceof Api.ApiError && e.status !== 0 ? e.message : "Pesan terkirim lokal. Backend diperlukan untuk menyimpan.")
    }
  }

  if (!petugas.isLive && apiRuang.length === 0) return (
    <main className="internal-content">
      <Alert kind="error">Login backend diperlukan untuk mengakses chat. Gunakan akun database aktif.</Alert>
    </main>
  )

  return (
    <main className="internal-content">
      <div className="internal-chat">
        <aside>
          <label className="chat-search"><Icon name="search" size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari tiket..." /></label>
          {apiRuang.length === 0 && <Empty title="Belum ada ruang chat" text="Ruang chat dibuat otomatis saat laporan masuk." />}
          {apiRuang.map((r) => (
            <button className={selectedRuangId === r.id_ruang ? "active" : ""} onClick={() => setSelectedRuangId(r.id_ruang)} key={r.id_ruang}>
              <strong>{r.nomor_tiket}</strong>
              <span>{r.jenis_ruang.replace(/_/g, " ")}</span>
              {r.unread_count > 0 && <b className="badge">{r.unread_count}</b>}
            </button>
          ))}
        </aside>
        <section>
          <header>
            <span>CHAT KASUS · {petugas.isLive ? "LIVE" : "SIMULASI"}</span>
            <h2>{apiRuang.find((r) => r.id_ruang === selectedRuangId)?.nomor_tiket ?? "—"}</h2>
          </header>
          <label className="chat-search" style={{ padding: "0 1rem" }}><Icon name="search" size={15} /><input value={pesanSearch} onChange={(e) => setPesanSearch(e.target.value)} placeholder="Cari isi pesan..." /></label>
          <div ref={bodyRef} style={{ flex: 1, background: "#f7f9f7", padding: "16px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
            {apiPesan.map((m) => (
              <div className={`message ${m.peran_pengirim !== "pelapor" ? "mine" : ""}`} key={m.id_pesan}>
                <small className="msg-sender">{m.nama_tampilan_pengirim}</small>
                <p>{m.isi_pesan}</p>
                <small>{new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</small>
              </div>
            ))}
            {apiPesan.length === 0 && <Empty title="Belum ada pesan" text="Mulai percakapan dengan mengirim pesan di bawah." />}
          </div>
          {chatError && <div className="form-alert error" style={{ margin: "0 12px 8px" }}><Icon name="help" size={14} /> {chatError}</div>}
          <form onSubmit={kirimPesan} style={{ display: "flex", gap: 8, padding: "11px", borderTop: "1px solid var(--border)" }}>
            <input style={{ flex: 1, border: "1px solid var(--border)", borderRadius: 8, padding: "0 11px", height: 40 }} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tulis pesan..." />
            <Button type="submit" kind="green">Kirim</Button>
          </form>
        </section>
      </div>
    </main>
  )
}

// ─────────────────────────────────────────────
// Pendampingan Page (pengganti Notes) — UC-16..18
// ─────────────────────────────────────────────

/**
 * State lokal yang merepresentasikan satu kasus pendampingan
 * yang sedang aktif di UI (dipilih dari daftar kasus).
 */
type KasusLokal = {
  idPenugasan: number
  idLaporan: number
  idPendampingan: number | null    // null = belum diisi dari DB
  nomorTiket: string
  statusPenugasan: string          // ditugaskan | aktif | selesai
  statusSesi: string               // belum_dimulai | berlangsung | selesai
  bidang: "psikolog" | "hukum"
  namaJenis: string
  tanggalKejadian: string
  idRuangChat: number | null       // id_ruang ruang chat ruang bidang
}

function PendampinganPage({
  role,
  petugas,
  simReports,
  simUpdate,
}: {
  role: Role
  petugas: PetugasInfo
  simReports: DemoReport[]
  simUpdate: (id: string, c: Partial<DemoReport>, e?: string) => void
}) {
  // ── Daftar kasus dari DB ──────────────────────────────────────────
  const [kasusList, setKasusList] = useState<KasusLokal[]>([])
  const [loadingKasus, setLoadingKasus] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)   // id_penugasan
  const [notice, setNotice] = useState("")
  const [noticeKind, setNoticeKind] = useState<"success" | "error">("success")

  // ── Sesi ─────────────────────────────────────────────────────────
  const jenisSesiOptions = role === "legal" ? JENIS_SESI_HUKUM : JENIS_SESI_PSIKOLOG
  const [jenisSesi, setJenisSesi] = useState(jenisSesiOptions[0])
  const [loadingMulai, setLoadingMulai] = useState(false)
  const [loadingSelesai, setLoadingSelesai] = useState(false)

  // ── Catatan ───────────────────────────────────────────────────────
  const [catatanResume, setCatatanResume] = useState("")
  const [catatanProgres, setCatatanProgres] = useState("")
  const [catatanRencana, setCatatanRencana] = useState("")
  const [catatanJadwal, setCatatanJadwal] = useState("")
  const [catatanTanggal, setCatatanTanggal] = useState(new Date().toISOString().slice(0, 10))
  const [loadingCatatan, setLoadingCatatan] = useState(false)
  const [catatanSaved, setCatatanSaved] = useState(false)

  // ── Chat privat ───────────────────────────────────────────────────
  const [draftPesan, setDraftPesan] = useState("")
  const [pesanList, setPesanList] = useState<Api.PesanItem[]>([])
  const [loadingPesan, setLoadingPesan] = useState(false)
  const [chatErr, setChatErr] = useState("")
  const chatBodyRef = useRef<HTMLDivElement>(null)

  const notify = (msg: string, kind: "success" | "error" = "success") => {
    setNotice(msg); setNoticeKind(kind)
    setTimeout(() => setNotice(""), 4000)
  }

  // ── Muat kasus dari DB ────────────────────────────────────────────
  const muatKasus = () => {
    if (!petugas.isLive) {
      // Fallback simulasi — bangun KasusLokal dari simReports
      const sim: KasusLokal[] = simReports.map((r, i) => ({
        idPenugasan: i + 1,
        idLaporan: i + 1,
        idPendampingan: r.supportStarted ? i + 1 : null,
        nomorTiket: r.id,
        statusPenugasan: r.distributionStatus === "Selesai" ? "selesai" : r.distributionStatus === "Pendampingan aktif" ? "aktif" : "ditugaskan",
        statusSesi: r.supportStarted ? "berlangsung" : "belum_dimulai",
        bidang: r.assignedType === "Hukum" ? "hukum" : "psikolog",
        namaJenis: r.data.type || "Belum diklasifikasi",
        tanggalKejadian: r.data.date,
        idRuangChat: null,
      }))
      setKasusList(sim)
      if (sim.length > 0 && !selectedId) setSelectedId(sim[0].idPenugasan)
      return
    }
    setLoadingKasus(true)
    Api.getKasusSaya()
      .then((items) => {
        const list: KasusLokal[] = items.map((item) => ({
          idPenugasan: item.id_penugasan,
          idLaporan: item.id_laporan,
          idPendampingan: item.id_pendampingan ?? null,
          nomorTiket: item.nomor_tiket,
          statusPenugasan: item.status_penugasan,
          statusSesi: item.status_sesi ?? "belum_dimulai",
          bidang: item.bidang_rujukan,
          namaJenis: item.nama_jenis || "Belum diklasifikasi",
          tanggalKejadian: item.tanggal_kejadian,
          idRuangChat: item.id_ruang_chat ?? null,
        }))
        setKasusList(list)
        if (list.length > 0 && !selectedId) setSelectedId(list[0].idPenugasan)
      })
      .catch(() => notify("Gagal memuat daftar kasus dari server.", "error"))
      .finally(() => setLoadingKasus(false))
  }

  useEffect(() => { muatKasus() }, [petugas.isLive])

  const kasus = kasusList.find((k) => k.idPenugasan === selectedId) ?? null

  // ── Muat pesan ruang chat saat kasus berubah ───────────────────────
  useEffect(() => {
    if (!kasus?.idRuangChat) { setPesanList([]); return }
    setLoadingPesan(true)
    Api.getPesanRuang(kasus.idRuangChat)
      .then(setPesanList)
      .catch(() => setPesanList([]))
      .finally(() => setLoadingPesan(false))
  }, [kasus?.idRuangChat])

  useEffect(() => {
    if (chatBodyRef.current) chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight
  }, [pesanList])

  // ── Mulai pendampingan ─────────────────────────────────────────────
  const handleMulai = async () => {
    if (!kasus) return
    setLoadingMulai(true)
    if (petugas.isLive) {
      try {
        const res = await Api.mulaiPendampingan(kasus.idPenugasan, jenisSesi)
        notify(`Pendampingan dimulai pukul ${res.mulai_at}. Status laporan diperbarui ke "dalam_pendampingan".`)
        // Perbarui state lokal
        setKasusList((prev) => prev.map((k) => k.idPenugasan === kasus.idPenugasan
          ? { ...k, statusSesi: "berlangsung", statusPenugasan: "aktif" }
          : k))
        // Muat ulang agar id_pendampingan tersedia dari server
        muatKasus()
      } catch (e) {
        notify(e instanceof Api.ApiError ? e.message : "Gagal memulai pendampingan.", "error")
      }
    } else {
      // Simulasi
      setKasusList((prev) => prev.map((k) => k.idPenugasan === kasus.idPenugasan
        ? { ...k, statusSesi: "berlangsung", statusPenugasan: "aktif", idPendampingan: kasus.idPenugasan }
        : k))
      simUpdate(kasus.nomorTiket, { supportStarted: true, status: "Dalam Penanganan", distributionStatus: "Pendampingan aktif" }, `Pendampingan dimulai — Jenis sesi: ${jenisSesi}`)
      notify("Pendampingan dimulai (simulasi).")
    }
    setLoadingMulai(false)
  }

  // ── Simpan catatan ─────────────────────────────────────────────────
  const handleSimpanCatatan = async (e: FormEvent) => {
    e.preventDefault()
    if (!kasus || !catatanResume.trim()) return
    setLoadingCatatan(true)
    if (petugas.isLive && kasus.idPendampingan) {
      try {
        await Api.tambahCatatanPendampingan(kasus.idPendampingan, {
          resume_rahasia: catatanResume,
          hasil_progres: catatanProgres || undefined,
          rencana_tindak_lanjut: catatanRencana || undefined,
          jadwal_tindak_lanjut: catatanJadwal || undefined,
          tanggal_pendampingan: catatanTanggal,
        })
        notify("Catatan tersimpan ke database (is_confidential = 1).")
        setCatatanResume(""); setCatatanProgres(""); setCatatanRencana(""); setCatatanJadwal("")
        setCatatanSaved(true); setTimeout(() => setCatatanSaved(false), 2500)
      } catch (e) {
        notify(e instanceof Api.ApiError ? e.message : "Gagal menyimpan catatan.", "error")
      }
    } else {
      // Simulasi
      const label = role === "legal" ? "Catatan Hukum" : "Catatan Psikolog"
      simUpdate(kasus.nomorTiket, {}, `${label} ditambahkan: ${catatanResume.slice(0, 60)}...`)
      notify("Catatan disimpan (simulasi — backend diperlukan untuk menyimpan ke DB).")
      setCatatanResume(""); setCatatanSaved(true); setTimeout(() => setCatatanSaved(false), 2500)
    }
    setLoadingCatatan(false)
  }

  // ── Kirim pesan chat ───────────────────────────────────────────────
  const handleKirimPesan = async (e: FormEvent) => {
    e.preventDefault()
    if (!draftPesan.trim() || !kasus?.idRuangChat) return
    setChatErr("")
    const optimistic: Api.PesanItem = { id_pesan: Date.now(), id_ruang: kasus.idRuangChat, peran_pengirim: "pendamping", nama_tampilan_pengirim: petugas.nama_lengkap, isi_pesan: draftPesan, is_read: 1, created_at: new Date().toISOString() }
    setPesanList((p) => [...p, optimistic]); setDraftPesan("")
    try {
      await Api.kirimPesanRuang(kasus.idRuangChat, optimistic.isi_pesan)
      const updated = await Api.getPesanRuang(kasus.idRuangChat); setPesanList(updated)
    } catch (e) {
      setChatErr(e instanceof Api.ApiError && e.status !== 0 ? e.message : "Pesan terkirim lokal.")
    }
  }

  // ── Selesaikan pendampingan ────────────────────────────────────────
  const handleSelesai = async () => {
    if (!kasus || !kasus.idPendampingan) { notify("ID pendampingan belum tersedia. Muat ulang halaman.", "error"); return }
    if (!confirm(`Selesaikan pendampingan untuk kasus ${kasus.nomorTiket}?\n\nTindakan ini akan:\n• Mengarsipkan ruang chat\n• Memperbarui status laporan ke "selesai" (jika tidak ada rujukan aktif lain)\n• Mencatat ke riwayat_status_laporan dan audit_aktivitas`)) return
    setLoadingSelesai(true)
    if (petugas.isLive) {
      try {
        const res = await Api.selesaikanPendampingan(kasus.idPendampingan)
        notify(`Pendampingan selesai pada ${res.selesai_at}. Ruang chat diarsipkan.`)
        setKasusList((prev) => prev.map((k) => k.idPenugasan === kasus.idPenugasan
          ? { ...k, statusSesi: "selesai", statusPenugasan: "selesai" }
          : k))
        setPesanList([])
      } catch (e) {
        notify(e instanceof Api.ApiError ? e.message : "Gagal menyelesaikan pendampingan.", "error")
      }
    } else {
      setKasusList((prev) => prev.map((k) => k.idPenugasan === kasus.idPenugasan
        ? { ...k, statusSesi: "selesai", statusPenugasan: "selesai" }
        : k))
      simUpdate(kasus.nomorTiket, { status: "Selesai", supportStarted: false, distributionStatus: "Selesai" }, "Pendampingan diselesaikan")
      notify("Pendampingan diselesaikan (simulasi).")
    }
    setLoadingSelesai(false)
  }

  const isSesiAktif = kasus?.statusSesi === "berlangsung"
  const isSesiSelesai = kasus?.statusSesi === "selesai"
  const isBelumMulai = kasus?.statusSesi === "belum_dimulai" || !kasus?.statusSesi
  const noteLabel = role === "legal" ? "Catatan Hukum" : "Catatan Psikolog"
  const bidangLabel = role === "legal" ? "Hukum" : "Psikolog"

  // ── Statistik ringkas ──────────────────────────────────────────────
  const statTugaskan = kasusList.filter((k) => k.statusPenugasan === "ditugaskan").length
  const statAktif    = kasusList.filter((k) => k.statusSesi === "berlangsung").length
  const statSelesai  = kasusList.filter((k) => k.statusPenugasan === "selesai").length

  return (
    <main className="internal-content">
      {/* Label koneksi */}
      <div className="data-label" style={{ marginBottom: 12 }}>
        {petugas.isLive ? `TERHUBUNG DATABASE · BIDANG ${bidangLabel.toUpperCase()}` : "DATA SIMULASI"}
      </div>

      {/* Notifikasi */}
      {notice && <Alert kind={noticeKind}>{notice}</Alert>}

      {/* Statistik */}
      <section className="internal-stats" style={{ marginBottom: 16 }}>
        {[
          ["Kasus ditugaskan", statTugaskan, "file"],
          ["Sedang ditangani", statAktif, "heart"],
          ["Kasus selesai", statSelesai, "check"],
        ].map(([label, val, icon]) => (
          <article key={label as string}>
            <span><Icon name={icon as "file" | "heart" | "check"} /></span>
            <strong>{val as number}</strong>
            <p>{label as string}</p>
          </article>
        ))}
      </section>

      <div className="detail-layout" style={{ gridTemplateColumns: "1fr 360px" }}>

        {/* ── Kolom kiri: daftar kasus + tindakan ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Daftar kasus */}
          <section className="internal-card">
            <Heading overline={loadingKasus ? "MEMUAT..." : `${kasusList.length} KASUS DITUGASKAN`} title="Kasus yang ditugaskan ke saya" />
            {kasusList.length === 0 && !loadingKasus && (
              <Empty title="Belum ada kasus" text={petugas.isLive ? "Admin perlu mendistribusikan kasus ke akun Anda." : "Kasus muncul setelah Admin membuat rujukan."} />
            )}
            {kasusList.length > 0 && (
              <div className="compact-list">
                {kasusList.map((k) => (
                  <button
                    key={k.idPenugasan}
                    className={selectedId === k.idPenugasan ? "active" : ""}
                    onClick={() => { setSelectedId(k.idPenugasan); setChatErr("") }}
                    style={{ borderLeft: selectedId === k.idPenugasan ? "3px solid var(--green)" : "3px solid transparent" }}
                  >
                    <span>
                      <strong>{k.nomorTiket}</strong>
                      <small style={{ display: "block", color: "var(--text)", fontSize: "9px", marginTop: 2 }}>
                        {k.namaJenis} · {k.tanggalKejadian}
                      </small>
                    </span>
                    <span style={{ display: "flex", flexDirection: "column", gap: 3, alignItems: "flex-end" }}>
                      <b className={`status ${k.statusSesi === "berlangsung" ? "done" : ""}`} style={{ fontSize: "8px" }}>
                        {k.statusSesi === "berlangsung" ? "Aktif" : k.statusSesi === "selesai" ? "Selesai" : "Menunggu"}
                      </b>
                      <small style={{ fontSize: "8px", color: "var(--text)" }}>{k.bidang}</small>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {kasus && (
            <>
              {/* Status & mulai sesi */}
              {isBelumMulai && (
                <section className="internal-card">
                  <div className="restricted">
                    <Icon name="lock" size={16} />
                    <p>Kasus <strong>{kasus.nomorTiket}</strong> telah didistribusikan ke Anda. Pilih jenis sesi dan mulai pendampingan.</p>
                  </div>
                  <label className="sesi-label" style={{ marginTop: 14 }}>
                    JENIS SESI{" "}
                    <span className={`sesi-badge ${role === "legal" ? "gold" : "rose"}`}>{bidangLabel}</span>
                    <select value={jenisSesi} onChange={(e) => setJenisSesi(e.target.value)} style={{ display: "block", width: "100%", marginTop: 6, height: 38, border: "1px solid var(--border)", borderRadius: 8, padding: "0 10px" }}>
                      {jenisSesiOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                  <div style={{ marginTop: 12 }}>
                    <Button kind="green" disabled={loadingMulai} onClick={handleMulai} icon="arrow">
                      {loadingMulai ? "Memproses..." : "Mulai pendampingan"}
                    </Button>
                  </div>
                  <small className="integration-note" style={{ marginTop: 8, display: "block" }}>
                    {petugas.isLive
                      ? "Menekan tombol ini akan menyimpan mulai_at = NOW() ke tabel pendampingan, memperbarui status_laporan ke dalam_pendampingan, dan mencatat ke riwayat_status + audit_aktivitas."
                      : "Simulasi — backend diperlukan untuk menyimpan ke database."}
                  </small>
                </section>
              )}

              {isSesiAktif && (
                <div className="sesi-active-badge">
                  <Icon name="check" size={14} />
                  <span>Sesi aktif · <b>{jenisSesi}</b> · Kasus {kasus.nomorTiket}</span>
                </div>
              )}

              {isSesiSelesai && (
                <div className="form-alert success">
                  <Icon name="check" size={14} />
                  <span>Pendampingan untuk kasus {kasus.nomorTiket} telah selesai.</span>
                </div>
              )}

              {/* Form catatan sesi */}
              <section className="internal-card">
                <div className="card-heading" style={{ marginBottom: 12 }}>
                  <div>
                    <span>{noteLabel.toUpperCase()} · RAHASIA (akses_terbatas = 1)</span>
                    <h2>Catatan sesi pendampingan</h2>
                  </div>
                </div>
                <div className="restricted" style={{ marginBottom: 12 }}>
                  <Icon name="lock" size={16} />
                  <p>Catatan ini hanya dapat dibaca oleh Anda. Admin dan Pendamping bidang lain tidak memiliki akses.</p>
                </div>
                <form onSubmit={handleSimpanCatatan}>
                  <label className="notes-form" style={{ display: "block", marginBottom: 10 }}>
                    <span style={{ fontSize: "8px", fontWeight: 800, letterSpacing: ".1em", color: "#667a72" }}>
                      TANGGAL PENDAMPINGAN
                    </span>
                    <input type="date" value={catatanTanggal} onChange={(e) => setCatatanTanggal(e.target.value)} style={{ display: "block", width: "100%", height: 38, border: "1px solid var(--border)", borderRadius: 8, padding: "0 10px", marginTop: 5 }} />
                  </label>
                  <label className="notes-form" style={{ display: "block", marginBottom: 10 }}>
                    <span style={{ fontSize: "8px", fontWeight: 800, letterSpacing: ".1em", color: "#667a72" }}>
                      RESUME RAHASIA <b style={{ color: "var(--risk)" }}>WAJIB</b>
                    </span>
                    <textarea
                      rows={5}
                      value={catatanResume}
                      onChange={(e) => setCatatanResume(e.target.value)}
                      disabled={!isSesiAktif}
                      placeholder={role === "legal" ? "Contoh: Klien menjelaskan kronologi kejadian. Diberikan informasi hak-hak korban..." : "Contoh: Asesmen kondisi emosional awal. Klien menunjukkan tanda kecemasan sedang..."}
                      style={{ display: "block", width: "100%", marginTop: 5, border: "1px solid var(--border)", borderRadius: 8, padding: "10px 12px", resize: "vertical" }}
                    />
                  </label>
                  <label className="notes-form" style={{ display: "block", marginBottom: 10 }}>
                    <span style={{ fontSize: "8px", fontWeight: 800, letterSpacing: ".1em", color: "#667a72" }}>HASIL PROGRES</span>
                    <textarea rows={2} value={catatanProgres} onChange={(e) => setCatatanProgres(e.target.value)} disabled={!isSesiAktif} placeholder="Contoh: Klien mulai terbuka dan merasa lebih tenang." style={{ display: "block", width: "100%", marginTop: 5, border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px", resize: "vertical" }} />
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                    <label style={{ display: "block" }}>
                      <span style={{ fontSize: "8px", fontWeight: 800, letterSpacing: ".1em", color: "#667a72" }}>RENCANA TINDAK LANJUT</span>
                      <input value={catatanRencana} onChange={(e) => setCatatanRencana(e.target.value)} disabled={!isSesiAktif} placeholder="Jadwalkan sesi lanjutan..." style={{ display: "block", width: "100%", height: 36, border: "1px solid var(--border)", borderRadius: 8, padding: "0 10px", marginTop: 5 }} />
                    </label>
                    <label style={{ display: "block" }}>
                      <span style={{ fontSize: "8px", fontWeight: 800, letterSpacing: ".1em", color: "#667a72" }}>JADWAL TINDAK LANJUT</span>
                      <input type="date" value={catatanJadwal} onChange={(e) => setCatatanJadwal(e.target.value)} disabled={!isSesiAktif} style={{ display: "block", width: "100%", height: 36, border: "1px solid var(--border)", borderRadius: 8, padding: "0 10px", marginTop: 5 }} />
                    </label>
                  </div>
                  {catatanSaved && <Alert kind="success">Catatan tersimpan.</Alert>}
                  <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                    <Button type="submit" kind="green" disabled={!catatanResume.trim() || !isSesiAktif || loadingCatatan}>
                      {loadingCatatan ? "Menyimpan..." : "Simpan catatan"}
                    </Button>
                    {isSesiAktif && (
                      <Button kind="outline" disabled={loadingSelesai} onClick={handleSelesai}>
                        {loadingSelesai ? "Memproses..." : "Selesaikan pendampingan"}
                      </Button>
                    )}
                  </div>
                  {!isSesiAktif && !isSesiSelesai && (
                    <small className="integration-note" style={{ marginTop: 8, display: "block" }}>Form catatan tersedia setelah sesi dimulai.</small>
                  )}
                </form>
              </section>
            </>
          )}
        </div>

        {/* ── Kolom kanan: Chat privat ── */}
        <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <section className="internal-card" style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 400 }}>
            <Heading overline="CHAT PRIVAT PENDAMPING–PELAPOR" title={kasus ? kasus.nomorTiket : "Pilih kasus"} />
            {!kasus ? (
              <Empty title="Pilih kasus" text="Klik salah satu kasus di sebelah kiri untuk membuka ruang chat." />
            ) : !kasus.idRuangChat && petugas.isLive ? (
              <Empty title="Ruang chat belum aktif" text="Ruang chat dibuat otomatis saat Admin mendistribusikan kasus ke Anda." />
            ) : (
              <>
                <div className="restricted" style={{ marginBottom: 8 }}>
                  <Icon name="lock" size={14} />
                  <p style={{ fontSize: "9px" }}>Pesan hanya terlihat oleh Anda dan pelapor. Pesan tersimpan ke tabel pesan_chat_privat.</p>
                </div>
                <div
                  ref={chatBodyRef}
                  style={{ flex: 1, background: "#f7f9f7", padding: "12px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, minHeight: 200, maxHeight: 320, borderRadius: 8 }}
                >
                  {loadingPesan && <p style={{ textAlign: "center", color: "var(--text)", fontSize: "10px" }}>Memuat pesan...</p>}
                  {!loadingPesan && pesanList.length === 0 && (
                    <Empty title="Belum ada pesan" text="Kirim pesan pertama untuk memulai percakapan dengan pelapor." />
                  )}
                  {pesanList.map((m) => (
                    <div key={m.id_pesan} className={`message ${m.peran_pengirim !== "pelapor" ? "mine" : ""}`}>
                      <small className="msg-sender">{m.nama_tampilan_pengirim}</small>
                      <p>{m.isi_pesan}</p>
                      <small>{new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</small>
                    </div>
                  ))}
                </div>
                {chatErr && <div className="form-alert error" style={{ margin: "4px 0" }}><Icon name="help" size={13} /> {chatErr}</div>}
                {kasus.idRuangChat && (
                  <form onSubmit={handleKirimPesan} style={{ display: "flex", gap: 8, marginTop: 8 }}>
                    <input
                      style={{ flex: 1, border: "1px solid var(--border)", borderRadius: 8, padding: "0 11px", height: 38, fontSize: "11px" }}
                      value={draftPesan}
                      onChange={(e) => setDraftPesan(e.target.value)}
                      placeholder="Tulis pesan ke pelapor..."
                    />
                    <Button type="submit" kind="green" icon="send">Kirim</Button>
                  </form>
                )}
                {!kasus.idRuangChat && !petugas.isLive && (
                  <p style={{ fontSize: "9px", color: "var(--text)", marginTop: 8 }}>Chat simulasi — id_ruang belum tersedia tanpa backend.</p>
                )}
              </>
            )}
          </section>
        </aside>
      </div>
    </main>
  )
}

// ─────────────────────────────────────────────
// Footer
// ─────────────────────────────────────────────
function Footer() {
  return (
    <footer className="public-footer">
      <Brand />
      <p>Tidak ada kanal kontak ditampilkan sebelum diverifikasi resmi.</p>
      <span>Data contoh bersifat fiktif; laporan nyata tersimpan permanen hanya jika backend aktif.</span>
    </footer>
  )
}

// ─────────────────────────────────────────────
// Root component
// ─────────────────────────────────────────────
export default function Prototype() {
  const [page, setPage] = useState<PublicPage>("Beranda"),
    [wizard, setWizard] = useState(false),
    [loginScreen, setLoginScreen] = useState(false),
    [role, setRole] = useState<Role | null>(null),
    [petugas, setPetugas] = useState<PetugasInfo | null>(null),
    [reports, setReports] = useState<DemoReport[]>(initialReports),
    [chat, setChat] = useState<DemoReport | null>(null)

  const nav = (p: PublicPage) => { setPage(p); setChat(null); window.scrollTo({ top: 0, behavior: "smooth" }) }

  if (loginScreen && !role)
    return (
      <StaffLogin
        close={() => setLoginScreen(false)}
        enter={(r, info) => { setRole(r); setPetugas(info); setLoginScreen(false) }}
      />
    )

  if (role && petugas)
    return (
      <InternalPortal
        role={role}
        petugas={petugas}
        reports={reports}
        setReports={setReports}
        logout={() => {
          if (petugas.isLive) Api.logout().catch(() => {})
          setRole(null); setPetugas(null)
        }}
      />
    )

  return (
    <div className="public-app">
      <PublicHeader page={page} navigate={nav} startReport={() => setWizard(true)} login={() => setLoginScreen(true)} />
      {chat ? (
        <PrivateChat report={chat} back={() => setChat(null)} />
      ) : (
        <>
          {page === "Beranda" && <PublicHome start={() => setWizard(true)} track={() => nav("Lacak Laporan")} info={() => nav("Informasi & Panduan")} />}
          {page === "Informasi & Panduan" && <Information />}
          {page === "Lacak Laporan" && <Tracker reports={reports} openChat={setChat} />}
          {page === "Pusat Bantuan" && <HelpCenter />}
        </>
      )}
      <Footer />
      {wizard && (
        <ReportWizard
          close={() => setWizard(false)}
          allowOfflineDemo
          finish={(id, data, submittedAt) => {
            setReports([{ id, data, submittedAt, status: "Diterima", verified: false, assigned: false, assignedType: null, assignedTo: null, distributionStatus: "Belum didistribusikan", statusDescription: "Laporan telah diterima dan menunggu verifikasi.", supportStarted: false, history: [{ label: "Laporan diterima", at: submittedAt, actor: "Sistem" }], notifications: [{ label: `ID ${id} ke ${data.email}`, state: "Email terkirim" }], notes: [] }, ...reports])
            setWizard(false)
            setPage("Lacak Laporan")
          }}
        />
      )}
    </div>
  )
}
