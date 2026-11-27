import { FormEvent, ReactNode, useEffect, useState } from "react"
import {
  ApiError,
  FormOptionsData,
  getFormOptions,
  kirimLaporan as kirimLaporanApi,
} from "./services/api"
import type { LaporanPayload } from "./services/api"

type Page = "Beranda" | "Laporan Saya" | "Pesan & Konseling" | "Pusat Informasi" | "Peta Area Aman"
type IconName = "home" | "file" | "message" | "book" | "map" | "shield" | "plus" | "arrow" | "clock" | "check" | "lock" | "heart" | "scale" | "bot" | "bell" | "help" | "chevron" | "search" | "send" | "upload" | "user" | "calendar" | "close"
type IconProps = {
  name: IconName
  size?: number
}
type NavItem = {
  label: Page
  icon: IconName
}
type AvatarProps = {
  initials: string
  tone: string
}
type ReportFile = {
  name: string
  size: string
  type: string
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

const nav: NavItem[] = [
  { label: "Beranda", icon: "home" },
  { label: "Laporan Saya", icon: "file" },
  { label: "Pesan & Konseling", icon: "message" },
  { label: "Pusat Informasi", icon: "book" },
  { label: "Peta Area Aman", icon: "map" },
]

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand-light" : ""}`}>
      <div className="brand-mark">
        <Icon name="shield" size={23} />
      </div>
      <div>
        <strong>Sahabat Kampus</strong>
        <span>Satgas PPKS UINSA</span>
      </div>
    </div>
  )
}

