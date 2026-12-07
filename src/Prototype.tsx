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

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Types
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
type PublicPage = "Beranda" | "Informasi & Panduan" | "Lacak Laporan" | "Pusat Bantuan" | "Pendampingan Psikologis" | "Bantuan Hukum"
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
  | "Lokasi Kampus"
  | "Kasus Ditugaskan"
  | "Pendampingan"

type PetugasInfo = {
  id_petugas: number
  nama_lengkap: string
  role: "admin" | "pendamping"
  bidang?: "psikolog" | "hukum" | null
  unit_kerja: string
  isLive: boolean
}

type ReportHistory = { label: string; at: string; actor: string }
type HeadingProps = { overline: string; title: string }
type EmptyProps = { title: string; text: string }
type ReportView = {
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
  notes: string[]
}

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

function mapApiReport(item: Api.LaporanItem): ReportView {
  const activeRefs = item.rujukan_aktif ?? []
  const activeReferral = activeRefs.find((ref) => ref.status_penugasan === "aktif")
    ?? activeRefs[0]
  return {
    id: item.nomor_tiket,
    idLaporan: item.id_laporan,
    data: {
      method: "Pelaporan privat",
      role: item.peran_pelapor === "korban" ? "Korban langsung" : "Saksi",
      reporterName: "",
      reporterGender:
        item.jenis_kelamin === "perempuan"
          ? "Perempuan"
          : item.jenis_kelamin === "laki_laki"
            ? "Laki-laki"
            : "",
      type: item.nama_jenis,
      date: item.tanggal_kejadian,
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
    },
    submittedAt: item.created_at,
    status: statusDbToUi(item.status_laporan),
    statusDb: item.status_laporan,
    verified: item.status_laporan !== "baru",
    assigned: activeRefs.length > 0,
    assignedType: activeReferral
      ? activeReferral.bidang_rujukan === "hukum" ? "Hukum" : "Psikolog"
      : null,
    assignedTo: null,
    distributionStatus: item.status_laporan === "selesai"
      ? "Selesai"
      : activeReferral
        ? activeReferral.status_penugasan === "aktif" ? "Pendampingan aktif" : "Ditugaskan"
        : "Belum didistribusikan",
    statusDescription: "",
    supportStarted: false,
    history: [],
    notes: [],
  }
}

