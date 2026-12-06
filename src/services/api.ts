/**
 * api.ts — Jembatan frontend → backend CodeIgniter 4
 *
 * Base URL : http://localhost:8080/api/v1
 * Auth     : Bearer token (dari AuthController::login) + cookie session
 *
 * Konvensi error:
 *   - Semua fungsi melempar ApiError saat terjadi masalah.
 *   - Pemanggil WAJIB menangkap error sendiri; tidak ada fallback diam di sini.
 *   - ApiError.status === 0  → jaringan / backend offline.
 *   - ApiError.status >= 400 → validasi / server error (pesan dari backend tersedia).
 */

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "")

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
  extraHeaders: Record<string, string> = {},
): Promise<T> {
  const token = getToken()
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string> | undefined),
    ...extraHeaders,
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
    throw new ApiError("Backend tidak terjangkau. Periksa koneksi dan konfigurasi API.", 0)
  }

  const body = (await res.json().catch(() => null)) as
    | (T & {
        status?: string
        message?: string
        messages?: { error?: string }
      })
    | null

  if (!res.ok) {
    throw new ApiError(
      body?.message ||
        body?.messages?.error ||
        `Request gagal (HTTP ${res.status}).`,
      res.status,
    )
  }
  return body as T
}

// --------------------------------------------------------------------
// 1. Data Master Publik
// --------------------------------------------------------------------

export interface JenisKejadian {
  id_jenis_kejadian: number
  kode_jenis: string
  nama_jenis: string
  deskripsi_singkat: string
  dasar_hukum?: string
}

export interface LokasiKampus {
  id_lokasi: number
  /** kampus tidak ada di schema DB saat ini — opsional */
  kampus?: string
  nama_area: string
  kategori_zona: string
  koordinat_agregat_lat?: number
  koordinat_agregat_lng?: number
  keterangan_zona?: string
}

export interface ArtikelPanduan {
  id_artikel: number
  slug: string
  judul: string
  kategori_topik: string
  ringkasan: string
  created_at: string
}

export interface FaqBantuan {
  id_faq: number
  pertanyaan: string
  jawaban: string
  urutan: number
  is_active: number
}

export interface FormOptionsData {
  jenis_kejadian: JenisKejadian[]
  lokasi_kampus: LokasiKampus[]
  artikel_panduan: ArtikelPanduan[]
  faq_bantuan: FaqBantuan[]
}

export async function getFormOptions(): Promise<FormOptionsData> {
  const res = await request<{ data: FormOptionsData }>("/master/form-options")
  return res.data
}

// --------------------------------------------------------------------
// 2. Pelaporan Publik
// --------------------------------------------------------------------

/** Payload sesuai LaporanController::kirim — semua field wajib tercantum */
export interface LaporanPayload {
  metode_pelaporan: "anonim_terlindungi"
  peran_pelapor: "korban" | "saksi"
  /** Kolom: jenis_kelamin di tabel laporan */
  jenis_kelamin: "perempuan" | "laki_laki" | "tidak_menyebutkan"
  nama_pelapor?: string
  email_pelapor: string
  no_hp_pelapor?: string
  id_jenis_kejadian: number
  tanggal_kejadian: string   // format YYYY-MM-DD
  perkiraan_waktu?: string
  id_lokasi?: number
  detail_lokasi_terbatas?: string
  kronologi: string
  kebutuhan_pelapor?: string
  persetujuan_privasi: boolean
  terlapor: {
    kategori_terlapor: "mahasiswa" | "dosen" | "tendik" | "lainnya" | "tidak_diketahui"
    jenis_kelamin_terlapor: "perempuan" | "laki_laki" | "tidak_diketahui"
    /** Wajib tidak kosong; boleh "Tidak diketahui" */
    identitas_diketahui: string
    deskripsi_tambahan?: string
  }[]
}

export interface KirimLaporanResult {
  nomor_tiket: string
  kode_verifikasi_akses: string
  /** Hanya tersedia saat backend mengembalikannya */
  message?: string
  notifikasi_admin?: "terkirim" | "menunggu_konfigurasi" | "tidak_ada_admin" | "gagal" | "sebagian_gagal" | "gagal_mencatat_status"
  catatan?: string
}