function Sidebar({
  active,
  setActive,
}: {
  active: Page
  setActive: (p: Page) => void
}) {
  return (
    <aside className="sidebar">
      <Brand />
      <div className="side-divider" />
      <div className="nav-label">MENU UTAMA</div>
      <nav>
        {nav.map((item) => (
          <button
            key={item.label}
            className={`nav-item ${active === item.label ? "active" : ""}`}
            onClick={() => setActive(item.label)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            {item.label === "Pesan & Konseling" && <b className="badge">2</b>}
          </button>
        ))}
      </nav>
      <div className="side-spacer" />
      <div className="privacy-card">
        <span>
          <Icon name="lock" size={16} />
        </span>
        <div>
          <strong>Privasi Anda terjaga</strong>
          <p>Hanya Anda dan petugas berwenang yang dapat mengakses laporan.</p>
        </div>
      </div>
      <button
        className="help-link"
        onClick={() => setActive("Pusat Informasi")}
      >
        <Icon name="help" />
        <span>Pusat Bantuan</span>
        <Icon name="arrow" size={15} />
      </button>
    </aside>
  )
}

function Header({ active }: { active: Page }) {
  return (
    <header className="topbar">
      <div>
        <span>RUANG AMAN KAMPUS</span>
        <h1>{active}</h1>
      </div>
      <div className="header-actions">
        <button className="bell" aria-label="Notifikasi">
          <Icon name="bell" />
          <i />
        </button>
        <div className="profile">
          <div className="avatar">NA</div>
          <div>
            <strong>Najla Amira</strong>
            <span>Mahasiswa</span>
          </div>
          <Icon name="chevron" size={16} />
        </div>
      </div>
    </header>
  )
}

function Home({
  startReport,
  goReports,
}: {
  startReport: () => void
  goReports: () => void
}) {
  const services = [
    [
      "heart",
      "rose",
      "Pendampingan Psikologis",
      "Ruang aman untuk bercerita bersama konselor profesional.",
    ],
    [
      "scale",
      "gold",
      "Bantuan & Pendampingan Hukum",
      "Pahami hak dan pilihan hukum Anda bersama pendamping.",
    ],
    [
      "bot",
      "blue",
      "Sahabat AI 24 Jam",
      "Dapatkan panduan awal kapan pun Anda membutuhkannya.",
    ],
  ] as const
  return (
    <main className="content">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow light">
            <Icon name="shield" size={13} /> RUANG AMAN UNTUK ANDA
          </div>
          <h2>
            Anda tidak harus
            <br />
            menghadapinya sendiri.
          </h2>
          <p>
            Kami hadir untuk mendengar, melindungi, dan mendampingi Anda—tanpa
            menghakimi. Setiap langkah sepenuhnya dalam kendali Anda.
          </p>
          <div className="hero-actions">
            <Button onClick={startReport} icon="arrow">
              Buat laporan aman
            </Button>
            <Button kind="ghost">
              <Icon name="message" size={16} /> Bicara dengan Sahabat AI
            </Button>
          </div>
          <div className="anon-note">
            <Icon name="lock" size={14} /> Anda dapat melapor secara anonim.
            Identitas Anda selalu dilindungi.
          </div>
        </div>
        <div className="hero-art">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="hero-shield">
            <Icon name="shield" size={92} />
            <div className="heart-dot">
              <Icon name="heart" size={25} />
            </div>
          </div>
          <div className="safe-float">
            <span>
              <Icon name="lock" size={14} />
            </span>
            <div>
              <strong>Data terlindungi</strong>
              <small>Terenkripsi & rahasia</small>
            </div>
          </div>
        </div>
      </section>
      <div className="section-head">
        <div>
          <span>LAYANAN UNTUK ANDA</span>
          <h3>Apa yang Anda butuhkan hari ini?</h3>
        </div>
      </div>
      <section className="service-grid">
        {services.map(([icon, tone, title, text]) => (
          <button className="service-card" key={title}>
            <span className={`service-icon ${tone}`}>
              <Icon name={icon} />
            </span>
            <div>
              <h4>{title}</h4>
              <p>{text}</p>
              <b>
                Pelajari layanan <Icon name="arrow" size={13} />
              </b>
            </div>
          </button>
        ))}
      </section>
      <div className="section-head report-heading">
        <div>
          <span>PERKEMBANGAN TERBARU</span>
          <h3>Laporan Anda</h3>
        </div>
        <button onClick={goReports}>
          Lihat semua <Icon name="arrow" size={14} />
        </button>
      </div>
      <section className="updates">
        <Update
          icon="file"
          title="Laporan perundungan"
          id="PPKS-260314"
          text="Tim PPKS sedang meninjau laporan Anda"
          status="Dalam peninjauan"
          progress={2}
        />
        <Update
          icon="message"
          title="Pesan dari pendamping"
          id="Hari ini, 09.42"
          text="Ayu Rahma mengirim pesan baru untuk Anda"
          status="Pesan baru"
          progress={3}
        />
      </section>
    </main>
  )
}

function Update({
  icon,
  title,
  id,
  text,
  status,
  progress,
}: {
  icon: IconName
  title: string
  id: string
  text: string
  status: string
  progress: number
}) {
  return (
    <div className="update-row">
      <div className="update-icon">
        <Icon name={icon} />
      </div>
      <div className="update-copy">
        <div>
          <h4>{title}</h4>
          <span>{id}</span>
        </div>
        <p>{text}</p>
      </div>
      <div className="mini-progress">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= progress ? "on" : ""} />
        ))}
      </div>
      <span className="status">{status}</span>
      <button aria-label="Detail">
        <Icon name="chevron" size={17} />
      </button>
    </div>
  )
}

const reports = [
  {
    id: "PPKS-260314",
    title: "Laporan perundungan",
    date: "14 Maret 2026",
    status: "Dalam peninjauan",
    progress: 55,
    team: "PPKS Fakultas",
    update: "Diperbarui 2 hari lalu",
  },
  {
    id: "PPKS-260208",
    title: "Konsultasi keamanan",
    date: "8 Februari 2026",
    status: "Selesai",
    progress: 100,
    team: "PPKS Universitas",
    update: "Selesai 24 Februari 2026",
  },
  {
    id: "PPKS-251122",
    title: "Laporan area rawan",
    date: "22 November 2025",
    status: "Ditindaklanjuti",
    progress: 78,
    team: "PPKS Fakultas",
    update: "Diperbarui 5 hari lalu",
  },
]