function mapKasusSaya(item: Api.KasusSayaItem): ReportView {
  const status = statusDbToUi(item.status_laporan)
  const assignedType: SupportType =
    item.bidang_rujukan === "hukum" ? "Hukum" : "Psikolog"
  return {
    id: item.nomor_tiket,
    idLaporan: item.id_laporan,
    data: {
      method: "Pelaporan privat",
      role: "Pelapor",
      reporterName: "",
      reporterGender:
        item.jenis_kelamin === "perempuan"
          ? "Perempuan"
          : item.jenis_kelamin === "laki_laki"
            ? "Laki-laki"
            : "",
      type: item.nama_jenis,
      date: item.tanggal_kejadian,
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
    },
    submittedAt: item.laporan_dibuat,
    status,
    statusDb: item.status_laporan,
    verified: item.status_laporan !== "baru",
    assigned: true,
    assignedType,
    assignedTo: String(item.id_penugasan),
    distributionStatus:
      item.status_penugasan === "selesai"
        ? "Selesai"
        : item.status_penugasan === "aktif"
          ? "Pendampingan aktif"
          : "Ditugaskan",
    statusDescription: "",
    supportStarted: item.status_sesi === "berlangsung",
    history: [],
    notes: [],
  }
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Shared UI
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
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

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Public pages
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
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

function PublicHome({ start, track, info, psikolog, hukum }: { start: () => void; track: () => void; info: () => void; psikolog: () => void; hukum: () => void }) {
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
          <div className="submission-note"><Icon name="lock" size={14} /> Laporan hanya dinyatakan terkirim setelah server mengonfirmasi penyimpanan.</div>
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
          <button onClick={psikolog}><i className="rose"><Icon name="heart" /></i><h3>Pendampingan Psikologis</h3><p>Dukungan empatik melalui petugas yang ditugaskan.</p><b>Pelajari alur <Icon name="arrow" size={14} /></b></button>
          <button onClick={hukum}><i className="gold"><Icon name="scale" /></i><h3>Bantuan Hukum</h3><p>Informasi pendampingan hukum sesuai kebutuhan.</p><b>Pelajari alur <Icon name="arrow" size={14} /></b></button>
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

function Tracker({ openChat, initialResult, onEmailFound }: {
  openChat: (r: ReportView) => void
  initialResult?: ReportView | null
  onEmailFound?: (email: string) => void
}) {
  const [id, setId] = useState(initialResult?.id ?? ""),
    [email, setEmail] = useState(""),
    [result, setResult] = useState<ReportView | null>(initialResult ?? null),
    [error, setError] = useState(""), [loading, setLoading] = useState(false)

  const verify = async (e: FormEvent) => {
    e.preventDefault()
    if (!id.trim()) { setError("ID laporan wajib diisi."); return }
    if (!email.trim()) { setError("Email wajib diisi untuk verifikasi."); return }
    setError(""); setResult(null); setLoading(true)
    try {
      const res = await Api.lacakLaporan(id.trim(), email.trim())
      const lap = res.laporan
      const reportFromApi: ReportView = {
        id: lap.nomor_tiket,
        idLaporan: lap.id_laporan,
        data: { method: "Pelaporan privat", role: lap.peran_pelapor, reporterName: "", reporterGender: lap.jenis_kelamin, type: "", date: "", time: "", location: "", perpetratorCategory: "", perpetratorIdentity: "", perpetratorGender: "", perpetratorDescription: "", story: "", files: [], phone: "", email: email.trim(), agree: true },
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
        history: lap.riwayat_status.map((r) => ({ label: `${r.status_sebelumnya ?? "Ã¢â‚¬â€"} Ã¢â€ â€™ ${r.status_baru}`, at: r.created_at, actor: "Satgas PPKS" })),
        notes: [],
      }
      setResult(reportFromApi)
      onEmailFound?.(email.trim())
    } catch (error) {
      setError(error instanceof Error ? error.message : "Gagal memuat laporan. Pastikan ID dan email sudah benar.")
    }
    setLoading(false)
  }

  return (
    <main className="public-subpage">
      <div className="subpage-heading">
        <span className="eyebrow">PELACAKAN DENGAN VERIFIKASI</span>
        <h1>Lacak perkembangan laporan</h1>
        <p>
          Masukkan ID laporan yang diterima di email, lalu verifikasi dengan email yang sama yang digunakan saat melapor.
        </p>
      </div>
      <div className="tracker-grid">
        <form className="track-form" onSubmit={verify}>
          <label>ID LAPORAN<input value={id} onChange={(e) => setId(e.target.value)} placeholder="Contoh: PPKS-261205-XXXX" disabled={loading} /></label>
          <label>EMAIL
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email yang digunakan saat melapor"
              disabled={loading}
            />
          </label>
          {error && <Alert kind="error">{error}</Alert>}
          <Button type="submit" kind="green" icon="search" disabled={loading}>{loading ? "Memverifikasi..." : "Verifikasi & lacak"}</Button>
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
                  <div key={i}><i /><p><strong>{h.label}</strong><span>{h.at} Ã‚Â· {h.actor}</span></p></div>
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

function PrivateChat({ report, back }: { report: ReportView; back: () => void }) {
  const [draft, setDraft] = useState(""),
    [messages, setMessages] = useState<{ mine: boolean; text: string; time: string; sender: string }[]>([]),
    [loading, setLoading] = useState(false),
    [loadingMessages, setLoadingMessages] = useState(true),
    [apiError, setApiError] = useState("")
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    setLoadingMessages(true)
    setApiError("")
    // Gunakan email sebagai verifikasi (email sudah wajib, HP opsional)
    const verifikasi = report.data.email || report.data.phone
    if (!verifikasi) {
      setApiError("Tidak dapat memuat pesan: data verifikasi tidak tersedia.")
      setLoadingMessages(false)
      return
    }
    Api.getPesanPublik(report.id, verifikasi)
      .then((pesan) => {
        if (!active) return
        setMessages(pesan.map((m) => ({
          mine: m.peran_pengirim === "pelapor",
          text: m.isi_pesan,
          time: new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
          sender: m.nama_tampilan_pengirim,
        })))
      })
      .catch((cause) => {
        if (!active) return
        setMessages([])
        setApiError(cause instanceof Error ? cause.message : "Gagal memuat pesan.")
      })
      .finally(() => { if (active) setLoadingMessages(false) })
    return () => { active = false }
  }, [report.id, report.data.email, report.data.phone])

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [messages])

  const send = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft.trim() || loading) return
    setLoading(true); setApiError("")
    try {
      const verifikasi = report.data.email || report.data.phone
      if (!verifikasi) throw new Error("Data verifikasi tidak tersedia.")
      await Api.kirimPesanPublik(report.id, verifikasi, draft.trim())
      setDraft("")
      const pesan = await Api.getPesanPublik(report.id, verifikasi)
      setMessages(pesan.map((m) => ({
        mine: m.peran_pengirim === "pelapor",
        text: m.isi_pesan,
        time: new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        sender: m.nama_tampilan_pengirim,
      })))
    } catch (cause) {
      setApiError(cause instanceof Error ? cause.message : "Gagal mengirim pesan.")
    } finally { setLoading(false) }
  }

  return (
    <main className="public-subpage chat-page">
      <button className="back-link" onClick={back}>Ã¢â€ Â Kembali</button>
      <div className="chat-shell">
        <header>
          <div><span>CHAT PRIVAT Ã‚Â· {report.id}</span><h2>{report.id}</h2></div>
          <b><i /> Akses terverifikasi</b>
        </header>
        <div ref={bodyRef} className="public-chat-body">
          {loadingMessages && <Empty title="Memuat pesan" text="Mengambil percakapan dari server." />}
          {!loadingMessages && !apiError && messages.length === 0 && <Empty title="Belum ada pesan" text="Pesan yang dikirim akan muncul di sini." />}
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

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Halaman Pendampingan Psikologis (publik)
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function PendampinganPsikologisPage({ back }: { back: () => void }) {
  return (
    <main className="public-subpage">
      <div className="subpage-heading">
        <span className="eyebrow"><Icon name="heart" size={13} /> PENDAMPINGAN PSIKOLOGIS</span>
        <h1>Dukungan emosional dan psikologis</h1>
        <p>Layanan pendampingan psikologis disediakan untuk membantu korban kekerasan seksual dan perundungan di lingkungan kampus memulihkan kondisi mental dan emosional.</p>
      </div>
      <div style={{ display: "grid", gap: 16, maxWidth: 760, margin: "0 auto" }}>
        <section className="track-result" style={{ padding: 28 }}>
          <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Apa itu Pendampingan Psikologis?</h3>
          <p style={{ fontSize: 13, lineHeight: 1.65, color: "var(--text)" }}>
            Pendampingan psikologis adalah layanan konseling dan dukungan emosional yang diberikan oleh tenaga psikolog atau konselor terlatih kepada korban atau pelapor yang membutuhkan pertolongan.
            Layanan ini bersifat rahasia dan tidak diwajibkan untuk melapor terlebih dahulu.
          </p>
        </section>
        <section className="track-result" style={{ padding: 28 }}>
          <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Layanan yang Tersedia</h3>
          <ul style={{ fontSize: 13, lineHeight: 2, color: "var(--text)", paddingLeft: 20 }}>
            <li>Konseling individual untuk korban kekerasan seksual dan perundungan.</li>
            <li>Dukungan pemulihan kondisi psikologis dan emosional.</li>
            <li>Asesmen trauma dan penyusunan rencana rasa aman.</li>
            <li>Pendampingan selama proses pelaporan dan penanganan kasus.</li>
            <li>Konseling lanjutan dan tindak lanjut pemulihan.</li>
          </ul>
        </section>
        <section className="track-result" style={{ padding: 28 }}>
          <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Cara Mengakses Layanan</h3>
          <ol style={{ fontSize: 13, lineHeight: 2, color: "var(--text)", paddingLeft: 20 }}>
            <li>Buat laporan melalui formulir pelaporan Sahabat Kampus.</li>
            <li>Admin Satgas PPKS akan memverifikasi laporan Anda.</li>
            <li>Laporan akan didistribusikan kepada pendamping psikolog yang sesuai.</li>
            <li>Pendamping akan memulai sesi pendampingan dan menghubungi Anda melalui ruang chat privat.</li>
            <li>Seluruh komunikasi bersifat rahasia dan hanya dapat diakses oleh Anda dan pendamping.</li>
          </ol>
        </section>
        <section className="track-result" style={{ padding: 28 }}>
          <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Kerahasiaan Dijamin</h3>
          <div className="form-alert success" style={{ margin: 0 }}>
            <Icon name="lock" size={16} />
            <span>Seluruh informasi yang Anda sampaikan dalam sesi pendampingan psikologis bersifat sangat rahasia dan hanya dapat diakses oleh pendamping yang ditugaskan.</span>
          </div>
        </section>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 8 }}>
          <Button kind="outline" onClick={back}>Ã¢â€ Â Kembali ke Beranda</Button>
          <Button kind="green" icon="arrow" onClick={back}>Buat Laporan</Button>
        </div>
      </div>
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Halaman Bantuan Hukum (publik)
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function BantuanHukumPage({ back }: { back: () => void }) {
  return (
    <main className="public-subpage">
      <div className="subpage-heading">
        <span className="eyebrow"><Icon name="scale" size={13} /> BANTUAN HUKUM</span>
        <h1>Pendampingan dan konsultasi hukum</h1>
        <p>Layanan bantuan hukum disediakan untuk memberikan informasi, pendampingan prosedur, dan advokasi kepada korban kekerasan seksual dan perundungan di lingkungan kampus.</p>
      </div>
      <div style={{ display: "grid", gap: 16, maxWidth: 760, margin: "0 auto" }}>
        <section className="track-result" style={{ padding: 28 }}>
          <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Apa itu Bantuan Hukum?</h3>
          <p style={{ fontSize: 13, lineHeight: 1.65, color: "var(--text)" }}>
            Bantuan hukum adalah layanan konsultasi dan pendampingan prosedur yang diberikan oleh tenaga hukum terlatih kepada korban yang ingin memahami hak-hak hukumnya atau menempuh jalur hukum formal.
          </p>
        </section>
        <section className="track-result" style={{ padding: 28 }}>
          <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Layanan yang Tersedia</h3>
          <ul style={{ fontSize: 13, lineHeight: 2, color: "var(--text)", paddingLeft: 20 }}>
            <li>Konsultasi hak-hak korban kekerasan seksual dan perundungan.</li>
            <li>Informasi prosedur pelaporan ke pihak berwenang.</li>
            <li>Pendampingan prosedur hukum di lingkungan kampus.</li>
            <li>Advokasi kebijakan kampus untuk perlindungan korban.</li>
            <li>Persiapan pemeriksaan dan konsultasi hukum lanjutan.</li>
          </ul>
        </section>
        <section className="track-result" style={{ padding: 28 }}>
          <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Cara Mengakses Layanan</h3>
          <ol style={{ fontSize: 13, lineHeight: 2, color: "var(--text)", paddingLeft: 20 }}>
            <li>Buat laporan melalui formulir pelaporan Sahabat Kampus.</li>
            <li>Admin Satgas PPKS akan memverifikasi laporan Anda.</li>
            <li>Laporan akan didistribusikan kepada pendamping hukum yang sesuai.</li>
            <li>Pendamping hukum akan menghubungi Anda melalui ruang chat privat.</li>
            <li>Seluruh komunikasi bersifat rahasia dan hanya dapat diakses oleh Anda dan pendamping.</li>
          </ol>
        </section>
        <section className="track-result" style={{ padding: 28 }}>
          <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Perlindungan Identitas</h3>
          <div className="form-alert success" style={{ margin: 0 }}>
            <Icon name="shield" size={16} />
            <span>Identitas Anda dilindungi selama proses hukum. Pendamping hanya akan membuka identitas Anda kepada pihak yang berwenang dengan persetujuan Anda.</span>
          </div>
        </section>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 8 }}>
          <Button kind="outline" onClick={back}>Ã¢â€ Â Kembali ke Beranda</Button>
          <Button kind="green" icon="arrow" onClick={back}>Buat Laporan</Button>
        </div>
      </div>
    </main>
  )
}

