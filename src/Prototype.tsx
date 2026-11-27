import { FormEvent, useEffect, useState } from "react"
import {
  Button,
  Icon,
  Information,
  ReportData,
  ReportWizard,
  SafeMap,
} from "./App"
import * as Api from "./services/api"

type PublicPage = "Beranda" | "Informasi & Panduan" | "Lacak Laporan" | "Pusat Bantuan"
type Role = "admin" | "psychologist" | "legal"
type SupportType = "Psikolog" | "Hukum"
type Status = "Diterima" | "Dalam Verifikasi" | "Dalam Penanganan" | "Menunggu Tindak Lanjut" | "Selesai"
type InternalPage = "Dashboard" | "Daftar Laporan" | "Chat" | "Statistik Kasus" | "Report" | "Peta Lokasi Rawan" | "Kasus Ditugaskan" | "Pendampingan"
type Companion = {
  id: string
  name: string
  role: Exclude<Role, "admin">
  service: SupportType
  gender: "Perempuan" | "Laki-laki"
  unit: string
}
type ReportHistory = {
  label: string
  at: string
  actor: string
}
type DemoNotification = {
  label: string
  state: string
}
type HeadingProps = {
  overline: string
  title: string
}
type EmptyProps = {
  title: string
  text: string
}
type DemoReport = {
  id: string
  data: ReportData
  submittedAt: string
  status: Status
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
}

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
  perpetratorDescription:
    "Pelaku dikenal oleh pelapor dan berada dalam lingkungan akademik yang sama.",
  story:
    "Pelapor menyampaikan kejadian perundungan berulang di lingkungan kampus.",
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
    history: [
      {
        label: "Laporan diterima",
        at: "14 Maret 2026, 14.10",
        actor: "Sistem simulasi",
      },
    ],
    notifications: [
      { label: "Konfirmasi penerimaan", state: "Simulasi terkirim" },
    ],
    notes: [],
  },
]
const companions: Companion[] = [
  {
    id: "PSI-01",
    name: "Ayu Rahma, M.Psi.",
    role: "psychologist",
    service: "Psikolog",
    gender: "Perempuan",
    unit: "Layanan Konseling UINSA",
  },
  {
    id: "PSI-02",
    name: "Raka Aditya, M.Psi.",
    role: "psychologist",
    service: "Psikolog",
    gender: "Laki-laki",
    unit: "Layanan Konseling UINSA",
  },
  {
    id: "HKM-01",
    name: "Dimas H., S.H.",
    role: "legal",
    service: "Hukum",
    gender: "Laki-laki",
    unit: "Pendampingan Hukum UINSA",
  },
  {
    id: "HKM-02",
    name: "Nadia Putri, S.H.",
    role: "legal",
    service: "Hukum",
    gender: "Perempuan",
    unit: "Pendampingan Hukum UINSA",
  },
]
const roleLabel = (role: Role) =>
  role === "admin"
    ? "Admin PPKS"
    : role === "psychologist"
      ? "Pendamping Psikolog"
      : "Pendamping Hukum"

function Brand() {
  return (
    <div className="public-brand">
      <span>
        <Icon name="shield" size={23} />
      </span>
      <div>
        <strong>Sahabat Kampus</strong>
        <small>Satgas PPKS UINSA</small>
      </div>
    </div>
  )
}

function PublicHeader({
  page,
  navigate,
  startReport,
  login,
}: {
  page: PublicPage
  navigate: (p: PublicPage) => void
  startReport: () => void
  login: () => void
}) {
  const [open, setOpen] = useState(false)
  const pages: PublicPage[] = [
    "Beranda",
    "Informasi & Panduan",
    "Lacak Laporan",
    "Pusat Bantuan",
  ]
  return (
    <header className="public-header">
      <Brand />
      <button
        className="mobile-menu"
        onClick={() => setOpen(!open)}
        aria-label="Menu"
      >
        <Icon name={open ? "close" : "book"} />
      </button>
      <nav className={open ? "open" : ""}>
        {pages.map((p) => (
          <button
            key={p}
            className={page === p ? "active" : ""}
            onClick={() => {
              navigate(p)
              setOpen(false)
            }}
          >
            {p}
          </button>
        ))}
        <button className="mobile-staff" onClick={login}>
          Masuk Petugas
        </button>
      </nav>
      <div className="public-actions">
        <button className="staff-link" onClick={login}>
          Masuk Petugas
        </button>
        <Button kind="green" onClick={startReport}>
          Buat Laporan
        </Button>
      </div>
    </header>
  )
}