function Reports({ startReport }: { startReport: () => void }) {
  const [filter, setFilter] = useState("Semua")
  const visible = reports.filter((r) =>
    filter === "Semua" || filter === "Selesai"
      ? filter === "Semua" || r.status === "Selesai"
      : r.status !== "Selesai",
  )
  return (
    <main className="content page-stack">
      <section className="private-banner">
        <div>
          <span>RUANG PRIVAT ANDA</span>
          <h2>Semua laporan, dalam kendali Anda.</h2>
          <p>Pantau progres dan terhubung dengan tim pendamping secara aman.</p>
        </div>
        <Button onClick={startReport} icon="plus">
          Buat laporan baru
        </Button>
      </section>
      <section className="stats">
        {[
          ["03", "Total laporan", "file"],
          ["02", "Dalam proses", "clock"],
          ["01", "Telah selesai", "check"],
          ["01", "Pesan baru", "message"],
        ].map(([num, label, icon]) => (
          <div className="stat" key={label}>
            <span className="stat-icon">
              <Icon name={icon as IconName} />
            </span>
            <div>
              <strong>{num}</strong>
              <p>{label}</p>
            </div>
          </div>
        ))}
      </section>
      <section className="report-panel">
        <div className="panel-top">
          <div>
            <span className="mini-label">RIWAYAT LAPORAN</span>
            <h3>Laporan Anda</h3>
          </div>
          <div className="filters">
            {["Semua", "Diproses", "Selesai"].map((f) => (
              <button
                className={f === filter ? "active" : ""}
                onClick={() => setFilter(f)}
                key={f}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="report-list">
          {visible.map((r) => (
            <article className="report-card" key={r.id}>
              <div className="report-main">
                <div className="report-mark">LP</div>
                <div>
                  <span>{r.id}</span>
                  <h4>{r.title}</h4>
                  <p>
                    <Icon name="calendar" size={13} />
                    {r.date}
                    <i />
                    Ditangani {r.team}
                  </p>
                </div>
              </div>
              <div className="report-side">
                <div>
                  <span
                    className={`status ${r.status === "Selesai" ? "done" : ""}`}
                  >
                    {r.status}
                  </span>
                  <b>{r.progress}%</b>
                </div>
                <div className="progress">
                  <i style={{ width: `${r.progress}%` }} />
                </div>
                <div className="report-bottom">
                  <small>{r.update}</small>
                  <button>
                    Lihat detail <Icon name="arrow" size={13} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

const contacts = [
  {
    name: "Ayu Rahma, M.Psi.",
    role: "Konselor Psikologis",
    initials: "AR",
    color: "rose",
    preview: "Terima kasih sudah mau bercerita...",
    time: "09.42",
    unread: 2,
  },
  {
    name: "Tim PPKS Fakultas",
    role: "Petugas Penanganan",
    initials: "TP",
    color: "green",
    preview: "Laporan Anda sedang kami tinjau.",
    time: "Kemarin",
  },
  {
    name: "Dimas H., S.H.",
    role: "Pendamping Hukum",
    initials: "DH",
    color: "gold",
    preview: "Saya siap membantu menjelaskan...",
    time: "Senin",
  },
]

function Messages() {
  const [selected, setSelected] = useState(0)
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState([
    {
      mine: false,
      text: "Halo Najla, saya Ayu. Saya akan mendampingi Anda di ruang ini. Semua yang Anda sampaikan bersifat rahasia.",
      time: "09.30",
    },
    {
      mine: true,
      text: "Terima kasih, Kak. Saya masih sedikit bingung harus mulai bercerita dari mana.",
      time: "09.36",
    },
    {
      mine: false,
      text: "Tidak apa-apa. Kita bisa mulai perlahan, dari bagian yang paling nyaman untuk Anda ceritakan.",
      time: "09.42",
    },
  ])
  const send = (e?: FormEvent) => {
    e?.preventDefault()
    if (!draft.trim()) return
    setMessages([
      ...messages,
      { mine: true, text: draft.trim(), time: "Sekarang" },
    ])
    setDraft("")
  }
  const person = contacts[selected]
  return (
    <main className="wide-content messages-layout">
      <aside className="conversation-panel">
        <div className="conversation-title">
          <div>
            <span className="mini-label">RUANG PRIVAT</span>
            <h2>Pesan & Konseling</h2>
          </div>
          <button>
            <Icon name="plus" />
          </button>
        </div>
        <div className="encrypted">
          <Icon name="lock" size={12} /> TERENKRIPSI
        </div>
        <label className="search">
          <Icon name="search" size={17} />
          <input placeholder="Cari percakapan..." />
        </label>
        <div className="conversation-list">
          {contacts.map((c, i) => (
            <button
              className={`conversation ${selected === i ? "active" : ""}`}
              key={c.name}
              onClick={() => setSelected(i)}
            >
              <Avatar initials={c.initials} tone={c.color} />
              <div>
                <div>
                  <strong>{c.name}</strong>
                  <time>{c.time}</time>
                </div>
                <span>{c.role}</span>
                <p>{c.preview}</p>
              </div>
              {c.unread && <b>{c.unread}</b>}
            </button>
          ))}
        </div>
        <div className="confidential">
          <Icon name="shield" size={18} />
          <p>
            Percakapan ini bersifat rahasia dan hanya dapat diakses oleh Anda
            dan pendamping.
          </p>
        </div>
      </aside>
      <section className="chat">
        <header className="chat-header">
          <Avatar initials={person.initials} tone={person.color} />
          <div>
            <h3>{person.name}</h3>
            <span>
              {person.role} <i /> Aktif
            </span>
          </div>
          <button>
            <Icon name="help" />
          </button>
        </header>
        <div className="chat-body">
          <div className="chat-date">HARI INI</div>
          {messages.map((m, i) => (
            <div className={`message ${m.mine ? "mine" : ""}`} key={i}>
              <p>{m.text}</p>
              <span>
                {m.time}
                {m.mine && "  ✓✓"}
              </span>
            </div>
          ))}
        </div>
        <form className="composer" onSubmit={send}>
          <div className="composer-input">
            <Icon name="lock" size={14} />
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Tulis pesan dengan aman..."
            />
          </div>
          <Button type="submit" kind="green" icon="send">
            Kirim
          </Button>
        </form>
      </section>
    </main>
  )
}

function Avatar({ initials, tone }: AvatarProps) {
  return <div className={`contact-avatar ${tone}`}>{initials}</div>
}

const articles = [
  [
    "Kenali Kekerasan",
    "Mengenali bentuk kekerasan seksual dan perundungan",
    "Pahami bentuk-bentuk perilaku yang termasuk kekerasan dan cara mengenalinya.",
    "5 menit",
    "rose",
  ],
  [
    "Panduan Pelaporan",
    "Apa yang terjadi setelah Anda membuat laporan?",
    "Kenali setiap tahap penanganan agar Anda merasa lebih siap dan tenang.",
    "7 menit",
    "gold",
  ],
  [
    "Hak Korban",
    "Hak atas perlindungan dan pemulihan",
    "Setiap korban berhak atas rasa aman, pendampingan, dan pemulihan.",
    "6 menit",
    "green",
  ],
  [
    "Pencegahan",
    "Membangun ruang kampus yang aman",
    "Langkah sederhana yang dapat kita lakukan bersama untuk menjaga lingkungan kampus.",
    "4 menit",
    "blue",
  ],
]
export function Information() {
  const [topic, setTopic] = useState("Semua")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<typeof articles[number] | null>(null)
  const visible = articles.filter(
    (a) =>
      (topic === "Semua" || a[0] === topic) &&
      `${a[0]} ${a[1]} ${a[2]}`.toLowerCase().includes(query.toLowerCase()),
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
      <section className="article-grid">
        {visible.map((a, i) => (
          <article className="article-card" key={a[1]}>
            <div className={`article-visual ${a[4]}`}>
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
              <span className="mini-label">{a[0]}</span>
              <h3>{a[1]}</h3>
              <p>{a[2]}</p>
              <footer>
                <span>
                  <Icon name="clock" size={13} />
                  {a[3]} baca
                </span>
                <button onClick={() => setSelected(a)}>
                  Baca selengkapnya <Icon name="arrow" size={13} />
                </button>
              </footer>
            </div>
          </article>
        ))}
      </section>
      {!visible.length && (
        <div className="info-empty">
          <Icon name="search" size={25} />
          <strong>Artikel tidak ditemukan</strong>
          <p>Coba kata kunci atau kategori lain.</p>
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
            <span className="mini-label">{selected[0]}</span>
            <h2>{selected[1]}</h2>
            <p>{selected[2]}</p>
            <div className="article-copy">
              <p>
                Materi ringkas ini merupakan konten edukasi prototype. Informasi
                kebijakan dan prosedur resmi perlu dicocokkan kembali dengan
                pedoman Satgas PPKS UINSA yang berlaku.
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

const pins = [
  {
    name: "Gerbang Utama",
    status: "Aman",
    tone: "safe",
    top: "69%",
    left: "18%",
  },
  {
    name: "Area Parkir Timur",
    status: "Perlu diwaspadai",
    tone: "risk",
    top: "64%",
    left: "77%",
  },
  {
    name: "Koridor Gedung C",
    status: "Perlu perhatian",
    tone: "attention",
    top: "30%",
    left: "58%",
  },
  {
    name: "Halte Kampus",
    status: "Aman",
    tone: "safe",
    top: "20%",
    left: "23%",
  },
]
export function SafeMap() {
  const [zone, setZone] = useState<typeof pins[number] | null>(null)
  return (
    <main className="wide-content map-layout">
      <aside className="map-info">
        <span className="eyebrow">
          <Icon name="lock" size={12} /> DATA ANONIM
        </span>
        <h2>Peta Area Aman</h2>
        <p>
          Lihat gambaran tingkat keamanan area kampus berdasarkan laporan yang
          telah dianonimkan.
        </p>
        <div className="legend">
          <strong>TINGKAT KEAMANAN</strong>
          <p>
            <i className="safe" /> Relatif aman
          </p>
          <p>
            <i className="attention" /> Perlu perhatian
          </p>
          <p>
            <i className="risk" /> Perlu diwaspadai
          </p>
        </div>
        <div className="map-stats">
          <div>
            <strong>12</strong>
            <span>
              Area telah
              <br />
              dipetakan
            </span>
          </div>
          <div>
            <Icon name="calendar" size={18} />
            <span>
              Diperbarui
              <br />
              <b>18 Maret 2026</b>
            </span>
          </div>
        </div>
        <div className="anon-box">
          <Icon name="shield" size={18} />
          <p>
            Lokasi ditampilkan secara umum tanpa identitas atau detail pelapor.
          </p>
        </div>
      </aside>
      <section className="campus-map">
        <div className="road road-a" />
        <div className="road road-b" />
        <div className="building b1">Fakultas Sains</div>
        <div className="building b2">Gedung Rektorat</div>
        <div className="building b3">Perpustakaan</div>
        <div className="building b4">Sport Center</div>
        <div className="building b5">Asrama Mahasiswa</div>
        {pins.map((p) => (
          <button
            key={p.name}
            className={`map-pin ${p.tone}`}
            style={{ top: p.top, left: p.left }}
            onClick={() => setZone(p)}
          >
            <i />
            <span>{p.name}</span>
          </button>
        ))}
        <div className="zoom">
          <button>＋</button>
          <button>−</button>
        </div>
        <div className="map-key">
          <Icon name="map" size={14} /> KAMPUS UINSA
        </div>
        {zone && (
          <div className="zone-card">
            <button onClick={() => setZone(null)}>
              <Icon name="close" size={16} />
            </button>
            <span className={`zone-dot ${zone.tone}`} />
            <div>
              <small>INFORMASI AREA</small>
              <h3>{zone.name}</h3>
              <p>
                <i className={zone.tone} />
                {zone.status}
              </p>
              <span>Data berdasarkan laporan anonim dan pemantauan area.</span>
            </div>
          </div>
        )}
      </section>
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
  files: ReportFile[]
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
  allowOfflineDemo = false,
}: {
  close: () => void
  finish: (id: string, data: ReportData, submittedAt: string) => void
  allowOfflineDemo?: boolean
}) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState(initialData)
  const [success, setSuccess] = useState(false)
  const [savedToDb, setSavedToDb] = useState(false)   // true = tersimpan ke DB nyata
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState("")   // error dari server
  const [submitting, setSubmitting] = useState(false)
  const [offlineDemoAvailable, setOfflineDemoAvailable] = useState(false)
  const [ticket, setTicket] = useState(
    () =>
      `PPKS-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
  )
  const [submittedAt, setSubmittedAt] = useState("")

  // --- Data master dari backend ---
  const [formOptions, setFormOptions] = useState<FormOptionsData | null>(null)
  useEffect(() => {
    getFormOptions()
      .then(setFormOptions)
      .catch(() => setFormOptions(null))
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
      if (!data.type) next.type = "Pilih jenis kejadian untuk melanjutkan."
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
    if (step === 3 && !data.story.trim())
      next.story = "Kronologi wajib diisi agar laporan dapat ditinjau."
    if (step === 4) {
      if (!/^[0-9+][0-9\s-]{8,14}$/.test(data.phone.trim()))
        next.phone = "Masukkan nomor handphone yang valid (9–15 digit)."
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
        next.email = "Masukkan alamat email yang valid."
      if (!data.agree) next.agree = "Persetujuan diperlukan untuk melanjutkan."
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

    // Cari id_jenis_kejadian dari master data (fallback ke 1 jika backend belum dimuat)
    const idJenis = formOptions?.jenis_kejadian.find(
      (j) => j.nama_jenis === data.type,
    )?.id_jenis_kejadian ?? 1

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
      no_hp_pelapor: data.phone,
      id_jenis_kejadian: idJenis,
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
      const res = await kirimLaporanApi(payload)
      setTicket(res.nomor_tiket)
      setSavedToDb(true)
      setSuccess(true)
      setSubmitting(false)
    } catch (err) {
      // Tampilkan pesan error spesifik dari server — tidak ada fallback diam
      const msg =
        err instanceof ApiError
          ? err.message
          : "Terjadi kesalahan saat mengirim laporan. Periksa koneksi dan coba lagi."
      setSubmitError(msg)
      setOfflineDemoAvailable(allowOfflineDemo && err instanceof ApiError && err.status === 0)
      setSubmitting(false)
    }
  }
  const continueOfflineDemo = () => {
    setSubmittedAt(new Date().toLocaleString("id-ID"))
    setSavedToDb(false)
    setSuccess(true)
    setSubmitError("")
    setOfflineDemoAvailable(false)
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
          <span className="mini-label">
            {savedToDb
              ? "LAPORAN BERHASIL DIKIRIM & TERSIMPAN"
              : "LAPORAN DICATAT SECARA LOKAL (SIMULASI)"}
          </span>
          <h2>Terima kasih sudah mempercayai kami.</h2>
          <p>
            {savedToDb ? (
              <>
                ID laporan telah dikirim ke email <strong>{data.email}</strong>.
                Simpan kode ini untuk melacak perkembangan laporan Anda.
              </>
            ) : (
              <>
                ID laporan dicatat sebagai notifikasi lokal ke{" "}
                <strong>{data.email}</strong>. Data hanya tersimpan selama sesi ini.
              </>
            )}
          </p>
          <div className="ticket">
            <span>ID LAPORAN ANDA</span>
            <strong>{ticket}</strong>
            <button onClick={copyTicket}>
              {copied ? "Tersalin ✓" : "Salin ID"}
            </button>
          </div>
          <p className="submitted-time">
            {savedToDb ? "Tersimpan di database pada" : "Dibuat pada"} {submittedAt} waktu lokal
          </p>
          <div className="next-steps">
            <strong>CARA MELANJUTKAN</strong>
            {[
              savedToDb
                ? "ID laporan dikirim ke email Anda secara otomatis"
                : "ID laporan dicatat lokal (backend diperlukan untuk email nyata)",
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
    "Bukti & kontak",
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
            <Icon name="help" size={15} /> Prototype frontend: perlindungan
            akses produksi membutuhkan backend dan autentikasi.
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
                      ? "Lampirkan bukti jika tersedia dan tentukan cara kami menghubungi Anda."
                      : "Pastikan informasi berikut sesuai dengan yang ingin Anda sampaikan."}
            </p>
            {step === 1 && <StepOne data={data} set={set} errors={errors} />}{" "}
            {step === 2 && <StepTwo data={data} set={set} errors={errors} formOptions={formOptions} />}{" "}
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
              {offlineDemoAvailable && (
                <Button kind="outline" onClick={continueOfflineDemo}>
                  Simpan sebagai simulasi sesi ini
                </Button>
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
}: {
  data: ReportData
  set: (k: keyof ReportData, v: string) => void
  errors?: Record<string, string>
  formOptions?: FormOptionsData | null
}) {
  // Gunakan daftar jenis kejadian dari backend; fallback ke daftar statis
  const jenisOptions: string[] = formOptions?.jenis_kejadian.map((j) => j.nama_jenis) ?? [
    "Kekerasan seksual",
    "Perundungan / kekerasan mental",
    "Intimidasi atau ancaman",
    "Lainnya",
  ]
  // Lokasi dari backend; fallback kosong (optional field)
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
            : "Daftar 16 jenis kejadian menunggu verifikasi naskah resmi PMA No. 73 Tahun 2022."}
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
  const addFiles = (list: FileList | null) => {
    if (!list) return
    const next = [
      ...data.files,
      ...Array.from(list).map((file) => ({
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        type: file.type || "Berkas",
      })),
    ]
    set("files", next)
  }
  return (
    <div className="evidence">
      <label>
        BUKTI PENDUKUNG <span>OPSIONAL · KONFIGURASI DEMO</span>
      </label>
      <label className="upload">
        <input
          type="file"
          multiple
          onChange={(e) => addFiles(e.target.files)}
        />
        <span>
          <Icon name="upload" />
        </span>
        <strong>Klik untuk memilih satu atau beberapa berkas</strong>
        <p>Jenis dan batas ukuran final menunggu kebijakan backend.</p>
      </label>
      {data.files.length > 0 && (
        <div className="upload-list">
          {data.files.map((file, i) => (
            <div key={`${file.name}-${i}`}>
              <Icon name="file" size={16} />
              <span>
                <strong>{file.name}</strong>
                <small>
                  {file.type} · {file.size} · Siap (simulasi)
                </small>
              </span>
              <button
                onClick={() =>
                  set(
                    "files",
                    data.files.filter((_, n) => n !== i),
                  )
                }
                aria-label={`Hapus ${file.name}`}
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      <label className="contact">
        NOMOR HANDPHONE <b>WAJIB</b>
        <input
          value={data.phone}
          onChange={(e) => set("phone", e.target.value)}
          placeholder="Contoh: 081234567890"
        />
        {errors?.phone && <small className="field-error">{errors.phone}</small>}
      </label>
      <label className="contact">
        EMAIL <b>WAJIB · ID LAPORAN DIKIRIM KE EMAIL</b>
        <input
          type="email"
          value={data.email}
          onChange={(e) => set("email", e.target.value)}
          placeholder="nama@email.com"
        />
        {errors?.email && <small className="field-error">{errors.email}</small>}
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
          komunikasi simulasi terkait laporan.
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
      "Bukti pendukung",
      data.files.length
        ? data.files.map((f) => f.name).join(", ")
        : "Belum dilampirkan",
    ],
    [
      "Kontak verifikasi",
      `${data.phone}${data.email ? ` · ${data.email}` : ""}`,
    ],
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
      <div className="assurance">
        <Icon name="shield" size={20} />
        <p>
          <strong>Pengiriman ini masih berupa simulasi frontend.</strong>{" "}
          Pembatasan akses produksi membutuhkan autentikasi, backend, dan
          kebijakan institusi.
        </p>
      </div>
    </>
  )
}

export function LegacyApp() {
  const [active, setActive] = useState<Page>("Beranda")
  const [showReport, setShowReport] = useState(false)
  const go = (p: Page) => setActive(p)
  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={go} />
      <div className="workspace">
        <Header active={active} />
        {active === "Beranda" && (
          <Home
            startReport={() => setShowReport(true)}
            goReports={() => go("Laporan Saya")}
          />
        )}{" "}
        {active === "Laporan Saya" && (
          <Reports startReport={() => setShowReport(true)} />
        )}{" "}
        {active === "Pesan & Konseling" && <Messages />}{" "}
        {active === "Pusat Informasi" && <Information />}{" "}
        {active === "Peta Area Aman" && <SafeMap />}
      </div>
      {showReport && (
        <ReportWizard
          close={() => setShowReport(false)}
          finish={() => {
            setShowReport(false)
            go("Laporan Saya")
          }}
        />
      )}
    </div>
  )
}