function HelpCenter() {
  const [open, setOpen] = useState(0)
  const [faqs, setFaqs] = useState<Api.FaqBantuan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    Api.getFormOptions()
      .then((options) => { if (active) setFaqs(options.faq_bantuan) })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Gagal memuat pusat bantuan.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <main className="public-subpage">
      <div className="subpage-heading">
        <span className="eyebrow">PUSAT BANTUAN</span>
        <h1>Ada yang ingin Anda pahami?</h1>
        <p>Panduan menggunakan layanan Sahabat Kampus.</p>
      </div>
      <section className="help-grid">
        <div className="guide-card">
          <Icon name="book" size={30} />
          <h2>Panduan penggunaan</h2>
          <ol>
            <li>Buat laporan tanpa login.</li>
            <li>Simpan ID laporan yang dikirim ke email.</li>
            <li>Lacak dengan ID laporan di halaman Lacak Laporan.</li>
            <li>Buka chat setelah verifikasi akses.</li>
          </ol>
        </div>
        <div className="faq-list">
          {loading && <Empty title="Memuat bantuan" text="Mengambil FAQ dari server." />}
          {error && <Alert kind="error">{error}</Alert>}
          {!loading && !error && faqs.length === 0 && <Empty title="Belum ada panduan bantuan" text="Informasi akan ditampilkan setelah diterbitkan pengelola." />}
          {!loading && !error && faqs.map((faq, i) => (
            <article className={open === i ? "open" : ""} key={faq.id_faq}>
              <button onClick={() => setOpen(open === i ? -1 : i)}><span>{faq.pertanyaan}</span><Icon name="chevron" size={17} /></button>
              {open === i && <p>{faq.jawaban}</p>}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Staff Login
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function StaffLogin({ enter, close, sessionChanged }: { enter: (r: Role, info: PetugasInfo) => void; close: () => void; sessionChanged: boolean }) {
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
    if (!username.trim() || !password.trim()) { setError("Username dan password wajib diisi."); return }
    setLoading("login"); setError("")
    try {
      const res = await Api.login(username.trim(), password.trim())
      const { id_petugas, nama_lengkap, role, bidang, unit_kerja } = res.petugas
      let mapped: Role = "admin"
      if (role === "pendamping") mapped = bidang === "hukum" ? "legal" : "psychologist"
      enter(mapped, { id_petugas, nama_lengkap, role, bidang, unit_kerja, isLive: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login gagal. Periksa koneksi server.")
    } finally { setLoading(null) }
  }

  const demo = (r: Role) => {
    setLoading(r)
    const info: PetugasInfo = {
      id_petugas: 0,
      nama_lengkap: roleLabel(r),
      role: r === "admin" ? "admin" : "pendamping",
      bidang: r === "legal" ? "hukum" : r === "psychologist" ? "psikolog" : null,
      unit_kerja: "Satgas PPKS UINSA",
      isLive: false,
    }
    setTimeout(() => enter(r, info), 450)
  }

  return (
    <div className="login-screen">
      <button className="login-back" onClick={close}>Ã¢â€ Â Kembali ke area publik</button>
      <section className="login-card">
        <Brand />
        <div className="auth-tag">LOGIN PETUGAS</div>
        <h1>Masuk ke ruang kerja</h1>
        <p>Login menggunakan akun backend, atau pilih akun simulasi di bawah.</p>
        {sessionChanged && <Alert kind="error">Sesi petugas berubah di tab lain. Silakan masuk kembali.</Alert>}
        <label>USERNAME ATAU EMAIL<input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username atau email petugas" disabled={!!loading} /></label>
        <label>PASSWORD
          <div>
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢" disabled={!!loading} onKeyDown={(e) => e.key === "Enter" && tryLogin()} />
            <button type="button" onClick={() => setShow(!show)}>{show ? "Sembunyikan" : "Tampilkan"}</button>
          </div>
        </label>
        {error && <Alert kind="error">{error}</Alert>}
        <Button kind="green" disabled={!!loading} onClick={tryLogin}>{loading === "login" ? "Memuat..." : "Masuk"}</Button>
        <div className="demo-accounts">
          <span>AKUN SIMULASI (tanpa backend)</span>
          <button onClick={() => demo("admin")} disabled={!!loading}>
            <b>Admin PPKS</b>
            <small>{loading === "admin" ? "Memuat..." : "Masuk dashboard admin Ã¢â€ â€™"}</small>
          </button>
          <button onClick={() => demo("psychologist")} disabled={!!loading}>
            <b>Pendamping Psikolog</b>
            <small>{loading === "psychologist" ? "Memuat..." : "Masuk dashboard psikolog Ã¢â€ â€™"}</small>
          </button>
          <button onClick={() => demo("legal")} disabled={!!loading}>
            <b>Pendamping Hukum</b>
            <small>{loading === "legal" ? "Memuat..." : "Masuk dashboard hukum Ã¢â€ â€™"}</small>
          </button>
        </div>
      </section>
    </div>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Internal Portal (admin & pendamping)
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
const adminMenu: InternalPage[] = ["Dashboard", "Daftar Laporan", "Kelola Pengguna", "Chat", "Statistik Kasus", "Report", "Lokasi Kampus"]
const counselorMenu: InternalPage[] = ["Dashboard", "Kasus Ditugaskan", "Chat", "Pendampingan"]

function InternalPortal({ role, petugas, logout }: {
  role: Role
  petugas: PetugasInfo
  logout: () => Promise<void>
}) {
  const [page, setPage] = useState<InternalPage>("Dashboard"),
    [selected, setSelected] = useState<ReportView | null>(null),
    [chatTarget, setChatTarget] = useState(""),
    [logoutError, setLogoutError] = useState("")

  const menu = role === "admin" ? adminMenu : counselorMenu

  const openReport = (r: ReportView) => { setSelected(r); setPage(role === "admin" ? "Daftar Laporan" : "Kasus Ditugaskan") }

  const update = (id: string, c: Partial<ReportView>, event?: string) =>
    setSelected((report) => report?.id === id
      ? {
          ...report,
          ...c,
          history: event
            ? [...report.history, { label: event, at: new Date().toLocaleString("id-ID"), actor: petugas.nama_lengkap }]
            : report.history,
        }
      : report)

  const current = selected

  const pageIcon = (p: InternalPage) => {
    if (p === "Dashboard") return "home"
    if (p === "Chat") return "message"
    if (p === "Lokasi Kampus") return "map"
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
            <small>TERHUBUNG DATABASE</small>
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
        <button
          className="internal-logout"
          onClick={() => {
            setLogoutError("")
            logout().catch((cause) => setLogoutError(cause instanceof Error ? cause.message : "Gagal keluar."))
          }}
        >Keluar</button>
      </aside>
      <div className="internal-workspace">
        {logoutError && <div style={{ padding: "8px 18px" }}><Alert kind="error">{logoutError}</Alert></div>}
        <header className="internal-header">
          <div>
            <span>{role === "admin" ? "AREA ADMIN PPKS" : `AREA ${roleLabel(role).toUpperCase()}`}</span>
            <h1>{current ? "Detail Laporan" : page}</h1>
          </div>
          <div className="internal-profile">
            <span>{petugas.nama_lengkap.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
            <div>
              <strong>{petugas.nama_lengkap}</strong>
              <small>{petugas.unit_kerja}</small>
            </div>
          </div>
        </header>
        {current ? (
          <ReportDetail role={role} report={current} update={update} back={() => setSelected(null)} />
        ) : (
          <>
            {page === "Dashboard" && <Dashboard role={role} open={openReport} />}
            {page === "Daftar Laporan" && <ReportListPage open={setSelected} openChat={(id) => { setChatTarget(id); setPage("Chat") }} />}
            {page === "Kasus Ditugaskan" && <ReportListPage open={setSelected} assigned />}
            {page === "Statistik Kasus" && <Stats />}
            {page === "Report" && <FlexibleReport />}
            {page === "Kelola Pengguna" && <KelolaPengguna />}
            {page === "Lokasi Kampus" && <SafeMap />}
            {page === "Chat" && <InternalChat initialId={chatTarget} />}
            {page === "Pendampingan" && <PendampinganPage role={role} />}
          </>
        )}
      </div>
    </div>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Dashboard
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function Dashboard({ role, open }: { role: Role; open: (r: ReportView) => void }) {
  const [apiStats, setApiStats] = useState<Record<string, number> | null>(null)
  const [tren, setTren] = useState<{ bulan: string; total: number }[]>([])
  const [loadingStats, setLoadingStats] = useState(false)
  const [statsError, setStatsError] = useState("")
  const [apiReports, setApiReports] = useState<ReportView[] | null>(null)
  const [loadingReports, setLoadingReports] = useState(false)
  const [reportsError, setReportsError] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (role !== "admin") return
    setLoadingStats(true)
    setStatsError("")
    Api.getStatistikDashboard()
      .then((res) => { setApiStats(res.data.distribusi_status); setTren(res.data.tren_bulanan) })
      .catch((error) => {
        setApiStats(null)
        setStatsError(error instanceof Error ? error.message : "Gagal memuat statistik dari server.")
      })
      .finally(() => setLoadingStats(false))
  }, [role])

  useEffect(() => {
    let active = true
    setLoadingReports(true)
    setReportsError("")
    const request = role === "admin"
      ? Api.getLaporan().then((items) => items.map(mapApiReport))
      : Api.getKasusSaya().then((items) => items.map(mapKasusSaya))
    request
      .then((items) => { if (active) setApiReports(items) })
      .catch((error) => {
        if (!active) return
        setApiReports([])
        setReportsError(error instanceof Error ? error.message : "Gagal memuat data dari server.")
      })
      .finally(() => {
        if (active) setLoadingReports(false)
      })
    return () => { active = false }
  }, [role, refreshKey])

  const list = apiReports ?? []

  const dist = apiStats ?? {}
  const stats = role === "admin"
    ? [
        ["Total laporan", dist._total ?? list.length, "file"],
        ["Laporan baru", dist._baru ?? dist.baru ?? list.filter((r) => r.statusDb === "baru").length, "bell"],
        ["Dalam proses", dist._dalam_proses ?? list.filter((r) => ["terverifikasi", "ditugaskan", "dalam_pendampingan"].includes(r.statusDb ?? "")).length, "clock"],
        ["Selesai", dist._selesai ?? dist.selesai ?? list.filter((r) => r.statusDb === "selesai").length, "check"],
      ]
    : [
        ["Kasus ditugaskan", list.length, "file"],
        ["Perlu tindak lanjut", list.filter((r) => r.status === "Menunggu Tindak Lanjut").length, "clock"],
        ["Pendampingan berjalan", list.filter((r) => r.status === "Dalam Penanganan").length, "heart"],
        ["Selesai", list.filter((r) => r.status === "Selesai").length, "check"],
      ]
  const canShowStats = apiStats !== null || (apiReports !== null && !reportsError)

  return (
    <main className="internal-content">
      {(loadingStats || loadingReports) && <div className="data-label" style={{ marginBottom: 12 }}>MEMUAT DATA DARI DATABASE...</div>}
      {!loadingReports && apiReports && !reportsError && <div className="data-label" style={{ marginBottom: 12 }}>DATA LIVE DARI DATABASE</div>}
      {statsError && <Alert kind="error">{statsError}</Alert>}
      {reportsError && <Alert kind="error">{reportsError}</Alert>}
      {canShowStats ? <section className="internal-stats">
        {stats.map(([x, n, icon]) => (
          <article key={x as string}>
            <span><Icon name={icon as "file" | "bell" | "clock" | "check" | "heart"} /></span>
            <strong>{n as number}</strong>
            <p>{x as string}</p>
          </article>
        ))}
      </section> : !loadingStats && !loadingReports && <Empty title="Statistik tidak tersedia" text="Data statistik gagal dimuat dari server." />}
      <section className="dashboard-grid">
        <div className="internal-card">
          <Heading overline="LAPORAN TERBARU" title={role === "admin" ? "Daftar laporan masuk" : "Kasus yang ditugaskan"} />
          {loadingReports ? (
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
          {role === "admin" && (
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
              <Empty title="Belum ada tren" text={statsError || "Belum ada data tren untuk ditampilkan."} />
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Daftar Laporan (tabel)
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function ReportListPage({ open, openChat, assigned = false }: {
  open: (r: ReportView) => void
  openChat?: (id: string) => void
  assigned?: boolean
}) {
  const [q, setQ] = useState(""), [filter, setFilter] = useState("Semua")
  const [apiReports, setApiReports] = useState<ReportView[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState("")

  useEffect(() => {
    let active = true
    setLoading(true)
    setApiError("")
    const request = assigned
      ? Api.getKasusSaya().then((items) => items.map(mapKasusSaya))
      : Api.getLaporan().then((items) => items.map(mapApiReport))
    request
      .then((items) => { if (active) setApiReports(items) })
      .catch((error) => {
        if (!active) return
        setApiReports([])
        setApiError(error instanceof Error ? error.message : "Gagal memuat laporan dari server.")
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [assigned])

  const source = apiReports ?? []
  const visible = source.filter((r) =>
    (r.id.toLowerCase().includes(q.toLowerCase()) || r.data.type.toLowerCase().includes(q.toLowerCase())) &&
    (filter === "Semua" || r.status === filter),
  )

  return (
    <main className="internal-content">
      {loading && <div className="data-label" style={{ marginBottom: 10 }}>MEMUAT DARI DATABASE...</div>}
      {!loading && apiReports && !apiError && <div className="data-label" style={{ marginBottom: 10 }}>DATA LIVE DARI DATABASE</div>}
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
        <Heading overline="DATA LIVE" title={assigned ? "Kasus yang ditugaskan" : "Daftar laporan"} />
        {loading ? (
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
        <div className="pagination"><button disabled>Ã¢â€ Â</button><b>1</b><button disabled>Ã¢â€ â€™</button></div>
      </div>
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Detail Laporan
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function ReportDetail({ role, report, update, back }: {
  role: Role
  report: ReportView
  update: (id: string, c: Partial<ReportView>, e?: string) => void
  back: () => void
}) {
  const [status, setStatus] = useState<Status>(report.status)
  const [notice, setNotice] = useState("")
  const [noticeKind, setNoticeKind] = useState<"success" | "error">("success")
  const [statusDescription, setStatusDescription] = useState(report.statusDescription)
  const [referralType, setReferralType] = useState<SupportType>(report.assignedType || "Psikolog")
  const [companionId, setCompanionId] = useState("")
  const [pendampingList, setPendampingList] = useState<Api.PendampingItem[]>([])
  const [loadingPendamping, setLoadingPendamping] = useState(true)
  const [pendampingError, setPendampingError] = useState("")
  const [loadingAction, setLoadingAction] = useState(false)
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<number | null>(null)
  const [previewingAttachmentId, setPreviewingAttachmentId] = useState<number | null>(null)
  const [preview, setPreview] = useState<{ url: string; name: string; mime: string } | null>(null)
  const [detail, setDetail] = useState<Api.LaporanDetail | null>(null)
  const [detailError, setDetailError] = useState("")

  useEffect(() => {
    let active = true
    setDetail(null)
    setDetailError("")
    if (!report.idLaporan) {
      setDetailError("ID laporan tidak tersedia.")
      return () => { active = false }
    }
    Api.getLaporanDetail(report.idLaporan)
      .then((result) => {
        if (active) setDetail(result)
      })
      .catch((error) => {
        if (active) setDetailError(error instanceof Error ? error.message : "Gagal memuat detail laporan.")
      })
    return () => { active = false }
  }, [report.idLaporan])

  useEffect(() => {
    return () => {
      if (preview?.url) URL.revokeObjectURL(preview.url)
    }
  }, [preview])

  useEffect(() => {
    const bidang: "psikolog" | "hukum" = referralType === "Psikolog" ? "psikolog" : "hukum"
    setLoadingPendamping(true)
    setPendampingError("")
    Api.getPendampingByBidang(bidang)
      .then((list) => {
        setPendampingList(list)
        setCompanionId(list.find((item) => item.is_tersedia)?.id_petugas.toString() || "")
      })
      .catch((error) => {
        setPendampingList([])
        setPendampingError(error instanceof Error ? error.message : "Gagal memuat daftar pendamping.")
      })
      .finally(() => setLoadingPendamping(false))
  }, [referralType])

  const act = (msg: string, kind: "success" | "error", c: Partial<ReportView>, e: string) => {
    update(report.id, c, e)
    setNotice(msg); setNoticeKind(kind)
    setTimeout(() => setNotice(""), 3000)
  }

  const refreshDetail = async () => {
    if (!report.idLaporan) return
    try {
      setDetail(await Api.getLaporanDetail(report.idLaporan))
      setDetailError("")
    } catch (error) {
      setDetailError(error instanceof Error ? `Perubahan tersimpan, tetapi detail terbaru gagal dimuat: ${error.message}` : "Perubahan tersimpan, tetapi detail terbaru gagal dimuat.")
    }
  }

  const handleDownloadAttachment = async (attachment: Api.LampiranItem) => {
    setDownloadingAttachmentId(attachment.id_lampiran)
    try {
      const blob = await Api.downloadLampiran(attachment.id_lampiran)
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = attachment.nama_file_asli
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal mengunduh lampiran.")
      setNoticeKind("error")
    } finally {
      setDownloadingAttachmentId(null)
    }
  }

  const handlePreviewAttachment = async (attachment: Api.LampiranItem) => {
    setPreviewingAttachmentId(attachment.id_lampiran)
    try {
      const blob = await Api.downloadLampiran(attachment.id_lampiran)
      if (preview?.url) URL.revokeObjectURL(preview.url)
      setPreview({
        url: URL.createObjectURL(blob),
        name: attachment.nama_file_asli,
        mime: attachment.tipe_mime,
      })
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal membuka lampiran.")
      setNoticeKind("error")
    } finally {
      setPreviewingAttachmentId(null)
    }
  }

  const closePreview = () => {
    if (preview?.url) URL.revokeObjectURL(preview.url)
    setPreview(null)
  }

  const handleVerifikasi = async () => {
    setLoadingAction(true)
    try {
      if (!report.idLaporan) throw new Error("ID laporan tidak tersedia.")
      await Api.verifikasiLaporan(report.idLaporan)
      act("Laporan berhasil diverifikasi dan tersimpan ke database.", "success", { verified: true, status: "Dalam Verifikasi", statusDb: "terverifikasi" }, "Laporan diverifikasi")
      await refreshDetail()
    } catch (e) {
      act(e instanceof Error ? e.message : "Verifikasi gagal.", "error", {}, "")
    }
    setLoadingAction(false)
  }

  const handleDistribusi = async () => {
    if (!companionId) {
      act("Pilih pendamping sebelum mendistribusikan laporan.", "error", {}, "")
      return
    }
    setLoadingAction(true)
    const companion = pendampingList.find((c) => c.id_petugas.toString() === companionId)
    if (!companion) {
      setLoadingAction(false)
      act("Pendamping yang dipilih tidak ditemukan.", "error", {}, "")
      return
    }
    try {
      if (!report.idLaporan) throw new Error("ID laporan tidak tersedia.")
      await Api.buatRujukan(report.idLaporan, {
        bidang_rujukan: referralType === "Psikolog" ? "psikolog" : "hukum",
        id_petugas_tujuan: companion.id_petugas,
        instruksi_penugasan: `Distribusi kasus ${report.id}`,
      })
      act(`Kasus berhasil didistribusikan ke ${companion.nama_lengkap} (tersimpan ke database).`, "success", { assigned: true, assignedType: referralType, distributionStatus: "Ditugaskan", statusDb: "ditugaskan", status: "Dalam Verifikasi" }, `Distribusi ${referralType} kepada ${companion.nama_lengkap}`)
      await refreshDetail()
    } catch (e) {
      act(e instanceof Error ? e.message : "Distribusi gagal.", "error", {}, "")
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
    try {
      if (!report.idLaporan) throw new Error("ID laporan tidak tersedia.")
      await Api.updateStatusLaporan(report.idLaporan, statusDbMap[status], statusDescription)
      act("Status diperbarui dan tersimpan ke database.", "success", { status, statusDescription, distributionStatus: status === "Selesai" ? "Selesai" : report.distributionStatus }, `Status diubah: ${status}`)
      await refreshDetail()
    } catch (e) {
      act(e instanceof Error ? e.message : "Gagal memperbarui status.", "error", {}, "")
    }
    setLoadingAction(false)
  }

  const infoRow = (label: string, value: string) => (
    <div key={label}><dt>{label}</dt><dd>{value || "Ã¢â‚¬â€"}</dd></div>
  )

  return (
    <main className="internal-content">
      <button className="back-link" onClick={back}>Ã¢â€ Â Kembali</button>
      {notice && <Alert kind={noticeKind}>{notice}</Alert>}
      {detailError && <Alert kind="error">{detailError}</Alert>}
      <div className="detail-layout">
        <section className="internal-card report-detail">
          <div className="detail-title">
            <div><span>{report.id}</span><h2>{report.data.type || "Belum diklasifikasi"}</h2></div>
            <b className="status">{report.status}</b>
          </div>
          <div className="restricted">
            <Icon name="lock" size={16} />
            <p><strong>Akses terbatas.</strong> Data sensitif hanya ditampilkan kepada petugas berwenang.</p>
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
              {detail.lampiran?.length > 0 && (
                <>
                  <h3>Lampiran Bukti</h3>
                  <div className="attachment-list">
                    {detail.lampiran.map((attachment) => (
                      <div className="attachment-row" key={attachment.id_lampiran}>
                        <span>{attachment.nama_file_asli}</span>
                        <div className="attachment-actions">
                          <Button
                            kind="outline"
                            disabled={previewingAttachmentId !== null || downloadingAttachmentId !== null}
                            onClick={() => handlePreviewAttachment(attachment)}
                          >
                            {previewingAttachmentId === attachment.id_lampiran ? "Membuka..." : "Lihat"}
                          </Button>
                          <Button
                            kind="outline"
                            disabled={downloadingAttachmentId !== null || previewingAttachmentId !== null}
                            onClick={() => handleDownloadAttachment(attachment)}
                          >
                            {downloadingAttachmentId === attachment.id_lampiran ? "Mengunduh..." : "Unduh"}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {role === "admin" && detail.email_pelapor_plain && (
                <>
                  <h3>Kontak pelapor Ã‚Â· terbatas</h3>
                  <div className="contact-restricted">{detail.no_hp_plain} {detail.email_pelapor_plain}</div>
                </>
              )}
            </>
          ) : (
            <p>{detailError ? "Detail sensitif tidak ditampilkan karena gagal dimuat." : "Memuat detail laporan dari server..."}</p>
          )}
        </section>
        <aside className="detail-actions">
          <section className="internal-card">
            <h3>{role === "admin" ? "Tindakan Admin" : "Pendampingan"}</h3>
            {role === "admin" ? (
              <>
                <Button kind="green" disabled={!detail || report.verified || loadingAction} onClick={handleVerifikasi}>
                  {loadingAction ? "Memproses..." : report.verified ? "Sudah diverifikasi" : "Verifikasi laporan"}
                </Button>
                <Button kind="outline" disabled={!detail || !report.verified || loadingAction} onClick={handleDistribusi}>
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
                    {pendampingList.length === 0 && <option value="">{loadingPendamping ? "Memuat daftar..." : "Tidak ada pendamping tersedia"}</option>}
                    {pendampingList.map((item) => (
                      <option value={item.id_petugas.toString()} key={item.id_petugas} disabled={!item.is_tersedia}>
                        {item.nama_lengkap} Ã‚Â· {item.jenis_kelamin === "perempuan" ? "P" : "L"} Ã‚Â· {item.is_tersedia ? "Tersedia" : "Tidak tersedia"}
                      </option>
                    ))}
                  </select>
                  {pendampingError && <small className="field-error">{pendampingError}</small>}
                </label>
                <label>PERBARUI STATUS
                  <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
                    {(["Diterima", "Dalam Verifikasi", "Dalam Penanganan", "Menunggu Tindak Lanjut", "Selesai"] as Status[]).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label>KETERANGAN STATUS (wajib)
                  <textarea rows={4} value={statusDescription} onChange={(e) => setStatusDescription(e.target.value)} placeholder="Jelaskan perkembangan atau alasan perubahan status" />
                </label>
                <Button disabled={!detail || !statusDescription.trim() || loadingAction} onClick={handleSimpanStatus}>
                  {loadingAction ? "Menyimpan..." : "Simpan status"}
                </Button>
              </>
            ) : (
              <div className="support-direction"><Icon name="arrow" size={16} /><p>Mulai dan kelola proses melalui menu <b>Pendampingan</b>. Status saat ini: {report.distributionStatus}.</p></div>
            )}
          </section>
          <section className="internal-card history-card">
            <h3>Riwayat Status</h3>
            {detail?.riwayat_status.map((h, i) => (
              <div key={i}><i /><p>
                <strong>
                  {/* Terjemahkan label status mentah menjadi lebih mudah dipahami */}
                  {(() => {
                    const labelMap: Record<string, string> = {
                      baru: "Laporan diterima",
                      terverifikasi: "Terverifikasi",
                      ditugaskan: "Ditugaskan ke pendamping",
                      dalam_pendampingan: "Dalam pendampingan",
                      selesai: "Selesai",
                    }
                    const dari = h.status_sebelumnya ? (labelMap[h.status_sebelumnya] ?? h.status_sebelumnya) : "Awal"
                    const ke = labelMap[h.status_baru] ?? h.status_baru
                    return `${dari} Ã¢â€ â€™ ${ke}`
                  })()}
                </strong>
                <span>{h.keterangan}</span>
                <span style={{ fontSize: "9px", color: "var(--text)" }}>{h.created_at}</span>
              </p></div>
            ))}
            {detail && detail.riwayat_status.length === 0 && <p>Belum ada riwayat perubahan status.</p>}
            {!detail && <p style={{ color: "var(--text)", fontSize: "11px" }}>Memuat riwayat...</p>}
          </section>
          <section className="internal-card">
            <h3>Notifikasi</h3>
            <p className="integration-note">Notifikasi email otomatis belum dikonfigurasi. Laporan yang tersimpan tetap dapat diakses melalui dashboard admin.</p>
          </section>
        </aside>
      </div>
      {preview && (
        <div className="attachment-modal-backdrop" role="presentation" onClick={closePreview}>
          <div className="attachment-modal" role="dialog" aria-modal="true" aria-label={preview.name} onClick={(event) => event.stopPropagation()}>
            <div className="attachment-modal-header">
              <strong>{preview.name}</strong>
              <button type="button" className="attachment-modal-close" onClick={closePreview} aria-label="Tutup">Ãƒâ€”</button>
            </div>
            <div className="attachment-modal-body">
              {preview.mime.startsWith("image/") && (
                <img src={preview.url} alt={preview.name} />
              )}
              {preview.mime === "application/pdf" && (
                <iframe src={preview.url} title={preview.name} />
              )}
              {preview.mime.startsWith("audio/") && (
                <audio controls src={preview.url}>Browser tidak mendukung pemutar audio.</audio>
              )}
              {preview.mime.startsWith("video/") && (
                <video controls src={preview.url}>Browser tidak mendukung pemutar video.</video>
              )}
              {!preview.mime.startsWith("image/")
                && preview.mime !== "application/pdf"
                && !preview.mime.startsWith("audio/")
                && !preview.mime.startsWith("video/") && (
                  <p>Pratinjau tidak tersedia untuk tipe file ini. Gunakan tombol Unduh.</p>
                )}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Statistik
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function Stats() {
  const [apiStats, setApiStats] = useState<Record<string, number> | null>(null)
  const [tren, setTren] = useState<{ bulan: string; total: number }[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    Api.getStatistikDashboard()
      .then((res) => {
        if (!active) return
        setApiStats(res.data.distribusi_status)
        setTren(res.data.tren_bulanan)
      })
      .catch((cause) => {
        if (!active) return
        setApiStats(null)
        setTren([])
        setError(cause instanceof Error ? cause.message : "Gagal memuat statistik.")
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const rows: [string, number][] = apiStats
    ? [
        ["Baru", apiStats.baru ?? 0],
        ["Terverifikasi", apiStats.terverifikasi ?? 0],
        ["Ditugaskan", apiStats.ditugaskan ?? 0],
        ["Dalam Pendampingan", apiStats.dalam_pendampingan ?? 0],
        ["Selesai", apiStats.selesai ?? 0],
      ]
    : []
  const max = Math.max(1, ...rows.map((r) => r[1]))

  return (
    <main className="internal-content">
      <div className="data-label">DATA LIVE DARI DATABASE</div>
      {loading && <Empty title="Memuat statistik" text="Mengambil agregat laporan dari server." />}
      {error && <Alert kind="error">{error}</Alert>}
      <section className="internal-card chart-card">
        <Heading overline="RINGKASAN KASUS" title="Distribusi status laporan" />
        {!loading && !error && rows.length === 0 && <Empty title="Belum ada statistik" text="Tidak ada data status laporan." />}
        {!loading && !error && rows.length > 0 && <div className="bar-chart">
          {rows.map(([x, n]) => (
            <div key={x}><span>{x}</span><i><b style={{ width: `${(n / max) * 100}%` }} /></i><strong>{n}</strong></div>
          ))}
        </div>}
      </section>
      {!loading && !error && tren.length > 0 && (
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

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Report & Ekspor
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function FlexibleReport() {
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
      setEksporMsg(`Log ekspor dicatat ke database: ${res.nama_file} Ã‚Â· ${res.total_data} laporan.`)
      setEksporStatus("done")
    } catch (e) {
      setEksporMsg(e instanceof Api.ApiError && e.status !== 0 ? e.message : "Backend tidak terjangkau. Pastikan server berjalan.")
      setEksporStatus("error")
    }
  }

  return (
    <main className="internal-content">
      <div className="data-label">DATA DARI DATABASE Ã‚Â· ANONIM / AGREGAT</div>
      <div className="report-filters">
        <label>DARI TANGGAL<input type="date" value={periodeMulai} max={periodeSelesai || undefined} onChange={(e) => setPeriodeMulai(e.target.value)} /></label>
        <label>SAMPAI TANGGAL<input type="date" value={periodeSelesai} min={periodeMulai || undefined} onChange={(e) => setPeriodeSelesai(e.target.value)} /></label>
        <Button kind="outline" icon="file" disabled={eksporStatus === "loading"} onClick={handleEkspor}>
          {eksporStatus === "loading" ? "Memproses..." : "Buat ringkasan"}
        </Button>
      </div>
      {eksporMsg && <Alert kind={eksporStatus === "error" ? "error" : "success"}>{eksporMsg}</Alert>}
      <section className="annual-sheet">
        <div className="annual-cover">
          <Brand />
          <span>REPORT PENANGANAN</span>
          <h1>Ringkasan Laporan<br />Satgas PPKS</h1>
          <p>{periodeMulai && periodeSelesai ? `Periode: ${periodeMulai} s/d ${periodeSelesai} Ã‚Â· Data anonim` : "Pilih rentang tanggal untuk ekspor"}</p>
        </div>
        <div className="annual-numbers">
          <div><strong>{eksporData?.total_data ?? "Ã¢â‚¬â€"}</strong><span>Laporan diekspor</span></div>
          <div><strong>{periodeMulai || "Ã¢â‚¬â€"}</strong><span>Dari tanggal</span></div>
          <div><strong>{periodeSelesai || "Ã¢â‚¬â€"}</strong><span>Sampai tanggal</span></div>
        </div>
        {eksporData && <p style={{ padding: "12px 28px", fontSize: "10px", color: "var(--text)" }}>Permintaan ringkasan tercatat: {eksporData.nama_file} Ã‚Â· {eksporData.total_data} laporan.</p>}
        {!eksporData && <p style={{ padding: "12px 28px", fontSize: "10px", color: "var(--text)" }}>Pilih rentang tanggal untuk melihat ringkasan laporan.</p>}
      </section>
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Kelola Pengguna
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function KelolaPengguna() {
  const [list, setList] = useState<Api.PenggunaItem[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [notice, setNotice] = useState("")
  const [noticeKind, setNoticeKind] = useState<"success" | "error">("success")
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nama_lengkap: "", jenis_kelamin: "perempuan", email: "", username: "", password: "", role: "pendamping" as "admin" | "pendamping", bidang: "psikolog" as "psikolog" | "hukum", unit_kerja: "Satgas PPKS UINSA" })
  const [submitting, setSubmitting] = useState(false)
  const [passwordResetUser, setPasswordResetUser] = useState<Api.PenggunaItem | null>(null)
  const [newPassword, setNewPassword] = useState("")
  const [confirmNewPassword, setConfirmNewPassword] = useState("")

  const load = () => {
    setLoading(true)
    setLoadError("")
    Api.getPengguna()
      .then(setList)
      .catch((cause) => {
        setList([])
        setLoadError(cause instanceof Error ? cause.message : "Gagal memuat pengguna.")
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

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

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (!passwordResetUser) return
    if (newPassword.length < 12) {
      notify("Password minimal 12 karakter.", "error")
      return
    }
    if (newPassword !== confirmNewPassword) {
      notify("Konfirmasi password tidak sama.", "error")
      return
    }

    setSubmitting(true)
    try {
      await Api.updatePengguna(passwordResetUser.id_petugas, { password: newPassword })
      notify("Password petugas berhasil diperbarui.", "success")
      setPasswordResetUser(null)
      setNewPassword("")
      setConfirmNewPassword("")
    } catch (e) {
      notify(e instanceof Api.ApiError ? e.message : "Gagal memperbarui password.", "error")
    } finally {
      setSubmitting(false)
    }
  }

  const setF = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <main className="internal-content">
      <div className="data-label">DATA LIVE DARI DATABASE</div>
      {notice && <Alert kind={noticeKind}>{notice}</Alert>}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3 style={{ fontFamily: "Manrope", fontSize: 15, fontWeight: 700 }}>Daftar Petugas</h3>
        <div style={{ display: "flex", gap: 8 }}>
          <Button kind="outline" disabled={loading} onClick={load}>{loading ? "Memuat..." : "Muat ulang"}</Button>
          <Button kind="green" icon="plus" onClick={() => setShowForm(!showForm)}>Tambah Pengguna</Button>
        </div>
      </div>
      {loadError && <Alert kind="error">{loadError}</Alert>}
      {passwordResetUser && (
        <section className="internal-card" style={{ marginBottom: 14 }}>
          <Heading overline="AKSES PETUGAS" title={`Atur password ${passwordResetUser.nama_lengkap}`} />
          <p>Password baru minimal 12 karakter. Sampaikan kepada petugas melalui kanal yang aman.</p>
          <form onSubmit={handleResetPassword}>
            <div className="form-grid" style={{ marginTop: 10 }}>
              <label>Password baru<input type="password" autoComplete="new-password" minLength={12} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required /></label>
              <label>Konfirmasi password<input type="password" autoComplete="new-password" minLength={12} value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} required /></label>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <Button type="submit" kind="green" disabled={submitting}>{submitting ? "Menyimpan..." : "Simpan password baru"}</Button>
              <Button type="button" kind="outline" onClick={() => { setPasswordResetUser(null); setNewPassword(""); setConfirmNewPassword("") }}>Batal</Button>
            </div>
          </form>
        </section>
      )}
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
                  <label>PASSWORD<input type="password" autoComplete="new-password" minLength={12} value={form.password} onChange={(e) => setF("password", e.target.value)} required /></label>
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
                <div className="table-row table-head" style={{ gridTemplateColumns: "1.5fr 1fr 1fr .8fr 1.4fr" }}>
                  <span>Nama</span><span>Email</span><span>Role</span><span>Status</span><span>Aksi</span>
                </div>
                {list.map((u) => (
                  <div className="table-row" key={u.id_petugas} style={{ gridTemplateColumns: "1.5fr 1fr 1fr .8fr 1.4fr" }}>
                    <span>
                      <strong style={{ display: "block", fontSize: "11px" }}>{u.nama_lengkap}</strong>
                      <small style={{ color: "var(--text)", fontSize: "9px" }}>{u.bidang ? `Pendamping ${u.bidang}` : u.role}</small>
                    </span>
                    <span style={{ fontSize: "10px" }}>{u.email}</span>
                    <span><b className="status" style={{ background: u.role === "admin" ? "#e9f5ef" : "#faf1de", color: u.role === "admin" ? "var(--green)" : "var(--gold-dark)" }}>{u.role}</b></span>
                    <span><b className="status" style={{ background: u.is_active ? "#e9f5ef" : "#fdf0f0", color: u.is_active ? "var(--green)" : "var(--risk)" }}>{u.is_active ? "Aktif" : "Nonaktif"}</b></span>
                    <span className="table-actions">
                      {u.is_active === 1 && (
                        <button type="button" onClick={() => { setPasswordResetUser(u); setNewPassword(""); setConfirmNewPassword("") }}>Atur password</button>
                      )}
                      {u.is_active === 1 && (
                        <button type="button" onClick={() => handleNonaktifkan(u.id_petugas, u.nama_lengkap)} style={{ color: "var(--risk)" }}>Nonaktifkan</button>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ) : !loading && !loadError && <Empty title="Belum ada data pengguna" text="Tambahkan pengguna untuk mengelola akses sistem." />}
          </div>
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Chat Internal
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function InternalChat({ initialId = "" }: { initialId?: string }) {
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
        setChatError("")
        setApiRuang(ruang)
        if (ruang.length > 0 && !selectedRuangId) {
          const target = initialId ? ruang.find((r) => r.nomor_tiket === initialId) : ruang[0]
          setSelectedRuangId(target?.id_ruang ?? ruang[0].id_ruang)
        }
      })
      .catch((cause) => {
        setApiRuang([])
        setChatError(cause instanceof Error ? cause.message : "Gagal memuat ruang chat.")
      })
  }, [query])

  useEffect(() => {
    if (!selectedRuangId) return
    Api.getPesanRuang(selectedRuangId, pesanSearch || undefined)
      .then((items) => { setApiPesan(items); setChatError("") })
      .catch((cause) => {
        setApiPesan([])
        setChatError(cause instanceof Error ? cause.message : "Gagal memuat pesan.")
      })
  }, [selectedRuangId, pesanSearch])

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [apiPesan])

  const kirimPesan = async (e: FormEvent) => {
    e.preventDefault(); if (!draft.trim() || !selectedRuangId) return
    setChatError("")
    try {
      await Api.kirimPesanRuang(selectedRuangId, draft.trim())
      setDraft("")
      const updated = await Api.getPesanRuang(selectedRuangId); setApiPesan(updated)
    } catch (e) {
      setChatError(e instanceof Error ? e.message : "Gagal mengirim pesan.")
    }
  }

  // Saat ruang dipilih: muat pesan dan perbarui badge unread ke 0
  const pilihRuang = (idRuang: number) => {
    setSelectedRuangId(idRuang)
    // Langsung reset badge di state lokal agar hilang setelah dibuka
    setApiRuang(prev => prev.map(r => r.id_ruang === idRuang ? { ...r, unread_count: 0 } : r))
  }

  return (
    <main className="internal-content">
      <div className="internal-chat">
        <aside>
          <label className="chat-search"><Icon name="search" size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari tiket..." /></label>
          {apiRuang.length === 0 && !chatError && <Empty title="Belum ada ruang chat" text="Ruang chat tersedia setelah laporan masuk." />}
          {apiRuang.map((r) => (
            <button className={selectedRuangId === r.id_ruang ? "active" : ""} onClick={() => pilihRuang(r.id_ruang)} key={r.id_ruang}>
              <strong>{r.nomor_tiket}</strong>
              <span>{r.jenis_ruang.replace(/_/g, " ")}</span>
              {r.unread_count > 0 && <b className="badge">{r.unread_count}</b>}
            </button>
          ))}
        </aside>
        <section>
          <header>
            <span>CHAT KASUS Ã‚Â· LIVE</span>
            <h2>{apiRuang.find((r) => r.id_ruang === selectedRuangId)?.nomor_tiket ?? "Ã¢â‚¬â€"}</h2>
          </header>
          <label className="chat-search" style={{ padding: "0 1rem" }}><Icon name="search" size={15} /><input value={pesanSearch} onChange={(e) => setPesanSearch(e.target.value)} placeholder="Cari isi pesan..." /></label>
          {chatError && <div className="form-alert error" style={{ margin: "8px 12px" }}><Icon name="help" size={14} /> {chatError}</div>}
          <div ref={bodyRef} className="internal-chat-messages" style={{ flex: 1, background: "#f7f9f7", padding: "16px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, minHeight: 0 }}>
            {apiPesan.map((m) => (
              <div className={`message ${m.peran_pengirim !== "pelapor" ? "mine" : ""}`} key={m.id_pesan}>
                <small className="msg-sender">{m.nama_tampilan_pengirim}</small>
                <p>{m.isi_pesan}</p>
                <small>{new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</small>
              </div>
            ))}
            {apiPesan.length === 0 && !chatError && <Empty title="Belum ada pesan" text="Mulai percakapan dengan mengirim pesan di bawah." />}
          </div>
          <form onSubmit={kirimPesan} style={{ display: "flex", gap: 8, padding: "11px", borderTop: "1px solid var(--border)" }}>
            <input style={{ flex: 1, border: "1px solid var(--border)", borderRadius: 8, padding: "0 11px", height: 40 }} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tulis pesan..." />
            <Button type="submit" kind="green" disabled={!selectedRuangId}>Kirim</Button>
          </form>
        </section>
      </div>
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Pendampingan Page (pengganti Notes) Ã¢â‚¬â€ UC-16..18
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬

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
}: {
  role: Role
}) {
  // Ã¢â€â‚¬Ã¢â€â‚¬ Daftar kasus dari DB Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const [kasusList, setKasusList] = useState<KasusLokal[]>([])
  const [loadingKasus, setLoadingKasus] = useState(false)
  const [kasusError, setKasusError] = useState("")
  const [selectedId, setSelectedId] = useState<number | null>(null)   // id_penugasan
  const [notice, setNotice] = useState("")
  const [noticeKind, setNoticeKind] = useState<"success" | "error">("success")

  // Ã¢â€â‚¬Ã¢â€â‚¬ Sesi Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const jenisSesiOptions = role === "legal" ? JENIS_SESI_HUKUM : JENIS_SESI_PSIKOLOG
  const [jenisSesi, setJenisSesi] = useState(jenisSesiOptions[0])
  const [loadingMulai, setLoadingMulai] = useState(false)
  const [loadingSelesai, setLoadingSelesai] = useState(false)

  // Ã¢â€â‚¬Ã¢â€â‚¬ Catatan Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const [catatanResume, setCatatanResume] = useState("")
  const [catatanProgres, setCatatanProgres] = useState("")
  const [catatanRencana, setCatatanRencana] = useState("")
  const [catatanJadwal, setCatatanJadwal] = useState("")
  const [catatanTanggal, setCatatanTanggal] = useState(new Date().toISOString().slice(0, 10))
  const [loadingCatatan, setLoadingCatatan] = useState(false)
  const [catatanSaved, setCatatanSaved] = useState(false)

  // Ã¢â€â‚¬Ã¢â€â‚¬ Chat privat Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const [draftPesan, setDraftPesan] = useState("")
  const [pesanList, setPesanList] = useState<Api.PesanItem[]>([])
  const [loadingPesan, setLoadingPesan] = useState(false)
  const [chatErr, setChatErr] = useState("")
  const chatBodyRef = useRef<HTMLDivElement>(null)

  const notify = (msg: string, kind: "success" | "error" = "success") => {
    setNotice(msg); setNoticeKind(kind)
    setTimeout(() => setNotice(""), 4000)
  }

  // Ã¢â€â‚¬Ã¢â€â‚¬ Muat kasus dari DB Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const muatKasus = () => {
    setLoadingKasus(true)
    setKasusError("")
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
      .catch((cause) => {
        setKasusList([])
        setKasusError(cause instanceof Error ? cause.message : "Gagal memuat daftar kasus dari server.")
      })
      .finally(() => setLoadingKasus(false))
  }

  useEffect(() => { muatKasus() }, [])

  const kasus = kasusList.find((k) => k.idPenugasan === selectedId) ?? null

  // Ã¢â€â‚¬Ã¢â€â‚¬ Muat pesan ruang chat saat kasus berubah Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  useEffect(() => {
    if (!kasus?.idRuangChat) { setPesanList([]); return }
    setLoadingPesan(true)
    Api.getPesanRuang(kasus.idRuangChat)
      .then((items) => { setPesanList(items); setChatErr("") })
      .catch((cause) => {
        setPesanList([])
        setChatErr(cause instanceof Error ? cause.message : "Gagal memuat pesan.")
      })
      .finally(() => setLoadingPesan(false))
  }, [kasus?.idRuangChat])

  useEffect(() => {
    if (chatBodyRef.current) chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight
  }, [pesanList])

  // Ã¢â€â‚¬Ã¢â€â‚¬ Mulai pendampingan Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const handleMulai = async () => {
    if (!kasus) return
    setLoadingMulai(true)
    try {
      const res = await Api.mulaiPendampingan(kasus.idPenugasan, jenisSesi)
      notify(`Pendampingan dimulai pukul ${res.mulai_at}.`)
      setKasusList((prev) => prev.map((k) => k.idPenugasan === kasus.idPenugasan
        ? { ...k, statusSesi: "berlangsung", statusPenugasan: "aktif" }
        : k))
      muatKasus()
    } catch (e) {
      notify(e instanceof Api.ApiError ? e.message : "Gagal memulai pendampingan.", "error")
    } finally {
      setLoadingMulai(false)
    }
  }

  // Ã¢â€â‚¬Ã¢â€â‚¬ Simpan catatan Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const handleSimpanCatatan = async (e: FormEvent) => {
    e.preventDefault()
    if (!kasus || !catatanResume.trim()) return
    if (!kasus.idPendampingan) {
      notify("ID pendampingan belum tersedia. Muat ulang halaman.", "error")
      return
    }
    setLoadingCatatan(true)
    try {
      await Api.tambahCatatanPendampingan(kasus.idPendampingan, {
        resume_rahasia: catatanResume,
        hasil_progres: catatanProgres || undefined,
        rencana_tindak_lanjut: catatanRencana || undefined,
        jadwal_tindak_lanjut: catatanJadwal || undefined,
        tanggal_pendampingan: catatanTanggal,
      })
      notify("Catatan tersimpan ke database.")
      setCatatanResume(""); setCatatanSaved(true); setTimeout(() => setCatatanSaved(false), 2500)
      setCatatanProgres(""); setCatatanRencana(""); setCatatanJadwal("")
    } catch (e) {
      notify(e instanceof Api.ApiError ? e.message : "Gagal menyimpan catatan.", "error")
    } finally {
      setLoadingCatatan(false)
    }
  }

  // Ã¢â€â‚¬Ã¢â€â‚¬ Kirim pesan chat Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const handleKirimPesan = async (e: FormEvent) => {
    e.preventDefault()
    if (!draftPesan.trim() || !kasus?.idRuangChat) return
    setChatErr("")
    try {
      await Api.kirimPesanRuang(kasus.idRuangChat, draftPesan.trim())
      setDraftPesan("")
      const updated = await Api.getPesanRuang(kasus.idRuangChat)
      setPesanList(updated)
    } catch (e) {
      setChatErr(e instanceof Error ? e.message : "Gagal mengirim pesan.")
    }
  }

  // Ã¢â€â‚¬Ã¢â€â‚¬ Selesaikan pendampingan Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const handleSelesai = async () => {
    if (!kasus || !kasus.idPendampingan) { notify("ID pendampingan belum tersedia. Muat ulang halaman.", "error"); return }
    if (!confirm(`Selesaikan pendampingan untuk kasus ${kasus.nomorTiket}?\n\nTindakan ini akan:\nÃ¢â‚¬Â¢ Mengarsipkan ruang chat\nÃ¢â‚¬Â¢ Memperbarui status laporan ke "selesai" (jika tidak ada rujukan aktif lain)\nÃ¢â‚¬Â¢ Mencatat ke riwayat_status_laporan dan audit_aktivitas`)) return
    setLoadingSelesai(true)
    try {
      const res = await Api.selesaikanPendampingan(kasus.idPendampingan)
      notify(`Pendampingan selesai pada ${res.selesai_at}.`)
      setKasusList((prev) => prev.map((k) => k.idPenugasan === kasus.idPenugasan
        ? { ...k, statusSesi: "selesai", statusPenugasan: "selesai" }
        : k))
      setPesanList([])
    } catch (e) {
      notify(e instanceof Api.ApiError ? e.message : "Gagal menyelesaikan pendampingan.", "error")
    } finally {
      setLoadingSelesai(false)
    }
  }

  const isSesiAktif = kasus?.statusSesi === "berlangsung"
  const isSesiSelesai = kasus?.statusSesi === "selesai"
  const isBelumMulai = kasus?.statusSesi === "belum_dimulai" || !kasus?.statusSesi
  const noteLabel = role === "legal" ? "Catatan Hukum" : "Catatan Psikolog"
  const bidangLabel = role === "legal" ? "Hukum" : "Psikolog"

  // Ã¢â€â‚¬Ã¢â€â‚¬ Statistik ringkas Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const statTugaskan = kasusList.filter((k) => k.statusPenugasan === "ditugaskan").length
  const statAktif    = kasusList.filter((k) => k.statusSesi === "berlangsung").length
  const statSelesai  = kasusList.filter((k) => k.statusPenugasan === "selesai").length

  return (
    <main className="internal-content">
      <div className="data-label" style={{ marginBottom: 12 }}>
        {`TERHUBUNG DATABASE Ã‚Â· BIDANG ${bidangLabel.toUpperCase()}`}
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

        {/* Ã¢â€â‚¬Ã¢â€â‚¬ Kolom kiri: daftar kasus + tindakan Ã¢â€â‚¬Ã¢â€â‚¬ */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Daftar kasus */}
          <section className="internal-card">
            <Heading overline={loadingKasus ? "MEMUAT..." : `${kasusList.length} KASUS DITUGASKAN`} title="Kasus yang ditugaskan ke saya" />
            {kasusList.length === 0 && !loadingKasus && (
              <Empty title="Belum ada kasus" text="Admin perlu mendistribusikan kasus ke akun Anda." />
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
                        {k.namaJenis} Ã‚Â· {k.tanggalKejadian}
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
                    Tindakan ini tersimpan ke database setelah server mengonfirmasi.
                  </small>
                </section>
              )}

              {isSesiAktif && (
                <div className="sesi-active-badge">
                  <Icon name="check" size={14} />
                  <span>Sesi aktif Ã‚Â· <b>{jenisSesi}</b> Ã‚Â· Kasus {kasus.nomorTiket}</span>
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
                    <span>{noteLabel.toUpperCase()} Ã‚Â· RAHASIA (akses_terbatas = 1)</span>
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

        {/* Ã¢â€â‚¬Ã¢â€â‚¬ Kolom kanan: Chat privat Ã¢â€â‚¬Ã¢â€â‚¬ */}
        <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <section className="internal-card" style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 400 }}>
            <Heading overline="CHAT PRIVAT PENDAMPINGÃ¢â‚¬â€œPELAPOR" title={kasus ? kasus.nomorTiket : "Pilih kasus"} />
            {!kasus ? (
              <Empty title="Pilih kasus" text="Klik salah satu kasus di sebelah kiri untuk membuka ruang chat." />
            ) : !kasus.idRuangChat ? (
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
              </>
            )}
          </section>
        </aside>
      </div>
    </main>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Footer
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function Footer() {
  return (
    <footer className="public-footer">
      <Brand />
      <p>Tidak ada kanal kontak ditampilkan sebelum diverifikasi resmi.</p>
    </footer>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
// Root component
// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export default function Prototype() {
  const [page, setPage] = useState<PublicPage>("Beranda"),
    [wizard, setWizard] = useState(false),
    [loginScreen, setLoginScreen] = useState(false),
    [role, setRole] = useState<Role | null>(null),
    [petugas, setPetugas] = useState<PetugasInfo | null>(null),
    [chat, setChat] = useState<ReportView | null>(null),
    // Simpan hasil verifikasi lacak agar tidak perlu isi ulang saat kembali dari chat
    [trackerResult, setTrackerResult] = useState<ReportView | null>(null),
    [trackerEmail, setTrackerEmail] = useState(""),
    [sessionChanged, setSessionChanged] = useState(false)

  const nav = (p: PublicPage) => {
    setPage(p)
    setChat(null)
    // Jangan reset trackerResult agar bisa kembali ke halaman lacak tanpa isi ulang
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const openChat = (r: ReportView) => {
    setTrackerResult(r)
    setChat(r)
  }

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== "ppks_token") return
      setRole(null)
      setPetugas(null)
      setChat(null)
      setLoginScreen(true)
      setSessionChanged(true)
    }

    window.addEventListener("storage", handleStorage)
    return () => window.removeEventListener("storage", handleStorage)
  }, [])

  if (loginScreen && !role)
    return (
      <StaffLogin
        close={() => { setLoginScreen(false); setSessionChanged(false) }}
        sessionChanged={sessionChanged}
        enter={(r, info) => { setRole(r); setPetugas(info); setLoginScreen(false); setSessionChanged(false) }}
      />
    )

  if (role && petugas)
    return (
      <InternalPortal
        role={role}
        petugas={petugas}
        logout={async () => {
          await Api.logout()
          setRole(null); setPetugas(null)
        }}
      />
    )

  return (
    <div className="public-app">
      <PublicHeader page={page} navigate={nav} startReport={() => setWizard(true)} login={() => setLoginScreen(true)} />
      {chat ? (
        <PrivateChat report={chat} back={() => {
          setChat(null)
          setPage("Lacak Laporan")
        }} />
      ) : (
        <>
          {page === "Beranda" && <PublicHome start={() => setWizard(true)} track={() => nav("Lacak Laporan")} info={() => nav("Informasi & Panduan")} psikolog={() => nav("Pendampingan Psikologis")} hukum={() => nav("Bantuan Hukum")} />}
          {page === "Informasi & Panduan" && <Information />}
          {page === "Lacak Laporan" && <Tracker openChat={openChat} initialResult={trackerResult} onEmailFound={setTrackerEmail} />}
          {page === "Pusat Bantuan" && <HelpCenter />}
          {page === "Pendampingan Psikologis" && <PendampinganPsikologisPage back={() => nav("Beranda")} />}
          {page === "Bantuan Hukum" && <BantuanHukumPage back={() => nav("Beranda")} />}
        </>
      )}
      <Footer />
      {wizard && (
        <ReportWizard
          close={() => setWizard(false)}
          finish={() => {
            setWizard(false)
            setPage("Lacak Laporan")
          }}
        />
      )}
    </div>
  )
}
