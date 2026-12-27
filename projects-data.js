/**
 * Daftar proyek portofolio Ghuamisho.
 * Untuk menambah proyek baru, cukup tambahkan objek baru ke dalam array ini,
 * lalu jalankan `git add . && git commit -m "Tambah proyek" && git push`
 * atau `npx vercel --prod` di terminal.
 *
 * Kategori yang tersedia:
 * - "desain-grafis" -> Desain Grafis
 * - "ui-ux"         -> UI/UX Design
 * - "web-dev"       -> Web Development
 */
window.PORTFOLIO_PROJECTS = [
  {
    id: 'proj_pt_kreatif',
    title: 'PT Kreatif Indonesia — Project Management Platform',
    category: 'web-dev',
    year: '2026',
    tag: 'WEB APP · SaaS',
    role: 'UI/UX Designer & Full-Stack Web Developer',
    result:
      'Platform manajemen proyek & KPI berbasis web untuk tim multi-role (Admin, Manager, HRD, Member). Fitur: autentikasi aman dengan password hashing & role-based access control, dashboard statistik real-time, manajemen proyek & tugas dengan prioritas dan tenggat waktu, pengumpulan & review checklist mingguan oleh Manager (5 dimensi penilaian), serta kalkulasi & finalisasi skor KPI otomatis oleh HRD/Admin.',
    features: [
      'Autentikasi aman — password hashing & role-based access control (Admin, Manager, HRD, Member)',
      'Dashboard statistik real-time — total proyek, total tugas, tugas selesai & sedang dikerjakan',
      'Manajemen proyek & tugas — prioritas, tenggat waktu, dan penugasan tim',
      'Pengumpulan & review checklist mingguan — Manager menilai 5 dimensi kualitas kerja',
      'Kalkulasi & finalisasi KPI otomatis — skor mingguan + bonus ketepatan waktu, dikunci HRD/Admin',
    ],
    stack: 'Next.js · PostgreSQL (Neon) · Vercel · Role-Based Access Control',
    link: 'https://pt-kreatif-indonesia.vercel.app/',
    image: 'assets/pt-kreatif.svg',
  },
  {
    id: 'proj_flychat',
    title: 'FLYchat — Real-Time Web Messenger',
    category: 'web-dev',
    year: '2026',
    tag: 'WEB APP',
    role: 'UI/UX Designer & Web Developer',
    result:
      'Aplikasi pesan real-time responsif dengan fitur chat 1-on-1, grup, riwayat panggilan, berbagi lokasi, kontak, dan mode gelap/terang.',
    link: 'https://flychatweb1.vercel.app/',
    image: 'assets/flychat.svg',
  },
];
