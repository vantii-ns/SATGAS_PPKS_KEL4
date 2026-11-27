/**
 * api.ts — Jembatan frontend → backend CodeIgniter 4
 *
 * Base URL : http://localhost:8080/api/v1
 * Auth     : Bearer token (dari AuthController::login) + cookie session
 * Fallback : jika request gagal / backend offline, semua fungsi melempar
 *            error dan pemanggil jatuh ke state simulasi lokal.
 */

const BASE_URL = "http://localhost:8080/api/v1"

// --------------------------------------------------------------------
// Token store (localStorage) + helper request
// --------------------------------------------------------------------

export function getToken(): string | null {
  return localStorage.getItem("ppks_token")
}
export function setToken(t: string) {
  localStorage.setItem("ppks_token", t)
}
export function clearToken() {
  localStorage.removeItem("ppks_token")
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status = 0) {
    super(message)
    this.status = status
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) headers["Authorization"] = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
    })
  } catch {
    throw new ApiError("Backend tidak terjangkau (offline).", 0)
  }

  const body = (await res.json().catch(() => null)) as
    | (T & { status?: string; message?: string })
    | null

  if (!res.ok) {
    throw new ApiError(
      body?.message || `Request gagal (${res.status}).`,
      res.status,
    )
  }
  return body as T
}

// --------------------------------------------------------------------
// 1. Publik / Pelapor
// --------------------------------------------------------------------

export interface FormOptionsData {
  jenis_kejadian: {
    id_jenis_kejadian: number
    kode_jenis: string
    nama_jenis: string
    deskripsi_singkat: string
  }[]
  lokasi_kampus: {
    id_lokasi: number
    kampus: string
    nama_area: string
    kategori_zona: string
  }[]
  artikel_panduan: unknown[]
  faq_bantuan: { id_faq: number; pertanyaan: string; jawaban: string }[]
}

export async function getFormOptions(): Promise<FormOptionsData> {
  const res = await request<{ data: FormOptionsData }>("/master/form-options")
  return res.data
}

/** Payload laporan baru sesuai LaporanController::kirim */
export interface LaporanPayload {
  metode_pelaporan: "anonim_terlindungi"
  peran_pelapor: "korban" | "saksi"
  jenis_kelamin: "perempuan" | "laki_laki" | "tidak_menyebutkan"
  nama_pelapor?: string
  email_pelapor: string
  no_hp_pelapor: string
  id_jenis_kejadian: number
  tanggal_kejadian: string
  perkiraan_waktu?: string
  id_lokasi?: number
  detail_lokasi_terbatas?: string
  kronologi: string
  kebutuhan_pelapor?: string
  persetujuan_privasi: boolean
  terlapor: {
    kategori_terlapor: "mahasiswa" | "dosen" | "tendik" | "lainnya" | "tidak_diketahui"
    jenis_kelamin_terlapor: "perempuan" | "laki_laki" | "tidak_diketahui"
    identitas_diketahui: string
    deskripsi_tambahan?: string
  }[]
}

export interface KirimLaporanResult {
  nomor_tiket: string
  kode_verifikasi_akses: string
}

export async function kirimLaporan(
  payload: LaporanPayload,
): Promise<KirimLaporanResult> {
  const res = await request<KirimLaporanResult>("/laporan", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return res
}

/** Lacak berdasarkan nomor tiket + no HP (header X-Kode-Akses) */
export interface LacakResult {
  laporan: {
    id_laporan: number
    nomor_tiket: string
    peran_pelapor: string
    jenis_kelamin: string
    status_laporan: string
    created_at: string
    riwayat_status: {
      status_sebelumnya: string | null
      status_baru: string
      keterangan: string
      created_at: string
    }[]
    ruang_chat: { id_ruang: number; jenis_ruang: string; status_ruang: string }[]
    rujukan_aktif: {
      bidang_rujukan: string
      status_penugasan: string
      tanggal_penugasan: string
    }[]
  }
}

export async function lacakLaporan(
  nomorTiket: string,
  noHp: string,
): Promise<LacakResult> {
  return request<LacakResult>(
    `/laporan/lacak/${encodeURIComponent(nomorTiket)}`,
    { headers: { "X-Kode-Akses": noHp } },
  )
}

// --------------------------------------------------------------------
// 2. Autentikasi Internal
// --------------------------------------------------------------------

export interface LoginResult {
  token: string
  petugas: {
    id_petugas: number
    nama_lengkap: string
    jenis_kelamin: string
    role: "admin" | "pendamping"
    bidang?: "psikolog" | "hukum" | null
    unit_kerja: string
  }
}

export async function login(
  identifier: string,
  password: string,
): Promise<LoginResult> {
  const res = await request<LoginResult>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username: identifier, password }),
  })
  setToken(res.token)
  return res
}