/** Kirim laporan baru. Melempar ApiError jika penyimpanan server gagal. */
export async function kirimLaporan(
  payload: LaporanPayload,
  files: File[] = [],
): Promise<KirimLaporanResult> {
  if (files.length > 0) {
    // Multipart/form-data agar file bisa diupload ke backend
    const form = new FormData()
    // Kirim setiap field laporan secara eksplisit (CI4 baca via getPost)
    form.append("metode_pelaporan",    payload.metode_pelaporan)
    form.append("peran_pelapor",       payload.peran_pelapor)
    form.append("jenis_kelamin",       payload.jenis_kelamin)
    form.append("email_pelapor",       payload.email_pelapor)
    if (payload.no_hp_pelapor)         form.append("no_hp_pelapor", payload.no_hp_pelapor)
    form.append("id_jenis_kejadian",   String(payload.id_jenis_kejadian))
    form.append("tanggal_kejadian",    payload.tanggal_kejadian)
    form.append("kronologi",           payload.kronologi)
    form.append("persetujuan_privasi", "1")
    if (payload.nama_pelapor)              form.append("nama_pelapor",             payload.nama_pelapor)
    if (payload.perkiraan_waktu)           form.append("perkiraan_waktu",          payload.perkiraan_waktu)
    if (payload.id_lokasi)                 form.append("id_lokasi",                String(payload.id_lokasi))
    if (payload.detail_lokasi_terbatas)    form.append("detail_lokasi_terbatas",   payload.detail_lokasi_terbatas)
    form.append("terlapor",            JSON.stringify(payload.terlapor))
    files.forEach((f, i) => form.append(`lampiran[${i}]`, f, f.name))

    const token = getToken()
    const headers: Record<string, string> = {}
    if (token) headers["Authorization"] = `Bearer ${token}`
    // JANGAN set Content-Type — browser otomatis isi boundary multipart

    let res: Response
    try {
      res = await fetch(`${BASE_URL}/laporan`, {
        method: "POST", body: form, headers, credentials: "include",
      })
    } catch {
      throw new ApiError("Backend tidak terjangkau. Pastikan server berjalan di localhost:8080.", 0)
    }
    const json = (await res.json().catch(() => null)) as (KirimLaporanResult & { message?: string }) | null
    if (!res.ok) throw new ApiError(json?.message || `Request gagal (HTTP ${res.status}).`, res.status)
    return json as KirimLaporanResult
  }

  // Tanpa file — JSON biasa
  return request<KirimLaporanResult>("/laporan", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

// --------------------------------------------------------------------
// 3. Lacak Laporan Publik
// --------------------------------------------------------------------

export interface RiwayatStatusItem {
  status_sebelumnya: string | null
  status_baru: string
  keterangan: string
  created_at: string
}

export interface RuangChatPublik {
  id_ruang: number
  jenis_ruang: string
  status_ruang: string
}

export interface RujukanAktif {
  bidang_rujukan: string
  status_penugasan: string
  tanggal_penugasan: string
}

export interface LacakResult {
  laporan: {
    id_laporan: number
    nomor_tiket: string
    peran_pelapor: string
    jenis_kelamin: string
    status_laporan: string
    created_at: string
    riwayat_status: RiwayatStatusItem[]
    ruang_chat: RuangChatPublik[]
    rujukan_aktif: RujukanAktif[]
  }
}

/** Lacak laporan. email dikirim via header X-Kode-Akses sesuai backend. */
export async function lacakLaporan(
  nomorTiket: string,
  email: string,
): Promise<LacakResult> {
  return request<LacakResult>(
    `/laporan/lacak/${encodeURIComponent(nomorTiket)}`,
    {},
    { "X-Kode-Akses": email },
  )
}

// --------------------------------------------------------------------
// 4. Chat Pelapor Publik (endpoint baru)
// --------------------------------------------------------------------

export interface PesanPublikItem {
  id_pesan: number
  id_ruang: number
  peran_pengirim: "pelapor" | "admin" | "pendamping"
  nama_tampilan_pengirim: string
  isi_pesan: string
  is_read: number
  created_at: string
}

/** Ambil riwayat pesan ruang admin_pelapor — tanpa login. Verifikasi via email. */
export async function getPesanPublik(
  nomorTiket: string,
  email: string,
): Promise<PesanPublikItem[]> {
  const res = await request<{ pesan: PesanPublikItem[] }>(
    `/laporan/lacak/${encodeURIComponent(nomorTiket)}/pesan`,
    {},
    { "X-Kode-Akses": email },
  )
  return res.pesan
}

/** Ambil semua pesan dari semua ruang aktif laporan (admin + pendamping) — tanpa login. */
export async function getSemuaPesanPublik(
  nomorTiket: string,
  email: string,
): Promise<(PesanPublikItem & { label_ruang?: string })[]> {
  const res = await request<{ pesan: (PesanPublikItem & { label_ruang?: string })[] }>(
    `/laporan/lacak/${encodeURIComponent(nomorTiket)}/semua-pesan`,
    {},
    { "X-Kode-Akses": email },
  )
  return res.pesan
}

/** Kirim pesan dari sisi pelapor — tanpa login. Verifikasi via email. */
export async function kirimPesanPublik(
  nomorTiket: string,
  email: string,
  isiPesan: string,
): Promise<void> {
  await request(
    `/laporan/lacak/${encodeURIComponent(nomorTiket)}/pesan`,
    { method: "POST", body: JSON.stringify({ isi_pesan: isiPesan }) },
    { "X-Kode-Akses": email },
  )
}

// --------------------------------------------------------------------
// 5. Autentikasi Internal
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
// 6. Admin — Laporan & Verifikasi
// --------------------------------------------------------------------

export interface LaporanItem {
  id_laporan: number
  nomor_tiket: string
  peran_pelapor: string
  jenis_kelamin: string
  id_jenis_kejadian: number
  nama_jenis: string
  tanggal_kejadian: string
  status_laporan: string
  created_at: string
  rujukan_aktif?: RujukanAktif[]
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
  lampiran: LampiranItem[]
  terlapor: {
    id_terlapor: number
    kategori_terlapor: string
    jenis_kelamin_terlapor: string
    identitas_diketahui: string
    deskripsi_tambahan: string | null
  }[]
  riwayat_status: RiwayatStatusItem[]
}

export interface LampiranItem {
  id_lampiran: number
  nama_file_asli: string
  tipe_mime: string
  ukuran_bytes: number
  uploaded_at: string
}

export async function getLaporanDetail(
  id: number,
): Promise<LaporanDetail> {
  const res = await request<{ data: LaporanDetail }>(`/laporan/${id}`)
  return res.data
}

export async function downloadLampiran(id: number): Promise<Blob> {
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${BASE_URL}/laporan/lampiran/${id}`, {
      headers,
      credentials: "include",
    })
  } catch {
    throw new ApiError("Backend tidak terjangkau. Pastikan server berjalan di localhost:8080.", 0)
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null
    throw new ApiError(body?.message || `Unduhan gagal (HTTP ${response.status}).`, response.status)
  }
  return response.blob()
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
// 7. Admin — Rujukan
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
  return request<{ id_penugasan: number }>(
    `/laporan/${idLaporan}/rujukan`,
    { method: "POST", body: JSON.stringify(payload) },
  )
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
// 8. Admin — Statistik & Report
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
  return request<EksporResult>("/statistik/report/ekspor", {
    method: "POST",
    body: JSON.stringify({
      periode_mulai: periodeMulai,
      periode_selesai: periodeSelesai,
      format_ekspor: format,
      anonimisasi: true,
    }),
  })
}

// --------------------------------------------------------------------
// 9. Chat Internal (admin & pendamping)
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
// 10. Pendamping — Kasus & Sesi
// --------------------------------------------------------------------

export interface KasusSayaItem {
  id_penugasan: number
  id_laporan: number
  bidang_rujukan: "psikolog" | "hukum"
  status_penugasan: string   // ditugaskan | aktif | selesai
  tanggal_penugasan: string
  laporan_dibuat: string
  nomor_tiket: string
  status_laporan: string
  tanggal_kejadian: string
  jenis_kelamin: string
  nama_jenis: string
  /** id_pendampingan — dari join tabel pendampingan */
  id_pendampingan?: number | null
  /** status_sesi di tabel pendampingan: belum_dimulai | berlangsung | selesai */
  status_sesi?: string | null
  /** bidang_layanan dari tabel pendampingan */
  bidang_layanan?: "psikolog" | "hukum" | null
  /** id_ruang dari join ruang_chat aktif terkait penugasan ini */
  id_ruang_chat?: number | null
}

export async function getKasusSaya(): Promise<KasusSayaItem[]> {
  const res = await request<{ data: KasusSayaItem[] }>(
    "/pendampingan/kasus-saya",
  )
  return res.data
}

/** Respons mulai pendampingan — backend mengembalikan mulai_at */
export interface MulaiPendampinganResult {
  mulai_at: string
}

export async function mulaiPendampingan(
  idPenugasan: number,
  jenisSesi: string,
): Promise<MulaiPendampinganResult> {
  return request<MulaiPendampinganResult>(`/pendampingan/${idPenugasan}/mulai`, {
    method: "POST",
    body: JSON.stringify({ jenis_sesi: jenisSesi }),
  })
}

export interface CatatanPendampinganPayload {
  resume_rahasia: string
  hasil_progres?: string
  rencana_tindak_lanjut?: string
  jadwal_tindak_lanjut?: string
  tanggal_pendampingan?: string
}

export async function tambahCatatanPendampingan(
  idPendampingan: number,
  payload: CatatanPendampinganPayload,
): Promise<void> {
  await request(`/pendampingan/${idPendampingan}/catatan`, {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

/** Respons selesaikan pendampingan — backend mengembalikan selesai_at */
export interface SelesaiPendampinganResult {
  selesai_at: string
}

export async function selesaikanPendampingan(
  idPendampingan: number,
): Promise<SelesaiPendampinganResult> {
  return request<SelesaiPendampinganResult>(`/pendampingan/${idPendampingan}/selesai`, {
    method: "POST",
    body: JSON.stringify({}),
  })
}

// --------------------------------------------------------------------
// 11. Admin — CRUD Pengguna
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