function PublicHome({
  start,
  track,
  info,
}: {
  start: () => void
  track: () => void
  info: () => void
}) {
  return (
    <main className="public-main">
      <section className="public-hero">
        <div className="hero-copy">
          <div className="eyebrow light">
            <Icon name="shield" size={14} /> RUANG AMAN KAMPUS
          </div>
          <h1>
            Anda tidak harus
            <br />
            menghadapinya sendiri.
          </h1>
          <p>
            Ruang pelaporan dan panduan yang suportif untuk warga kampus.
            Gunakan satu alur pelaporan privat tanpa perlu membuat akun.
          </p>
          <div className="hero-actions">
            <Button onClick={start} icon="arrow">
              Buat laporan
            </Button>
            <Button kind="ghost" onClick={track}>
              <Icon name="search" size={16} /> Lacak laporan
            </Button>
          </div>
          <div className="prototype-note">
            <Icon name="help" size={14} /> Prototype memakai data simulasi dan
            belum terhubung server.
          </div>
        </div>
        <div className="hero-symbol">
          <div>
            <Icon name="shield" size={110} />
            <span>
              <Icon name="heart" size={30} />
            </span>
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
          <button>
            <i className="rose">
              <Icon name="heart" />
            </i>
            <h3>Pendampingan Psikologis</h3>
            <p>Dukungan empatik melalui petugas yang ditugaskan.</p>
            <b>
              Pelajari alur <Icon name="arrow" size={14} />
            </b>
          </button>
          <button>
            <i className="gold">
              <Icon name="scale" />
            </i>
            <h3>Bantuan Hukum</h3>
            <p>Informasi pendampingan hukum sesuai kebutuhan.</p>
            <b>
              Pelajari alur <Icon name="arrow" size={14} />
            </b>
          </button>
          <button onClick={info}>
            <i className="blue">
              <Icon name="book" />
            </i>
            <h3>Informasi & Panduan</h3>
            <p>Materi edukasi hak, pelaporan, dan pencegahan.</p>
            <b>
              Buka informasi <Icon name="arrow" size={14} />
            </b>
          </button>
        </div>
      </section>
      <section className="how-it-works">
        <div className="public-title">
          <span>ALUR SEDERHANA</span>
          <h2>Anda tetap memegang kendali</h2>
        </div>
        <div>
          {[
            "Pilih cara melapor",
            "Ceritakan kejadian",
            "Simpan ID laporan",
            "Lacak dengan verifikasi",
          ].map((x, i) => (
            <article key={x}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              <span>{x}</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function Tracker({
  reports,
  openChat,
}: {
  reports: DemoReport[]
  openChat: (r: DemoReport) => void
}) {
  const [id, setId] = useState(""),
    [phone, setPhone] = useState(""),
    [result, setResult] = useState<DemoReport | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false)

  const verify = async (e: FormEvent) => {
    e.preventDefault()
    setError("")
    setResult(null)
    setLoading(true)

    // ---- Coba backend terlebih dahulu ----
    try {
      const res = await Api.lacakLaporan(id.trim(), phone.trim())
      const lap = res.laporan
      // Buat DemoReport sementara dari data backend
      const demoFromApi: DemoReport = {
        id: lap.nomor_tiket,
        data: {
          method: "Pelaporan privat",
          role: lap.peran_pelapor,
          reporterName: "",
          reporterGender: lap.jenis_kelamin,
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
          phone: phone.trim(),
          email: "",
          agree: true,
        },
        submittedAt: lap.created_at,
        status: (lap.status_laporan as DemoReport["status"]) || "Diterima",
        verified: lap.status_laporan !== "baru",
        assigned: lap.rujukan_aktif.length > 0,
        assignedType: null,
        assignedTo: null,
        distributionStatus:
          lap.rujukan_aktif.length > 0 ? "Ditugaskan" : "Belum didistribusikan",
        statusDescription:
          lap.riwayat_status.length > 0
            ? lap.riwayat_status[lap.riwayat_status.length - 1].keterangan
            : "Laporan diterima.",
        supportStarted: lap.status_laporan === "dalam_pendampingan",
        history: lap.riwayat_status.map((r) => ({
          label: `${r.status_sebelumnya ?? "—"} → ${r.status_baru}`,
          at: r.created_at,
          actor: "Satgas PPKS",
        })),
        notifications: [
          { label: "ID tiket dikirim ke email", state: "Terkirim" },
        ],
        notes: [],
      }
      setResult(demoFromApi)
      setLoading(false)
      return
    } catch {
      // Backend tidak terjangkau → fallback ke data simulasi lokal
    }

    // ---- Fallback simulasi lokal ----
    const found = reports.find(
      (r) => r.id.toLowerCase() === id.trim().toLowerCase(),
    )
    if (!found) {
      setError("ID laporan tidak ditemukan.")
      setLoading(false)
      return
    }
    if (found.data.phone.replace(/\D/g, "") !== phone.replace(/\D/g, "")) {
      setError("Verifikasi gagal. Nomor handphone tidak sesuai.")
      setLoading(false)
      return
    }
    setResult(found)
    setLoading(false)
  }

  return (
    <main className="public-subpage">
      <div className="subpage-heading">
        <span className="eyebrow">PELACAKAN DENGAN VERIFIKASI</span>
        <h1>Lacak perkembangan laporan</h1>
        <p>
          ID saja tidak cukup. Masukkan nomor handphone yang digunakan saat
          melapor.
        </p>
      </div>
      <div className="tracker-grid">
        <form className="track-form" onSubmit={verify}>
          <div className="demo-tag">AKSES TERVERIFIKASI</div>
          <label>
            ID LAPORAN
            <input
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="PPKS-260314-DEMO"
              disabled={loading}
            />
          </label>
          <label>
            NOMOR HANDPHONE
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Nomor saat melapor"
              disabled={loading}
            />
          </label>
          {error && (
            <div className="form-alert error">
              <Icon name="help" size={16} />
              {error}
            </div>
          )}
          <Button type="submit" kind="green" icon="search" disabled={loading}>
            {loading ? "Memverifikasi..." : "Verifikasi & lacak"}
          </Button>
          <p className="demo-hint">
            Data contoh:{" "}
            <button
              type="button"
              onClick={() => {
                setId("PPKS-260314-DEMO")
                setPhone("081234567890")
              }}
            >
              isi otomatis
            </button>
          </p>
        </form>
        <section className="track-result">
          {!result ? (
            <Empty
              title="Status laporan tampil di sini"
              text="Verifikasi akses untuk menjaga informasi laporan."
            />
          ) : (
            <>
              <div className="result-head">
                <div>
                  <span>{result.id}</span>
                  <h2>{result.data.type || "Menunggu klasifikasi"}</h2>
                </div>
                <b className="status done">
                  <Icon name="clock" size={13} />
                  {result.status}
                </b>
              </div>
              <div className="safe-summary">
                <strong>Ringkasan aman</strong>
                <p>
                  Diterima {result.submittedAt}. Detail sensitif tidak
                  ditampilkan di pelacakan.
                </p>
                <p>
                  <b>Keterangan status:</b> {result.statusDescription}
                </p>
              </div>
              <div className="timeline">
                <h3>Riwayat status</h3>
                {result.history.map((h, i) => (
                  <div key={i}>
                    <i />
                    <p>
                      <strong>{h.label}</strong>
                      <span>
                        {h.at} · {h.actor}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
              <Button
                kind="green"
                onClick={() => openChat(result)}
                icon="message"
              >
                Buka chat privat
              </Button>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

function PrivateChat({
  report,
  back,
}: {
  report: DemoReport
  back: () => void
}) {
  const [draft, setDraft] = useState(""),
    [messages, setMessages] = useState([
      {
        mine: false,
        text: "Ruang chat simulasi ini terikat khusus pada laporan Anda.",
        time: "09.30",
      },
    ])
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (draft.trim()) {
      setMessages([
        ...messages,
        { mine: true, text: draft.trim(), time: "Sekarang" },
      ])
      setDraft("")
    }
  }
  return (
    <main className="public-subpage chat-page">
      <button className="back-link" onClick={back}>
        ← Kembali
      </button>
      <div className="chat-shell">
        <header>
          <div>
            <span>CHAT PRIVAT · SIMULASI</span>
            <h2>{report.id}</h2>
          </div>
          <b>
            <i /> Akses terverifikasi
          </b>
        </header>
        <div className="public-chat-body">
          {messages.map((m, i) => (
            <div className={`message ${m.mine ? "mine" : ""}`} key={i}>
              <p>{m.text}</p>
              <span>
                {m.time} · {m.mine ? "Terkirim (simulasi)" : "Petugas demo"}
              </span>
            </div>
          ))}
        </div>
        <form className="composer" onSubmit={send}>
          <div className="composer-input">
            <Icon name="message" size={16} />
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Tulis pesan simulasi..."
            />
          </div>
          <Button type="submit" kind="green" icon="send">
            Kirim
          </Button>
        </form>
      </div>
    </main>
  )
}

const faqs = [
  [
    "Apakah saya perlu membuat akun?",
    "Tidak. Pelapor dapat membuat laporan tanpa login.",
  ],
  [
    "Kontak apa yang wajib diisi?",
    "Email dan nomor handphone wajib untuk verifikasi serta notifikasi ID laporan.",
  ],
  [
    "Apakah data tersimpan permanen?",
    "Tidak. Data hanya tersimpan selama sesi browser.",
  ],
  [
    "Mengapa tidak ada kontak darurat?",
    "Prototype tidak menampilkan kanal yang belum diverifikasi resmi.",
  ],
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
              <button onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{f[0]}</span>
                <Icon name="chevron" size={17} />
              </button>
              {open === i && <p>{f[1]}</p>}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function StaffLogin({
  enter,
  close,
}: {
  enter: (r: Role) => void
  close: () => void
}) {
  const [show, setShow] = useState(false),
    [loading, setLoading] = useState<Role | null>(null),
    [error, setError] = useState(""),
    [username, setUsername] = useState(""),
    [password, setPassword] = useState("")

  // Login ke backend; jika gagal/offline → fallback demo
  const tryLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError("Username dan password wajib diisi, atau gunakan akun simulasi.")
      return
    }
    setLoading("admin")
    setError("")
    try {
      const res = await Api.login(username.trim(), password.trim())
      const { role, bidang } = res.petugas
      let mapped: Role = "admin"
      if (role === "pendamping") {
        mapped = bidang === "hukum" ? "legal" : "psychologist"
      }
      enter(mapped)
    } catch (e) {
      setError(
        e instanceof Api.ApiError && e.status !== 0
          ? e.message
          : "Backend tidak terjangkau — gunakan akun simulasi.",
      )
    } finally {
      setLoading(null)
    }
  }

  const demo = (r: Role) => {
    setLoading(r)
    setTimeout(() => enter(r), 450)
  }

  return (
    <div className="login-screen">
      <button className="login-back" onClick={close}>
        ← Kembali ke area publik
      </button>
      <section className="login-card">
        <Brand />
        <div className="demo-tag">LOGIN PETUGAS</div>
        <h1>Masuk ke ruang kerja</h1>
        <p>Login menggunakan akun backend, atau pilih akun simulasi di bawah.</p>
        <label>
          USERNAME ATAU EMAIL
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="petugas@uinsa.ac.id"
            disabled={!!loading}
          />
        </label>
        <label>
          PASSWORD
          <div>
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={!!loading}
              onKeyDown={(e) => e.key === "Enter" && tryLogin()}
            />
            <button type="button" onClick={() => setShow(!show)}>
              {show ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
        </label>
        {error && <div className="form-alert error">{error}</div>}
        <Button
          kind="green"
          disabled={!!loading}
          onClick={tryLogin}
        >
          {loading ? "Memuat..." : "Masuk"}
        </Button>
        <div className="demo-accounts">
          <span>AKUN SIMULASI (tanpa backend)</span>
          <button onClick={() => demo("admin")} disabled={!!loading}>
            <b>Admin PPKS</b>
            <small>
              {loading === "admin" ? "Memuat..." : "Masuk dashboard admin →"}
            </small>
          </button>
          <button onClick={() => demo("psychologist")} disabled={!!loading}>
            <b>Pendamping Psikolog</b>
            <small>
              {loading === "psychologist"
                ? "Memuat..."
                : "Masuk dashboard psikolog →"}
            </small>
          </button>
          <button onClick={() => demo("legal")} disabled={!!loading}>
            <b>Pendamping Hukum</b>
            <small>
              {loading === "legal" ? "Memuat..." : "Masuk dashboard hukum →"}
            </small>
          </button>
        </div>
      </section>
    </div>
  )
}

const adminMenu: InternalPage[] = [
  "Dashboard",
  "Daftar Laporan",
  "Chat",
  "Statistik Kasus",
  "Report",
  "Peta Lokasi Rawan",
]
const counselorMenu: InternalPage[] = [
  "Dashboard",
  "Kasus Ditugaskan",
  "Chat",
  "Pendampingan",
]
function InternalPortal({
  role,
  reports,
  setReports,
  logout,
}: {
  role: Role
  reports: DemoReport[]
  setReports: (r: DemoReport[]) => void
  logout: () => void
}) {
  const [page, setPage] = useState<InternalPage>("Dashboard"),
    [selected, setSelected] = useState<DemoReport | null>(null),
    [chatTarget, setChatTarget] = useState("")
  const menu = role === "admin" ? adminMenu : counselorMenu
  const assignedReports =
    role === "admin"
      ? reports
      : reports.filter(
          (report) =>
            report.assignedTo &&
            companions.find((item) => item.id === report.assignedTo)?.role ===
              role,
        )
  const openReport = (r: DemoReport) => {
    setSelected(r)
    setPage(role === "admin" ? "Daftar Laporan" : "Kasus Ditugaskan")
  }
  const update = (id: string, c: Partial<DemoReport>, event?: string) =>
    setReports(
      reports.map((r) =>
        r.id === id
          ? {
              ...r,
              ...c,
              history: event
                ? [
                    ...r.history,
                    {
                      label: event,
                      at: new Date().toLocaleString("id-ID"),
                      actor:
                        role === "admin" ? "Admin PPKS demo" : roleLabel(role),
                    },
                  ]
                : r.history,
            }
          : r,
      ),
    )
  const current = selected && reports.find((r) => r.id === selected.id)
  return (
    <div className="internal-shell">
      <aside className="internal-sidebar">
        <Brand />
        <div className="role-badge">
          <Icon
            name={
              role === "admin" ? "shield" : role === "legal" ? "scale" : "heart"
            }
            size={17}
          />
          <div>
            <small>MODE SIMULASI</small>
            <strong>{roleLabel(role)}</strong>
          </div>
        </div>
        <nav>
          {menu.map((p) => (
            <button
              className={page === p ? "active" : ""}
              key={p}
              onClick={() => {
                setPage(p)
                setSelected(null)
              }}
            >
              <Icon
                name={
                  p === "Dashboard"
                    ? "home"
                    : p === "Chat"
                      ? "message"
                      : p.includes("Peta")
                        ? "map"
                        : p.includes("Statistik")
                          ? "calendar"
                          : p === "Report"
                            ? "book"
                            : "file"
                }
                size={18}
              />
              <span>{p}</span>
            </button>
          ))}
        </nav>
        <button className="internal-logout" onClick={logout}>
          Keluar simulasi
        </button>
      </aside>
      <div className="internal-workspace">
        <header className="internal-header">
          <div>
            <span>
              {role === "admin"
                ? "AREA ADMIN PPKS"
                : `AREA ${roleLabel(role).toUpperCase()}`}
            </span>
            <h1>{current ? "Detail Laporan" : page}</h1>
          </div>
          <div className="internal-profile">
            <span>
              {role === "admin" ? "AP" : role === "psychologist" ? "PS" : "PH"}
            </span>
            <div>
              <strong>
                {role === "admin" ? "Admin Demo" : roleLabel(role)}
              </strong>
              <small>Akun simulasi</small>
            </div>
          </div>
        </header>
        {current ? (
          <ReportDetail
            role={role}
            report={current}
            update={update}
            back={() => setSelected(null)}
          />
        ) : (
          <>
            {page === "Dashboard" && (
              <Dashboard role={role} reports={reports} open={openReport} />
            )}
            {page === "Daftar Laporan" && (
              <ReportList
                reports={reports}
                open={setSelected}
                openChat={(id) => {
                  setChatTarget(id)
                  setPage("Chat")
                }}
              />
            )}
            {page === "Kasus Ditugaskan" && (
              <ReportList
                reports={assignedReports}
                open={setSelected}
                assigned
              />
            )}
            {page === "Statistik Kasus" && <Stats reports={reports} />}
            {page === "Report" && <FlexibleReport reports={reports} />}
            {page === "Peta Lokasi Rawan" && (
              <div className="embedded-map">
                <div className="data-label">
                  ILUSTRASI / DATA CONTOH · TANPA TITIK PRESISI
                </div>
                <SafeMap />
              </div>
            )}
            {page === "Chat" && (
              <InternalChat reports={assignedReports} initialId={chatTarget} />
            )}
            {page === "Pendampingan" && (
              <Notes reports={assignedReports} update={update} role={role} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Dashboard({
  role,
  reports,
  open,
}: {
  role: Role
  reports: DemoReport[]
  open: (r: DemoReport) => void
}) {
  // Statistik dari backend (dengan fallback ke simulasi lokal)
  const [apiStats, setApiStats] = useState<Record<string, number> | null>(null)
  useEffect(() => {
    if (role !== "admin") return
    Api.getStatistikDashboard()
      .then((res) => setApiStats(res.data.distribusi_status))
      .catch(() => setApiStats(null))
  }, [role])

  const list =
    role === "admin"
      ? reports
      : reports.filter(
          (report) =>
            report.assignedTo &&
            companions.find((item) => item.id === report.assignedTo)?.role ===
              role,
        )

  // Gunakan data API jika tersedia, fallback ke simulasi
  const stats =
    role === "admin"
      ? [
          ["Total laporan", apiStats ? Object.values(apiStats).reduce((a, b) => a + b, 0) : reports.length],
          ["Menunggu verifikasi", apiStats?.baru ?? reports.filter((r) => !r.verified).length],
          ["Dalam penanganan", apiStats ? (apiStats.terverifikasi ?? 0) + (apiStats.ditugaskan ?? 0) + (apiStats.dalam_pendampingan ?? 0) : reports.filter((r) => r.status === "Dalam Penanganan").length],
          ["Selesai", apiStats?.selesai ?? reports.filter((r) => r.status === "Selesai").length],
        ]
      : [
          ["Kasus ditugaskan", list.length],
          [
            "Perlu tindak lanjut",
            list.filter((r) => r.status === "Menunggu Tindak Lanjut").length,
          ],
          [
            "Pendampingan berjalan",
            list.filter((r) => r.status === "Dalam Penanganan").length,
          ],
          ["Selesai", list.filter((r) => r.status === "Selesai").length],
        ]

  return (
    <main className="internal-content">
      <div className="data-label">
        {apiStats ? "DATA LIVE DARI BACKEND" : "DATA CONTOH · TERSIMPAN SELAMA SESI"}
      </div>
      <section className="internal-stats">
        {stats.map(([x, n]) => (
          <article key={x}>
            <span>
              <Icon name="file" />
            </span>
            <strong>{n}</strong>
            <p>{x}</p>
          </article>
        ))}
      </section>
      <section className="dashboard-grid">
        <div className="internal-card">
          <Heading
            overline="LAPORAN TERBARU"
            title={
              role === "admin"
                ? "Daftar laporan masuk"
                : "Kasus yang ditugaskan"
            }
          />
          {list.length ? (
            <div className="compact-list">
              {list.map((r) => (
                <button key={r.id} onClick={() => open(r)}>
                  <span>
                    <strong>{r.id}</strong>
                    <small>{r.data.type || "Belum diklasifikasi"}</small>
                  </span>
                  <b className="status">{r.status}</b>
                </button>
              ))}
            </div>
          ) : (
            <Empty
              title="Belum ada kasus"
              text="Kasus tampil setelah Admin membuat rujukan."
            />
          )}
        </div>
        <div className="internal-card activity">
          <Heading overline="AKTIVITAS" title="Riwayat simulasi" />
          {list
            .flatMap((r) => r.history.map((h) => ({ ...h, id: r.id })))
            .slice(-4)
            .reverse()
            .map((h, i) => (
              <div key={i}>
                <i />
                <p>
                  <strong>{h.label}</strong>
                  <span>
                    {h.id} · {h.at}
                  </span>
                </p>
              </div>
            ))}
        </div>
      </section>
    </main>
  )
}
function Heading({ overline, title }: HeadingProps) {
  return (
    <div className="card-heading">
      <div>
        <span>{overline}</span>
        <h2>{title}</h2>
      </div>
    </div>
  )
}
function Empty({ title, text }: EmptyProps) {
  return (
    <div className="empty-state">
      <span>
        <Icon name="shield" size={30} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

function ReportList({
  reports,
  open,
  openChat,
  assigned = false,
}: {
  reports: DemoReport[]
  open: (r: DemoReport) => void
  openChat?: (id: string) => void
  assigned?: boolean
}) {
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState("Semua")
  const visible = reports.filter(
    (r) =>
      (r.id.toLowerCase().includes(q.toLowerCase()) ||
        r.data.type.toLowerCase().includes(q.toLowerCase())) &&
      (filter === "Semua" || r.status === filter),
  )
  return (
    <main className="internal-content">
      <div className="table-tools">
        <label>
          <Icon name="search" size={17} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari ID atau jenis..."
          />
        </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>Semua</option>
          <option>Dalam Verifikasi</option>
          <option>Dalam Penanganan</option>
          <option>Selesai</option>
        </select>
      </div>
      <div className="internal-card table-card">
        <Heading
          overline="DATA CONTOH"
          title={assigned ? "Kasus yang ditugaskan" : "Daftar laporan"}
        />
        {visible.length ? (
          <div className="report-table">
            <div className="table-row table-head">
              <span>ID</span>
              <span>Tanggal masuk</span>
              <span>Jenis kejadian</span>
              <span>Status</span>
              <span>Aksi</span>
            </div>
            {visible.map((r) => (
              <div className="table-row" key={r.id}>
                <strong>{r.id}</strong>
                <span>{r.submittedAt}</span>
                <span>{r.data.type || "Menunggu klasifikasi"}</span>
                <span className="status-stack">
                  <b className="status">{r.status}</b>
                  <small>{r.distributionStatus}</small>
                </span>
                <span className="table-actions">
                  <button onClick={() => open(r)}>Detail</button>
                  {openChat && (
                    <button onClick={() => openChat(r.id)}>
                      <Icon name="message" size={13} /> Chat
                    </button>
                  )}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <Empty title="Tidak ada data" text="Ubah pencarian atau filter." />
        )}
        <div className="pagination">
          <button disabled>←</button>
          <b>1</b>
          <button disabled>→</button>
        </div>
      </div>
    </main>
  )
}

function ReportDetail({
  role,
  report,
  update,
  back,
}: {
  role: Role
  report: DemoReport
  update: (id: string, c: Partial<DemoReport>, e?: string) => void
  back: () => void
}) {
  const [status, setStatus] = useState<Status>(report.status),
    [notice, setNotice] = useState(""),
    [statusDescription, setStatusDescription] = useState(
      report.statusDescription,
    ),
    [referralType, setReferralType] = useState<SupportType>(
      report.assignedType || "Psikolog",
    ),
    [companionId, setCompanionId] = useState(
      report.assignedTo ||
        companions.find((item) => item.service === "Psikolog")?.id ||
        "",
    )
  const availableCompanions = companions.filter(
    (item) => item.service === referralType,
  )
  const act = (msg: string, c: Partial<DemoReport>, e: string) => {
    update(report.id, c, e)
    setNotice(msg)
    setTimeout(() => setNotice(""), 1800)
  }
  return (
    <main className="internal-content">
      <button className="back-link" onClick={back}>
        ← Kembali
      </button>
      {notice && (
        <div className="form-alert success">
          <Icon name="check" size={16} />
          {notice}
        </div>
      )}
      <div className="detail-layout">
        <section className="internal-card report-detail">
          <div className="detail-title">
            <div>
              <span>{report.id}</span>
              <h2>{report.data.type || "Belum diklasifikasi"}</h2>
            </div>
            <b className="status">{report.status}</b>
          </div>
          <div className="restricted">
            <Icon name="lock" size={16} />
            <p>
              <strong>Akses terbatas.</strong> Informasi hanya untuk kebutuhan
              demo sesuai peran.
            </p>
          </div>
          <h3>Informasi kejadian</h3>
          <dl>
            <div>
              <dt>Metode</dt>
              <dd>{report.data.method}</dd>
            </div>
            <div>
              <dt>Peran</dt>
              <dd>{report.data.role}</dd>
            </div>
            <div>
              <dt>Waktu</dt>
              <dd>
                {report.data.date} {report.data.time}
              </dd>
            </div>
            <div>
              <dt>Lokasi umum</dt>
              <dd>{report.data.location}</dd>
            </div>
            <div>
              <dt>Jenis kelamin pelapor</dt>
              <dd>{report.data.reporterGender || "Tidak dicantumkan"}</dd>
            </div>
            <div>
              <dt>Status distribusi</dt>
              <dd>{report.distributionStatus}</dd>
            </div>
          </dl>
          <h3>Deskripsi pelaku</h3>
          <dl>
            <div>
              <dt>Kategori</dt>
              <dd>{report.data.perpetratorCategory}</dd>
            </div>
            <div>
              <dt>Jenis kelamin</dt>
              <dd>{report.data.perpetratorGender || "Belum diketahui"}</dd>
            </div>
            <div>
              <dt>Identitas diketahui</dt>
              <dd>{report.data.perpetratorIdentity || "Belum diketahui"}</dd>
            </div>
            <div>
              <dt>Deskripsi</dt>
              <dd>{report.data.perpetratorDescription}</dd>
            </div>
          </dl>
          <h3>Kronologi</h3>
          <p className="story-copy">{report.data.story}</p>
          <h3>Lampiran</h3>
          {report.data.files.map((f) => (
            <div className="attachment-row" key={f.name}>
              <Icon name="file" size={16} />
              {f.name} · {f.size}
            </div>
          ))}
          {role === "admin" && (
            <>
              <h3>Kontak pelapor · terbatas</h3>
              <div className="contact-restricted">
                {report.data.phone} {report.data.email}
              </div>
            </>
          )}
        </section>
        <aside className="detail-actions">
          <section className="internal-card">
            <h3>{role === "admin" ? "Tindakan Admin" : "Pendampingan"}</h3>
            {role === "admin" ? (
              <>
                <Button
                  kind="green"
                  disabled={report.verified}
                  onClick={() =>
                    act(
                      "Laporan diverifikasi.",
                      { verified: true, status: "Dalam Verifikasi" },
                      "Laporan diverifikasi",
                    )
                  }
                >
                  {report.verified
                    ? "Sudah diverifikasi"
                    : "Verifikasi laporan"}
                </Button>
                <Button
                  kind="outline"
                  disabled={!report.verified}
                  onClick={() => {
                    const companion = companions.find(
                      (item) => item.id === companionId,
                    )
                    if (!companion) return
                    act(
                      `Kasus didistribusikan ke ${companion.name}.`,
                      {
                        assigned: true,
                        assignedType: referralType,
                        assignedTo: companion.id,
                        distributionStatus: "Ditugaskan",
                      },
                      `Distribusi ${referralType} kepada ${companion.name}`,
                    )
                  }}
                >
                  {report.assigned ? "Perbarui distribusi" : "Distribusikan"}
                </Button>
                <label>
                  JENIS PENDAMPING
                  <select
                    value={referralType}
                    onChange={(e) => {
                      const type = e.target.value as SupportType
                      setReferralType(type)
                      setCompanionId(
                        companions.find((item) => item.service === type)?.id ||
                          "",
                      )
                    }}
                  >
                    <option>Psikolog</option>
                    <option>Hukum</option>
                  </select>
                </label>
                <label>
                  PETUGAS PENDAMPING
                  <select
                    value={companionId}
                    onChange={(e) => setCompanionId(e.target.value)}
                  >
                    {availableCompanions.map((item) => (
                      <option value={item.id} key={item.id}>
                        {item.name} · {item.gender}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  PERBARUI STATUS
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Status)}
                  >
                    {[
                      "Diterima",
                      "Dalam Verifikasi",
                      "Dalam Penanganan",
                      "Menunggu Tindak Lanjut",
                      "Selesai",
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  KETERANGAN STATUS
                  <textarea
                    rows={4}
                    value={statusDescription}
                    onChange={(e) => setStatusDescription(e.target.value)}
                    placeholder="Jelaskan perkembangan atau alasan perubahan status"
                  />
                </label>
                <Button
                  disabled={!statusDescription.trim()}
                  onClick={() =>
                    act(
                      "Status diperbarui.",
                      {
                        status,
                        statusDescription,
                        distributionStatus:
                          status === "Selesai"
                            ? "Selesai"
                            : report.distributionStatus,
                        notifications: [
                          ...report.notifications,
                          {
                            label: `Status: ${status}`,
                            state: "Simulasi terkirim",
                          },
                        ],
                      },
                      `Status diubah menjadi ${status}: ${statusDescription}`,
                    )
                  }
                >
                  Simpan status
                </Button>
              </>
            ) : (
              <div className="support-direction">
                <Icon name="arrow" size={16} />
                <p>
                  Mulai dan kelola proses melalui menu <b>Pendampingan</b>.
                  Status saat ini: {report.distributionStatus}.
                </p>
              </div>
            )}
          </section>
          <section className="internal-card history-card">
            <h3>Riwayat</h3>
            {report.history.map((h, i) => (
              <div key={i}>
                <i />
                <p>
                  <strong>{h.label}</strong>
                  <span>
                    {h.at}
                    <br />
                    {h.actor}
                  </span>
                </p>
              </div>
            ))}
          </section>
          <section className="internal-card">
            <h3>Notifikasi</h3>
            {report.notifications.map((n, i) => (
              <p className="notification-row" key={i}>
                <span>{n.label}</span>
                <b>{n.state}</b>
              </p>
            ))}
            <small className="integration-note">
              Pengiriman nyata membutuhkan backend.
            </small>
          </section>
        </aside>
      </div>
    </main>
  )
}

function Stats({ reports }: { reports: DemoReport[] }) {
  const rows: [string, number][] = [
      ["Diterima", reports.filter((r) => r.status === "Diterima").length],
      [
        "Verifikasi",
        reports.filter((r) => r.status === "Dalam Verifikasi").length,
      ],
      [
        "Penanganan",
        reports.filter((r) => r.status === "Dalam Penanganan").length,
      ],
      ["Selesai", reports.filter((r) => r.status === "Selesai").length],
    ],
    max = Math.max(1, ...rows.map((r) => r[1]))
  return (
    <main className="internal-content">
      <div className="data-label">DATA CONTOH · ANONIM / AGREGAT</div>
      <section className="internal-card chart-card">
        <Heading overline="RINGKASAN KASUS" title="Distribusi status laporan" />
        <div className="bar-chart">
          {rows.map(([x, n]) => (
            <div key={x}>
              <span>{x}</span>
              <i>
                <b style={{ width: `${(n / max) * 100}%` }} />
              </i>
              <strong>{n}</strong>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
function FlexibleReport({ reports }: { reports: DemoReport[] }) {
  const [statusFilter, setStatusFilter] = useState("Semua"),
    [serviceFilter, setServiceFilter] = useState("Semua"),
    [periodeMulai, setPeriodeMulai] = useState(""),
    [periodeSelesai, setPeriodeSelesai] = useState(""),
    [eksporStatus, setEksporStatus] = useState<"idle" | "loading" | "done" | "error">("idle"),
    [eksporMsg, setEksporMsg] = useState("")

  // Filter tanggal: bandingkan submittedAt (simulasi) atau created_at (backend)
  const filtered = reports.filter((report) => {
    const matchStatus =
      statusFilter === "Semua" || report.status === statusFilter
    const matchService =
      serviceFilter === "Semua" ||
      report.assignedType === serviceFilter ||
      (serviceFilter === "Belum dirujuk" && !report.assignedType)

    // Coba ambil tanggal dari submittedAt (format: "14 Maret 2026, 14.10")
    // Fallback: bandingkan numerik dari ID tiket PPKS-YYMMDD-XXXX
    let matchDate = true
    if (periodeMulai || periodeSelesai) {
      // Ekstrak tanggal dari nomor tiket PPKS-261106-XXXX → 2026-11-06
      const tiketMatch = report.id.match(/PPKS-(\d{2})(\d{2})(\d{2})-/)
      if (tiketMatch) {
        const tgl = `20${tiketMatch[1]}-${tiketMatch[2]}-${tiketMatch[3]}`
        if (periodeMulai && tgl < periodeMulai) matchDate = false
        if (periodeSelesai && tgl > periodeSelesai) matchDate = false
      }
    }

    return matchStatus && matchService && matchDate
  })

  // Ekspor: coba backend, fallback info simulasi
  const handleEkspor = async () => {
    if (!periodeMulai || !periodeSelesai) {
      setEksporMsg("Pilih rentang tanggal terlebih dahulu.")
      setEksporStatus("error")
      return
    }
    setEksporStatus("loading")
    setEksporMsg("")
    try {
      const res = await Api.eksporReport(periodeMulai, periodeSelesai)
      setEksporMsg(
        `Log ekspor dicatat: ${res.nama_file} · ${res.total_data} data.`,
      )
      setEksporStatus("done")
    } catch {
      setEksporMsg(
        `Simulasi: ${filtered.length} laporan · periode ${periodeMulai || "semua"} – ${periodeSelesai || "semua"}. Backend diperlukan untuk unduhan nyata.`,
      )
      setEksporStatus("done")
    }
  }

  return (
    <main className="internal-content">
      <div className="data-label">REPORT DINAMIS · DATA ANONIM / AGREGAT</div>
      <div className="report-filters">
        <label>
          STATUS
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>Semua</option>
            <option>Diterima</option>
            <option>Dalam Verifikasi</option>
            <option>Dalam Penanganan</option>
            <option>Menunggu Tindak Lanjut</option>
            <option>Selesai</option>
          </select>
        </label>
        <label>
          JENIS RUJUKAN
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
          >
            <option>Semua</option>
            <option>Psikolog</option>
            <option>Hukum</option>
            <option>Belum dirujuk</option>
          </select>
        </label>
        <label>
          DARI TANGGAL
          <input
            type="date"
            value={periodeMulai}
            max={periodeSelesai || undefined}
            onChange={(e) => setPeriodeMulai(e.target.value)}
          />
        </label>
        <label>
          SAMPAI TANGGAL
          <input
            type="date"
            value={periodeSelesai}
            min={periodeMulai || undefined}
            onChange={(e) => setPeriodeSelesai(e.target.value)}
          />
        </label>
        <Button
          kind="outline"
          icon="file"
          disabled={eksporStatus === "loading"}
          onClick={handleEkspor}
        >
          {eksporStatus === "loading" ? "Memproses..." : "Unduh report"}
        </Button>
      </div>
      {eksporMsg && (
        <div className={`form-alert ${eksporStatus === "error" ? "error" : "success"}`}>
          <Icon name={eksporStatus === "error" ? "help" : "check"} size={15} />
          {eksporMsg}
        </div>
      )}
      <section className="annual-sheet">
        <div className="annual-cover">
          <Brand />
          <span>REPORT PENANGANAN · CONTOH</span>
          <h1>
            Ringkasan Laporan
            <br />
            Satgas PPKS
          </h1>
          <p>
            {periodeMulai && periodeSelesai
              ? `Periode: ${periodeMulai} s/d ${periodeSelesai} · Data anonim`
              : "Filter fleksibel · Data anonim dan agregat"}
          </p>
        </div>
        <div className="annual-numbers">
          <div>
            <strong>{filtered.length}</strong>
            <span>Laporan sesuai filter</span>
          </div>
          <div>
            <strong>
              {filtered.filter((r) => r.status === "Selesai").length}
            </strong>
            <span>Laporan selesai</span>
          </div>
          <div>
            <strong>{filtered.filter((r) => r.assigned).length}</strong>
            <span>Rujukan pendampingan</span>
          </div>
        </div>
        <div className="report-breakdown">
          {(["Psikolog", "Hukum", "Belum dirujuk"] as const).map((type) => (
            <span key={type}>
              <b>
                {
                  filtered.filter((report) =>
                    type === "Belum dirujuk"
                      ? !report.assignedType
                      : report.assignedType === type,
                  ).length
                }
              </b>
              {type}
            </span>
          ))}
        </div>
        <p>Contoh report prototype, bukan dokumen resmi institusi.</p>
      </section>
    </main>
  )
}

function InternalChat({
  reports,
  initialId,
}: {
  reports: DemoReport[]
  initialId?: string
}) {
  const [selected, setSelected] = useState(initialId || reports[0]?.id || ""),
    [query, setQuery] = useState(""),
    [draft, setDraft] = useState(""),
    [messages, setMessages] = useState<Record<string, string[]>>({}),
    // Backend chat state
    [apiRuang, setApiRuang] = useState<Api.RuangChatItem[]>([]),
    [apiPesan, setApiPesan] = useState<Api.PesanItem[]>([]),
    [apiMode, setApiMode] = useState(false),
    [selectedRuangId, setSelectedRuangId] = useState<number | null>(null),
    [pesanSearch, setPesanSearch] = useState("")

  // Coba ambil ruang chat dari backend
  useEffect(() => {
    Api.getRuangChat(query || undefined)
      .then((ruang) => {
        setApiRuang(ruang)
        setApiMode(true)
        if (ruang.length > 0 && !selectedRuangId) {
          setSelectedRuangId(ruang[0].id_ruang)
        }
      })
      .catch(() => {
        setApiMode(false)
      })
  }, [query])

  // Ambil pesan saat ruang terpilih
  useEffect(() => {
    if (!apiMode || !selectedRuangId) return
    Api.getPesanRuang(selectedRuangId, pesanSearch || undefined)
      .then(setApiPesan)
      .catch(() => setApiPesan([]))
  }, [apiMode, selectedRuangId, pesanSearch])

  const kirimPesanApi = async () => {
    if (!draft.trim() || !selectedRuangId) return
    try {
      await Api.kirimPesanRuang(selectedRuangId, draft)
      setDraft("")
      // Refresh pesan
      const updated = await Api.getPesanRuang(selectedRuangId)
      setApiPesan(updated)
    } catch {
      // fallback: tampilkan lokal
      setApiPesan((prev) => [
        ...prev,
        {
          id_pesan: Date.now(),
          id_ruang: selectedRuangId,
          peran_pengirim: "admin" as const,
          nama_tampilan_pengirim: "Saya",
          isi_pesan: draft,
          is_read: 1,
          created_at: new Date().toISOString(),
        },
      ])
      setDraft("")
    }
  }

  const visibleReports = reports.filter(
    (report) =>
      report.id.toLowerCase().includes(query.toLowerCase()) ||
      report.data.type.toLowerCase().includes(query.toLowerCase()),
  )

  if (!reports.length && !apiMode)
    return (
      <main className="internal-content">
        <Empty title="Belum ada kasus" text="Tidak ada chat yang dapat diakses." />
      </main>
    )

  // ---- Mode API (backend aktif) ----
  if (apiMode && apiRuang.length > 0) {
    return (
      <main className="internal-content">
        <div className="internal-chat">
          <aside>
            <label className="chat-search">
              <Icon name="search" size={15} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari tiket atau jenis..."
              />
            </label>
            {apiRuang.map((r) => (
              <button
                className={selectedRuangId === r.id_ruang ? "active" : ""}
                onClick={() => setSelectedRuangId(r.id_ruang)}
                key={r.id_ruang}
              >
                <strong>{r.nomor_tiket}</strong>
                <span>{r.jenis_ruang.replace(/_/g, " ")}</span>
                {r.unread_count > 0 && (
                  <b className="badge">{r.unread_count}</b>
                )}
              </button>
            ))}
          </aside>
          <section>
            <header>
              <span>CHAT KASUS · LIVE</span>
              <h2>
                {apiRuang.find((r) => r.id_ruang === selectedRuangId)
                  ?.nomor_tiket ?? "—"}
              </h2>
            </header>
            <label className="chat-search" style={{ padding: "0 1rem" }}>
              <Icon name="search" size={15} />
              <input
                value={pesanSearch}
                onChange={(e) => setPesanSearch(e.target.value)}
                placeholder="Cari isi pesan..."
              />
            </label>
            <div>
              {apiPesan.map((m) => (
                <p
                  className={`message ${m.peran_pengirim !== "pelapor" ? "mine" : ""}`}
                  key={m.id_pesan}
                >
                  <small className="msg-sender">{m.nama_tampilan_pengirim}</small>
                  {m.isi_pesan}
                  <small>{new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</small>
                </p>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                kirimPesanApi()
              }}
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tulis pesan..."
              />
              <Button type="submit" kind="green">Kirim</Button>
            </form>
          </section>
        </div>
      </main>
    )
  }

  // ---- Fallback simulasi lokal ----
  return (
    <main className="internal-content">
      <div className="internal-chat">
        <aside>
          <label className="chat-search">
            <Icon name="search" size={15} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari ID atau jenis..."
            />
          </label>
          {visibleReports.map((r) => (
            <button
              className={selected === r.id ? "active" : ""}
              onClick={() => setSelected(r.id)}
              key={r.id}
            >
              <strong>{r.id}</strong>
              <span>{r.data.type}</span>
            </button>
          ))}
        </aside>
        <section>
          <header>
            <span>CHAT KASUS · SIMULASI</span>
            <h2>{selected}</h2>
          </header>
          <div>
            {(messages[selected] || []).map((m, i) => (
              <p className="message mine" key={i}>
                {m}
                <small>Terkirim (simulasi)</small>
              </p>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (draft.trim()) {
                setMessages({
                  ...messages,
                  [selected]: [...(messages[selected] || []), draft],
                })
                setDraft("")
              }
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Tulis pesan simulasi..."
            />
            <Button type="submit" kind="green">
              Kirim
            </Button>
          </form>
        </section>
      </div>
    </main>
  )
}
// Jenis sesi per bidang sesuai backend (pendampingan.jenis_sesi)
const JENIS_SESI_PSIKOLOG = [
  "Konseling Awal",
  "Konseling Lanjutan",
  "Dukungan Emosional",
  "Rencana Rasa Aman",
  "Asesmen Trauma",
]
const JENIS_SESI_HUKUM = [
  "Konsultasi Hak Korban",
  "Pendampingan Prosedur",
  "Advokasi Kebijakan Kampus",
  "Persiapan Pemeriksaan",
  "Konsultasi Hukum Lanjutan",
]

function Notes({
  reports,
  update,
  role,
}: {
  reports: DemoReport[]
  update: (id: string, c: Partial<DemoReport>, e?: string) => void
  role: Role
}) {
  const [id, setId] = useState(reports[0]?.id || ""),
    [text, setText] = useState(""),
    [saved, setSaved] = useState(false),
    [apiLoading, setApiLoading] = useState(false),
    [jenisSesiPilihan, setJenisSesiPilihan] = useState("")

  const currentReport = reports.find((report) => report.id === id)
  const companion = companions.find(
    (item) => item.id === currentReport?.assignedTo,
  )
  const noteType = role === "legal" ? "Catatan Hukum" : "Catatan Psikolog"
  const sesiOptions = role === "legal" ? JENIS_SESI_HUKUM : JENIS_SESI_PSIKOLOG
  const defaultSesi = sesiOptions[0]

  // Reset jenis sesi pilihan ketika laporan berganti
  useEffect(() => {
    setJenisSesiPilihan("")
  }, [id])

  const handleMulai = async () => {
    if (!currentReport) return
    const jenis = jenisSesiPilihan || defaultSesi
    setApiLoading(true)
    // Coba backend; jika gagal lanjut simulasi lokal
    try {
      // id_penugasan tidak tersedia di DemoReport simulasi — skip API call dalam mode simulasi
      // Jika ada id_penugasan dari backend, panggil: await Api.mulaiPendampingan(idPenugasan, jenis)
    } catch { /* fallback */ }

    update(
      currentReport.id,
      {
        supportStarted: true,
        status: "Dalam Penanganan",
        distributionStatus: "Pendampingan aktif",
      },
      `Pendampingan ${currentReport.assignedType} dimulai — Jenis sesi: ${jenis}`,
    )
    setApiLoading(false)
  }

  const handleSimpanCatatan = async () => {
    const r = reports.find((x) => x.id === id)
    if (!r || !text.trim()) return
    setApiLoading(true)

    // Coba backend
    try {
      // await Api.tambahCatatanPendampingan(idPendampingan, text, { tanggal_pendampingan: today })
    } catch { /* fallback */ }

    update(
      id,
      { notes: [...r.notes, `${noteType}: ${text}`] },
      "Catatan pendampingan ditambahkan",
    )
    setText("")
    setSaved(true)
    setApiLoading(false)
  }

  return (
    <main className="internal-content">
      <section className="internal-card notes-form">
        <div className="restricted">
          <Icon name="lock" size={16} />
          <p>
            <strong>Akses sangat terbatas.</strong> Catatan profesional hanya
            untuk pendamping.
          </p>
        </div>
        <h2>Catatan pendampingan</h2>
        {reports.length ? (
          <>
            {companion && (
              <div className="companion-summary">
                <span className="contact-avatar green">
                  {companion.name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <div>
                  <strong>{companion.name}</strong>
                  <small>
                    Pendamping {companion.service} · {companion.gender} ·{" "}
                    {companion.unit}
                  </small>
                </div>
              </div>
            )}
            {currentReport && !currentReport.supportStarted && (
              <div className="start-support">
                <div>
                  <strong>Kasus siap didampingi</strong>
                  <p>
                    Pilih jenis sesi dan mulai pendampingan{" "}
                    {currentReport.assignedType} untuk membuka pencatatan.
                  </p>
                </div>
                {/* Pilihan jenis sesi — eksplisit per bidang */}
                <label className="sesi-label">
                  JENIS SESI{" "}
                  <span className={`sesi-badge ${role === "legal" ? "gold" : "rose"}`}>
                    {role === "legal" ? "Hukum" : "Psikolog"}
                  </span>
                  <select
                    value={jenisSesiPilihan || defaultSesi}
                    onChange={(e) => setJenisSesiPilihan(e.target.value)}
                  >
                    {sesiOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <Button
                  kind="green"
                  disabled={apiLoading}
                  onClick={handleMulai}
                >
                  {apiLoading ? "Memproses..." : "Mulai pendampingan"}
                </Button>
              </div>
            )}
            {currentReport && currentReport.supportStarted && (
              <div className="sesi-active-badge">
                <Icon name="check" size={14} />
                <span>
                  Sesi aktif ·{" "}
                  <b>{jenisSesiPilihan || defaultSesi}</b>
                </span>
              </div>
            )}
            <label>
              KASUS
              <select value={id} onChange={(e) => setId(e.target.value)}>
                {reports.map((r) => (
                  <option key={r.id}>{r.id}</option>
                ))}
              </select>
            </label>
            <label>
              JENIS LAYANAN
              <input value={noteType} readOnly />
            </label>
            {/* Pilihan jenis sesi di catatan (saat sesi sudah dimulai) */}
            {currentReport?.supportStarted && (
              <label>
                JENIS SESI CATATAN{" "}
                <span className={`sesi-badge ${role === "legal" ? "gold" : "rose"}`}>
                  {role === "legal" ? "Hukum" : "Psikolog"}
                </span>
                <select
                  value={jenisSesiPilihan || defaultSesi}
                  onChange={(e) => setJenisSesiPilihan(e.target.value)}
                >
                  {sesiOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              RINGKASAN TINDAKAN
              <textarea
                rows={6}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  role === "legal"
                    ? "Contoh: Menjelaskan hak korban dan opsi prosedur hukum..."
                    : "Contoh: Melakukan asesmen awal dan penyusunan rencana rasa aman..."
                }
              />
            </label>
            {saved && (
              <div className="form-alert success">
                Catatan berhasil disimpan.
              </div>
            )}
            <Button
              kind="green"
              disabled={!text.trim() || !currentReport?.supportStarted || apiLoading}
              onClick={handleSimpanCatatan}
            >
              {apiLoading ? "Menyimpan..." : "Simpan catatan"}
            </Button>
          </>
        ) : (
          <Empty
            title="Belum ada kasus"
            text="Kasus muncul setelah Admin membuat rujukan."
          />
        )}
      </section>
    </main>
  )
}

function Footer() {
  return (
    <footer className="public-footer">
      <Brand />
      <p>Tidak ada kanal kontak ditampilkan sebelum diverifikasi resmi.</p>
      <span>Data demo fiktif dan tidak tersimpan permanen.</span>
    </footer>
  )
}

export default function Prototype() {
  const [page, setPage] = useState<PublicPage>("Beranda"),
    [wizard, setWizard] = useState(false),
    [login, setLogin] = useState(false),
    [role, setRole] = useState<Role | null>(null),
    [reports, setReports] = useState<DemoReport[]>(initialReports),
    [chat, setChat] = useState<DemoReport | null>(null)
  const nav = (p: PublicPage) => {
    setPage(p)
    setChat(null)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  if (login && !role)
    return (
      <StaffLogin
        close={() => setLogin(false)}
        enter={(r) => {
          setRole(r)
          setLogin(false)
        }}
      />
    )
  if (role)
    return (
      <InternalPortal
        role={role}
        reports={reports}
        setReports={setReports}
        logout={() => setRole(null)}
      />
    )
  return (
    <div className="public-app">
      <PublicHeader
        page={page}
        navigate={nav}
        startReport={() => setWizard(true)}
        login={() => setLogin(true)}
      />
      {chat ? (
        <PrivateChat report={chat} back={() => setChat(null)} />
      ) : (
        <>
          {page === "Beranda" && (
            <PublicHome
              start={() => setWizard(true)}
              track={() => nav("Lacak Laporan")}
              info={() => nav("Informasi & Panduan")}
            />
          )}{" "}
          {page === "Informasi & Panduan" && <Information />}{" "}
          {page === "Lacak Laporan" && (
            <Tracker reports={reports} openChat={setChat} />
          )}{" "}
          {page === "Pusat Bantuan" && <HelpCenter />}
        </>
      )}
      <Footer />
      {wizard && (
        <ReportWizard
          close={() => setWizard(false)}
          finish={(id, data, submittedAt) => {
            setReports([
              {
                id,
                data,
                submittedAt,
                status: "Diterima",
                verified: false,
                assigned: false,
                assignedType: null,
                assignedTo: null,
                distributionStatus: "Belum didistribusikan",
                statusDescription:
                  "Laporan telah diterima dan menunggu verifikasi.",
                supportStarted: false,
                history: [
                  {
                    label: "Laporan diterima",
                    at: submittedAt,
                    actor: "Sistem simulasi",
                  },
                ],
                notifications: [
                  {
                    label: `ID ${id} ke ${data.email}`,
                    state: "Email simulasi terkirim",
                  },
                ],
                notes: [],
              },
              ...reports,
            ])
            setWizard(false)
            setPage("Lacak Laporan")
          }}
        />
      )}
    </div>
  )
}