export async function logout(): Promise<void> {
  try {
    await request("/auth/logout", { method: "POST" })
  } finally {
    clearToken()
  }
}

export interface MeResult {
  petugas: {
    id_petugas: number
    nama_lengkap: string
    role: "admin" | "pendamping"
    bidang?: "psikolog" | "hukum" | null
    unit_kerja: string
    is_active: number
  }
}

export async function getMe(): Promise<MeResult> {
  return request<MeResult>("/auth/me")
}

// --------------------------------------------------------------------
// 3. Admin — Laporan & Verifikasi
// --------------------------------------------------------------------

export interface LaporanItem {
  id_laporan: number
  nomor_tiket: string
  peran_pelapor: string
  jenis_kelamin: string
  id_jenis_kejadian: number
  tanggal_kejadian: string
  status_laporan: string
  created_at: string
}

export async function getLaporan(
  status?: string,
): Promise<LaporanItem[]> {
  const res = await request<{ data: LaporanItem[] }>(
    "/laporan" + (status ? `?status=${encodeURIComponent(status)}` : ""),
  )
  return res.data
}

export interface LaporanDetail extends LaporanItem {
  email_pelapor_plain?: string
  no_hp_plain?: string
  nama_pelapor_plain?: string
  kronologi?: string
  kebutuhan_pelapor?: string
  terlapor: {
    id_terlapor: number
    kategori_terlapor: string
    jenis_kelamin_terlapor: string
    identitas_diketahui: string
    deskripsi_tambahan: string | null
  }[]
  riwayat_status: {
    status_sebelumnya: string | null
    status_baru: string
    keterangan: string
    created_at: string
  }[]
}

export async function getLaporanDetail(
  id: number,
): Promise<LaporanDetail> {
  const res = await request<{ data: LaporanDetail }>(`/laporan/${id}`)
  return res.data
}

