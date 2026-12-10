export const studentProfile = {
  appName: 'MyPortfolio',
  name: 'Muhammad Rafi Ramadhan',
  nim: '1247050087',
  major: 'Teknik Informatika',
  university: 'UIN Sunan Gunung Djati Bandung',
  location: 'Bandung, Indonesia',
  tagline:
    'Mahasiswa Teknik Informatika yang berfokus pada pengembangan aplikasi web modern yang bersih, terstruktur, dan mudah digunakan.',
  aboutParagraphs: [
    'Saya adalah mahasiswa aktif Program Studi Teknik Informatika di UIN Sunan Gunung Djati Bandung yang memiliki ketertarikan kuat pada pengembangan aplikasi web, perancangan antarmuka minimalis, dan pengelolaan struktur kode yang rapi.',
    'Melalui berbagai praktikum dan proyek perkuliahan, saya terbiasa membangun antarmuka responsif menggunakan HTML, CSS, JavaScript, TypeScript, serta library modern seperti React dan Vite.',
  ],
  education: [
    {
      id: 'edu-uin',
      period: '2024 — Sekarang',
      institution: 'UIN Sunan Gunung Djati Bandung',
      program: 'S1 Teknik Informatika',
      location: 'Bandung, Indonesia',
    },
    {
      id: 'edu-ma',
      period: '2020 — 2023',
      institution: 'MA Baiturrohmah Muhammadiyah',
      program: 'Jurusan MIPA',
      location: 'Garut, Indonesia',
    },
  ],
  interests: [
    'Frontend Web Development',
    'React Component Architecture',
    'Minimalist UI/UX Design',
    'Manajemen Basis Data',
    'Web Performance & Accessibility',
  ],
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/stepennnn',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/mrafiramadhan13',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/rrfinz',
    },
  ],
};

export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

export const skillGroups = [
  {
    id: 'skill-lang',
    title: 'Programming Languages',
    description: 'Bahasa inti untuk membangun struktur, logika, dan antarmuka aplikasi web.',
    items: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'TypeScript', 'PHP'],
  },
  {
    id: 'skill-framework',
    title: 'Framework & Library',
    description: 'Library dan framework modern untuk pengembangan antarmuka berbasis komponen.',
    items: ['React.js', 'Vite', 'Vue.js', 'Laravel'],
  },
  {
    id: 'skill-tools',
    title: 'Database & Tools',
    description: 'Perangkat pendukung untuk pengelolaan data, versi kode, dan workflow proyek.',
    items: ['MySQL', 'Git', 'GitHub', 'npm', 'VS Code'],
  },
  {
    id: 'skill-soft',
    title: 'Soft Skills',
    description: 'Kemampuan kolaborasi dan penyelesaian masalah dalam pengerjaan proyek tim.',
    items: ['Problem Solving', 'Teamwork', 'Communication', 'Adaptability'],
  },
];

export const projectCategories = ['All', 'Web', 'Other'];

export const projects = [
  {
    id: 'proj-mytask',
    title: 'MyTask — Daftar Tugas Kuliah',
    category: 'Web',
    description:
      'Aplikasi web manajemen tugas kuliah dengan fitur CRUD lengkap, filter status pengerjaan, statistik ringkas, dan penyimpanan lokal menggunakan localStorage.',
    technologies: ['TypeScript', 'Vite', 'HTML', 'CSS', 'localStorage'],
    link: '../tugas2/',
    linkLabel: 'Buka Aplikasi',
  },
  {
    id: 'proj-profil',
    title: 'Website Profil Diri Akademik',
    category: 'Web',
    description:
      'Halaman profil pribadi mahasiswa dengan desain monochrome minimalis yang memuat informasi pendidikan, daftar mata kuliah semester, serta keahlian teknis.',
    technologies: ['HTML5', 'CSS3', 'Responsive Design'],
    link: '../profil-diri/profil.html',
    linkLabel: 'Lihat Halaman',
  },
  {
    id: 'proj-teknologi',
    title: 'Pusat Dokumentasi Teknologi Web',
    category: 'Web',
    description:
      'Halaman dokumentasi teknis yang merangkum arsitektur, teknologi, dan konsep implementasi dari rangkaian tugas mata kuliah Pengembangan Aplikasi Web.',
    technologies: ['HTML5', 'CSS3', 'Technical Writing'],
    link: '../teknologi/teknologi.html',
    linkLabel: 'Baca Dokumentasi',
  },
  {
    id: 'proj-basis-data',
    title: 'Perancangan Basis Data Inventaris Lab',
    category: 'Other',
    description:
      'Studi perancangan ERD, normalisasi tabel, dan skema relasional untuk sistem pencatatan peminjaman perangkat laboratorium komputer.',
    technologies: ['MySQL', 'ERD', 'Normalisasi'],
    link: '',
    linkLabel: '',
  },
  {
    id: 'proj-ui-mobile',
    title: 'Konsep Antarmuka Jadwal Kuliah Mobile',
    category: 'Other',
    description:
      'Eksplorasi wireframe dan alur pengguna untuk aplikasi mobile penjadwalan kuliah serta pengingat praktikum pada mata kuliah Interaksi Manusia dan Komputer.',
    technologies: ['UI/UX', 'Wireframing', 'Design System'],
    link: '',
    linkLabel: '',
  },
];
