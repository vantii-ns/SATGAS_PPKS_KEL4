import { FormEvent, useState } from "react"
import {
  Button,
  Icon,
  Information,
  ReportData,
  ReportWizard,
  SafeMap,
} from "./App"

type PublicPage = "Beranda" | "Informasi & Panduan" | "Lacak Laporan" | "Pusat Bantuan"
type Role = "admin" | "counselor"
type Status = "Diterima" | "Dalam Verifikasi" | "Dalam Penanganan" | "Menunggu Tindak Lanjut" | "Selesai"
type InternalPage = "Dashboard" | "Daftar Laporan" | "Chat" | "Statistik Kasus" | "Annual Report" | "Peta Lokasi Rawan" | "Kasus Ditugaskan" | "Pendampingan"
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
  history: ReportHistory[]
  notifications: DemoNotification[]
  notes: string[]
}

const seedData: ReportData = {
  method: "Identitas terlindungi",
  role: "Korban langsung",
  type: "Perundungan / kekerasan mental",
  date: "2026-03-14",
  time: "13:30",
  location: "Area akademik kampus",
  story:
    "Pelapor menyampaikan kejadian perundungan berulang di lingkungan kampus.",
  files: [{ name: "bukti-percakapan.png", size: "0.82 MB", type: "image/png" }],
  phone: "081234567890",
  email: "",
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
            Laporkan tanpa akun dengan identitas terlindungi atau secara anonim.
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
    [error, setError] = useState("")
  const verify = (e: FormEvent) => {
    e.preventDefault()
    const found = reports.find(
      (r) => r.id.toLowerCase() === id.trim().toLowerCase(),
    )
    if (!found) {
      setResult(null)
      setError("ID laporan tidak ditemukan.")
      return
    }
    if (found.data.phone.replace(/\D/g, "") !== phone.replace(/\D/g, "")) {
      setResult(null)
      setError("Verifikasi gagal. Nomor handphone tidak sesuai.")
      return
    }
    setError("")
    setResult(found)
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
          <div className="demo-tag">SIMULASI AKSES</div>
          <label>
            ID LAPORAN
            <input
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="PPKS-260314-DEMO"
            />
          </label>
          <label>
            NOMOR HANDPHONE
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Nomor saat melapor"
            />
          </label>
          {error && (
            <div className="form-alert error">
              <Icon name="help" size={16} />
              {error}
            </div>
          )}
          <Button type="submit" kind="green" icon="search">
            Verifikasi & lacak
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
    "Apakah anonim tetap membutuhkan nomor HP?",
    "Ya, untuk verifikasi tambahan saat melacak laporan.",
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
    [error, setError] = useState("")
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
        <div className="demo-tag">LOGIN PETUGAS · SIMULASI</div>
        <h1>Masuk ke ruang kerja</h1>
        <p>Bukan autentikasi produksi. Gunakan akun simulasi di bawah.</p>
        <label>
          USERNAME ATAU EMAIL
          <input placeholder="petugas@demo.local" />
        </label>
        <label>
          PASSWORD
          <div>
            <input type={show ? "text" : "password"} placeholder="••••••••" />
            <button type="button" onClick={() => setShow(!show)}>
              {show ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
        </label>
        {error && <div className="form-alert error">{error}</div>}
        <Button
          kind="green"
          onClick={() => setError("Gunakan salah satu akun simulasi di bawah.")}
        >
          Masuk
        </Button>
        <div className="demo-accounts">
          <span>AKUN SIMULASI</span>
          <button onClick={() => demo("admin")} disabled={!!loading}>
            <b>Admin PPKS</b>
            <small>
              {loading === "admin" ? "Memuat..." : "Masuk dashboard admin →"}
            </small>
          </button>
          <button onClick={() => demo("counselor")} disabled={!!loading}>
            <b>Konseling / Hukum</b>
            <small>
              {loading === "counselor"
                ? "Memuat..."
                : "Masuk dashboard pendamping →"}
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
  "Annual Report",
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
    [selected, setSelected] = useState<DemoReport | null>(null)
  const menu = role === "admin" ? adminMenu : counselorMenu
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
                        role === "admin"
                          ? "Admin PPKS demo"
                          : "Pendamping demo",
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
          <Icon name={role === "admin" ? "shield" : "heart"} size={17} />
          <div>
            <small>MODE SIMULASI</small>
            <strong>
              {role === "admin" ? "Admin PPKS" : "Konseling / Hukum"}
            </strong>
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
                          : p.includes("Annual")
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
              {role === "admin" ? "AREA ADMIN PPKS" : "AREA PENDAMPING"}
            </span>
            <h1>{current ? "Detail Laporan" : page}</h1>
          </div>
          <div className="internal-profile">
            <span>{role === "admin" ? "AP" : "KH"}</span>
            <div>
              <strong>
                {role === "admin" ? "Admin Demo" : "Pendamping Demo"}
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
              <ReportList reports={reports} open={setSelected} />
            )}
            {page === "Kasus Ditugaskan" && (
              <ReportList
                reports={reports.filter((r) => r.assigned)}
                open={setSelected}
                assigned
              />
            )}
            {page === "Statistik Kasus" && <Stats reports={reports} />}
            {page === "Annual Report" && <Annual reports={reports} />}
            {page === "Peta Lokasi Rawan" && (
              <div className="embedded-map">
                <div className="data-label">
                  ILUSTRASI / DATA CONTOH · TANPA TITIK PRESISI
                </div>
                <SafeMap />
              </div>
            )}
            {page === "Chat" && (
              <InternalChat
                reports={
                  role === "admin" ? reports : reports.filter((r) => r.assigned)
                }
              />
            )}
            {page === "Pendampingan" && (
              <Notes
                reports={reports.filter((r) => r.assigned)}
                update={update}
              />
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
  const list = role === "admin" ? reports : reports.filter((r) => r.assigned)
  const stats =
    role === "admin"
      ? [
          ["Total laporan", reports.length],
          ["Menunggu verifikasi", reports.filter((r) => !r.verified).length],
          [
            "Dalam penanganan",
            reports.filter((r) => r.status === "Dalam Penanganan").length,
          ],
          ["Selesai", reports.filter((r) => r.status === "Selesai").length],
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
      <div className="data-label">DATA CONTOH · TERSIMPAN SELAMA SESI</div>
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
  assigned = false,
}: {
  reports: DemoReport[]
  open: (r: DemoReport) => void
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
                <b className="status">{r.status}</b>
                <button onClick={() => open(r)}>Buka detail →</button>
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
    [notice, setNotice] = useState("")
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
                  disabled={!report.verified || report.assigned}
                  onClick={() =>
                    act(
                      "Kasus dirujuk.",
                      { assigned: true, status: "Dalam Penanganan" },
                      "Dirujuk ke Konseling / Hukum",
                    )
                  }
                >
                  {report.assigned
                    ? "Sudah dirujuk"
                    : "Rujuk ke Konseling / Hukum"}
                </Button>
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
                <Button
                  onClick={() =>
                    act(
                      "Status diperbarui.",
                      {
                        status,
                        notifications: [
                          ...report.notifications,
                          {
                            label: `Status: ${status}`,
                            state: "Simulasi terkirim",
                          },
                        ],
                      },
                      `Status diubah menjadi ${status}`,
                    )
                  }
                >
                  Simpan status
                </Button>
              </>
            ) : (
              <Button
                kind="green"
                onClick={() =>
                  act(
                    "Pendampingan dimulai.",
                    { status: "Dalam Penanganan" },
                    "Pendampingan dimulai",
                  )
                }
              >
                Mulai pendampingan
              </Button>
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
function Annual({ reports }: { reports: DemoReport[] }) {
  return (
    <main className="internal-content">
      <div className="data-label">
        LAYOUT CONTOH · FORMAT INSTITUSI BELUM DIKONFIRMASI
      </div>
      <section className="annual-sheet">
        <div className="annual-cover">
          <Brand />
          <span>ANNUAL REPORT · CONTOH</span>
          <h1>
            Ringkasan Penanganan
            <br />
            Satgas PPKS
          </h1>
          <p>Tahun 2026 · Data anonim dan agregat</p>
        </div>
        <div className="annual-numbers">
          <div>
            <strong>{reports.length}</strong>
            <span>Total laporan simulasi</span>
          </div>
          <div>
            <strong>
              {reports.filter((r) => r.status === "Selesai").length}
            </strong>
            <span>Laporan selesai</span>
          </div>
          <div>
            <strong>{reports.filter((r) => r.assigned).length}</strong>
            <span>Rujukan pendampingan</span>
          </div>
        </div>
        <p>Contoh tampilan prototype, bukan laporan resmi institusi.</p>
      </section>
    </main>
  )
}

function InternalChat({ reports }: { reports: DemoReport[] }) {
  const [selected, setSelected] = useState(reports[0]?.id || ""),
    [draft, setDraft] = useState(""),
    [messages, setMessages] = useState<string[]>([])
  if (!reports.length)
    return (
      <main className="internal-content">
        <Empty
          title="Belum ada kasus"
          text="Tidak ada chat yang dapat diakses."
        />
      </main>
    )
  return (
    <main className="internal-content">
      <div className="internal-chat">
        <aside>
          {reports.map((r) => (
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
            {messages.map((m, i) => (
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
                setMessages([...messages, draft])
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
function Notes({
  reports,
  update,
}: {
  reports: DemoReport[]
  update: (id: string, c: Partial<DemoReport>, e?: string) => void
}) {
  const [id, setId] = useState(reports[0]?.id || ""),
    [type, setType] = useState("Catatan Psikolog"),
    [text, setText] = useState(""),
    [saved, setSaved] = useState(false)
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
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option>Catatan Psikolog</option>
                <option>Catatan Hukum</option>
                <option>Dampingan Tambahan</option>
              </select>
            </label>
            <label>
              RINGKASAN TINDAKAN
              <textarea
                rows={6}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
            {saved && (
              <div className="form-alert success">
                Catatan simulasi berhasil disimpan.
              </div>
            )}
            <Button
              kind="green"
              disabled={!text.trim()}
              onClick={() => {
                const r = reports.find((x) => x.id === id)
                if (r) {
                  update(
                    id,
                    { notes: [...r.notes, `${type}: ${text}`] },
                    "Catatan pendampingan ditambahkan",
                  )
                  setText("")
                  setSaved(true)
                }
              }}
            >
              Simpan catatan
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
                history: [
                  {
                    label: "Laporan diterima",
                    at: submittedAt,
                    actor: "Sistem simulasi",
                  },
                ],
                notifications: [
                  {
                    label: "Konfirmasi penerimaan",
                    state: "Menunggu simulasi",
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