export async function updateStatusLaporan(
  id: number,
  status: string,
  keterangan: string,
  catatanInternal?: string,
): Promise<void> {
  await request(`/laporan/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      status_laporan: status,
      keterangan,
      catatan_internal: catatanInternal,
    }),
  })
}

export async function verifikasiLaporan(
  id: number,
  hasil: "Terverifikasi" | "Perlu Klarifikasi" | "Tidak Memenuhi Kriteria" = "Terverifikasi",
  catatan?: string,
): Promise<void> {
  await request(`/laporan/${id}/verifikasi`, {
    method: "POST",
    body: JSON.stringify({ hasil_verifikasi: hasil, catatan_verifikasi: catatan }),
  })
}

// --------------------------------------------------------------------
// 4. Admin — Rujukan
// --------------------------------------------------------------------

export interface RujukanPayload {
  bidang_rujukan: "psikolog" | "hukum"
  id_petugas_tujuan: number
  instruksi_penugasan?: string
  unit_tujuan?: string
  jenis_sesi?: string
}

export async function buatRujukan(
  idLaporan: number,
  payload: RujukanPayload,
): Promise<{ id_penugasan: number }> {
  const res = await request<{ id_penugasan: number }>(
    `/laporan/${idLaporan}/rujukan`,
    { method: "POST", body: JSON.stringify(payload) },
  )
  return res
}

export interface PendampingItem {
  id_petugas: number
  nama_lengkap: string
  jenis_kelamin: string
  unit_kerja: string
  bidang: "psikolog" | "hukum"
  gelar_spesialisasi: string
  is_tersedia: number
}

export async function getPendampingByBidang(
  bidang: "psikolog" | "hukum",
): Promise<PendampingItem[]> {
  const res = await request<{ data: PendampingItem[] }>(
    `/pengguna/pendamping/${bidang}`,
  )
  return res.data
}

// --------------------------------------------------------------------
// 5. Admin — Statistik & Report
// --------------------------------------------------------------------

export interface DashboardStat {
  data: {
    distribusi_status: Record<string, number>
    tren_bulanan: { bulan: string; total: number }[]
  }
}

export async function getStatistikDashboard(): Promise<DashboardStat> {
  return request<DashboardStat>("/statistik/dashboard")
}

export interface EksporResult {
  id_ekspor: number
  nama_file: string
  total_data: number
}

export async function eksporReport(
  periodeMulai: string,
  periodeSelesai: string,
  format: "PDF" | "XLSX" = "PDF",
): Promise<EksporResult> {
  const res = await request<EksporResult>("/statistik/report/ekspor", {
    method: "POST",
    body: JSON.stringify({
      periode_mulai: periodeMulai,
      periode_selesai: periodeSelesai,
      format_ekspor: format,
      anonimisasi: true,
    }),
  })
  return res
}

// --------------------------------------------------------------------
// 6. Chat (admin & pendamping)
// --------------------------------------------------------------------

export interface RuangChatItem {
  id_ruang: number
  id_laporan: number
  jenis_ruang: "admin_pelapor" | "pendamping_psikolog" | "pendamping_hukum"
  status_ruang: string
  nomor_tiket: string
  status_laporan: string
  unread_count: number
}

export async function getRuangChat(
  search?: string,
  onlyUnread = false,
): Promise<RuangChatItem[]> {
  const params = new URLSearchParams()
  if (search) params.set("search", search)
  if (onlyUnread) params.set("unread", "1")
  const res = await request<{ data: RuangChatItem[] }>(
    "/chat/ruang" + (params.toString() ? `?${params}` : ""),
  )
  return res.data
}

export interface PesanItem {
  id_pesan: number
  id_ruang: number
  peran_pengirim: "pelapor" | "admin" | "pendamping"
  nama_tampilan_pengirim: string
  isi_pesan: string
  is_read: number
  created_at: string
}

export async function getPesanRuang(
  idRuang: number,
  search?: string,
): Promise<PesanItem[]> {
  const res = await request<{ pesan: PesanItem[] }>(
    `/chat/ruang/${idRuang}/pesan` +
      (search ? `?search=${encodeURIComponent(search)}` : ""),
  )
  return res.pesan
}

export async function kirimPesanRuang(
  idRuang: number,
  isiPesan: string,
): Promise<void> {
  await request(`/chat/ruang/${idRuang}/pesan`, {
    method: "POST",
    body: JSON.stringify({ isi_pesan: isiPesan }),
  })
}

// --------------------------------------------------------------------
// 7. Pendamping — Kasus & Sesi
// --------------------------------------------------------------------

export interface KasusSayaItem {
  id_penugasan: number
  id_laporan: number
  bidang_rujukan: "psikolog" | "hukum"
  status_penugasan: string
  tanggal_penugasan: string
  nomor_tiket: string
  status_laporan: string
  tanggal_kejadian: string
  jenis_kelamin: string
  nama_jenis: string
}

export async function getKasusSaya(): Promise<KasusSayaItem[]> {
  const res = await request<{ data: KasusSayaItem[] }>(
    "/pendampingan/kasus-saya",
  )
  return res.data
}

export async function mulaiPendampingan(
  idPenugasan: number,
  jenisSesi: string,
): Promise<void> {
  await request(`/pendampingan/${idPenugasan}/mulai`, {
    method: "POST",
    body: JSON.stringify({ jenis_sesi: jenisSesi }),
  })
}

export async function tambahCatatanPendampingan(
  idPendampingan: number,
  resumeRahasia: string,
  extra?: {
    hasil_progres?: string
    rencana_tindak_lanjut?: string
    tanggal_pendampingan?: string
  },
): Promise<void> {
  await request(`/pendampingan/${idPendampingan}/catatan`, {
    method: "POST",
    body: JSON.stringify({ resume_rahasia: resumeRahasia, ...extra }),
  })
}

export async function selesaikanPendampingan(
  idPendampingan: number,
): Promise<void> {
  await request(`/pendampingan/${idPendampingan}/selesai`, {
    method: "POST",
    body: JSON.stringify({}),
  })
}

// --------------------------------------------------------------------
// 8. Admin — CRUD Pengguna
// --------------------------------------------------------------------

export interface PenggunaItem {
  id_petugas: number
  nama_lengkap: string
  jenis_kelamin: string
  email: string
  username: string
  role: "admin" | "pendamping"
  unit_kerja: string
  is_active: number
  bidang?: "psikolog" | "hukum" | null
  gelar_spesialisasi?: string | null
  is_tersedia?: number | null
}

export async function getPengguna(): Promise<PenggunaItem[]> {
  const res = await request<{ data: PenggunaItem[] }>("/pengguna")
  return res.data
}

export async function buatPengguna(payload: {
  nama_lengkap: string
  jenis_kelamin: string
  email: string
  username: string
  password: string
  role: "admin" | "pendamping"
  bidang?: "psikolog" | "hukum"
  unit_kerja?: string
}): Promise<void> {
  await request("/pengguna", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function updatePengguna(
  id: number,
  payload: Partial<{
    nama_lengkap: string
    jenis_kelamin: string
    email: string
    unit_kerja: string
    no_hp: string
    is_active: number
    password: string
    bidang: "psikolog" | "hukum"
    is_tersedia: number
  }>,
): Promise<void> {
  await request(`/pengguna/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  })
}

export async function nonaktifkanPengguna(id: number): Promise<void> {
  await request(`/pengguna/${id}`, { method: "DELETE" })
}
