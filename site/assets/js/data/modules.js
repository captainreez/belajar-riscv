/**
 * Daftar bab pada kurikulum RISC-V Visual Lab.
 */
export const CHAPTERS = [
  { id: 0, title: 'Bab 0 · Pengantar', colorVar: '--ch0' },
  { id: 1, title: 'Bab 1 · Fondasi Digital', colorVar: '--ch1' },
  { id: 2, title: 'Bab 2 · ISA RISC-V', colorVar: '--ch2' },
  { id: 3, title: 'Bab 3 · Mikroarsitektur', colorVar: '--ch3' },
  { id: 4, title: 'Bab 4 · Memori & Performa', colorVar: '--ch4' },
];

/**
 * Daftar resmi 20 modul (M00–M19).
 * Satu-satunya sumber untuk navigasi, peta belajar, prev/next, dan smoke test.
 */
export const MODULES = [
  {
    id: 'm00',
    no: 0,
    slug: '00-pengantar',
    file: 'modul/00-pengantar.html',
    title: 'Dari Kode ke Transistor',
    chapter: 0,
    minutes: 20,
    prereq: [],
    ready: false,
    objectives: [
      'Menyebutkan lapisan abstraksi dari program hingga transistor.',
      'Menjelaskan konsep stored-program dan siklus fetch-decode-execute.',
      'Menjelaskan ISA sebagai kontrak antara perangkat lunak dan perangkat keras.',
    ],
  },
  {
    id: 'm01',
    no: 1,
    slug: '01-bilangan',
    file: 'modul/01-bilangan.html',
    title: 'Bilangan & Representasi Data',
    chapter: 1,
    minutes: 30,
    prereq: ['m00'],
    ready: false,
    objectives: [
      'Mengonversi bilangan antara desimal, biner, dan heksadesimal.',
      'Menjelaskan unsigned, two’s complement, carry, dan overflow.',
      'Membedakan sign extension, zero extension, dan little-endian.',
    ],
  },
  {
    id: 'm02',
    no: 2,
    slug: '02-logika',
    file: 'modul/02-logika.html',
    title: 'Gerbang Logika & Rangkaian Kombinasional',
    chapter: 1,
    minutes: 30,
    prereq: ['m01'],
    ready: false,
    objectives: [
      'Menjelaskan fungsi gerbang dasar lewat tabel kebenaran.',
      'Menyusun half adder, full adder, dan ripple-carry adder.',
      'Menjelaskan multiplexer dan decoder di CPU.',
    ],
  },
  {
    id: 'm03',
    no: 3,
    slug: '03-sekuensial',
    file: 'modul/03-sekuensial.html',
    title: 'Rangkaian Sekuensial & Clock',
    chapter: 1,
    minutes: 20,
    prereq: ['m02'],
    ready: false,
    objectives: [
      'Membedakan rangkaian kombinasional dan sekuensial.',
      'Menjelaskan D flip-flop dan register dengan write-enable.',
      'Menghubungkan periode clock dengan jalur kritis.',
    ],
  },
  {
    id: 'm04',
    no: 4,
    slug: '04-alu',
    file: 'modul/04-alu.html',
    title: 'ALU: Otak Hitung CPU',
    chapter: 1,
    minutes: 25,
    prereq: ['m01', 'm02', 'm03'],
    ready: false,
    objectives: [
      'Menjelaskan ALU sebagai gabungan unit yang dipilih multiplexer.',
      'Membedakan SLT/SLTU dan SLL/SRL/SRA.',
      'Menjelaskan mengapa RISC-V tidak memakai register flag.',
    ],
  },
  {
    id: 'm05',
    no: 5,
    slug: '05-isa',
    file: 'modul/05-isa.html',
    title: 'ISA & Dunia RISC-V',
    chapter: 2,
    minutes: 20,
    prereq: ['m00'],
    ready: false,
    objectives: [
      'Menjelaskan komponen kontrak sebuah ISA.',
      'Membandingkan pendekatan RISC dan CISC.',
      'Membaca nama varian seperti RV32IM dan RV64GC.',
    ],
  },
  {
    id: 'm06',
    no: 6,
    slug: '06-register',
    file: 'modul/06-register.html',
    title: 'Register & Konvensi ABI',
    chapter: 2,
    minutes: 25,
    prereq: ['m05'],
    ready: false,
    objectives: [
      'Mengenali 32 register x0–x31 beserta nama ABI dan perannya.',
      'Menjelaskan x0 yang selalu bernilai nol dan peran PC.',
      'Membedakan register caller-saved dan callee-saved.',
    ],
  },
  {
    id: 'm07',
    no: 7,
    slug: '07-format',
    file: 'modul/07-format.html',
    title: 'Format Instruksi & Encoding',
    chapter: 2,
    minutes: 40,
    prereq: ['m01', 'm06'],
    ready: false,
    objectives: [
      'Menyebutkan field dan posisi bit pada format R, I, S, B, U, J.',
      'Meng-encode instruksi RV32IM menjadi 32 bit dan heks.',
      'Men-decode heks menjadi instruksi assembly.',
    ],
  },
  {
    id: 'm08',
    no: 8,
    slug: '08-aritmetika',
    file: 'modul/08-aritmetika.html',
    title: 'Instruksi Aritmetika, Logika & Shift',
    chapter: 2,
    minutes: 35,
    prereq: ['m04', 'm07'],
    ready: false,
    objectives: [
      'Menjalankan instruksi R-type dan I-type aritmetika/logika/shift.',
      'Membentuk konstanta 32-bit dengan lui + addi.',
      'Memakai masking serta instruksi ekstensi M.',
    ],
  },
  {
    id: 'm09',
    no: 9,
    slug: '09-memori',
    file: 'modul/09-memori.html',
    title: 'Load, Store & Peta Memori',
    chapter: 2,
    minutes: 35,
    prereq: ['m01', 'm08'],
    ready: false,
    objectives: [
      'Menghitung alamat efektif base + offset.',
      'Memilih lb/lbu/lh/lhu/lw dan sb/sh/sw secara tepat.',
      'Menjelaskan alignment dan peta segmen memori program.',
    ],
  },
  {
    id: 'm10',
    no: 10,
    slug: '10-kontrol',
    file: 'modul/10-kontrol.html',
    title: 'Percabangan, Loop & Lompatan',
    chapter: 2,
    minutes: 35,
    prereq: ['m08', 'm09'],
    ready: false,
    objectives: [
      'Menjelaskan perubahan PC pada eksekusi normal, branch, dan jump.',
      'Menerjemahkan if/else dan loop ke assembly RISC-V.',
      'Menghitung offset PC-relative serta membedakan jal dan jalr.',
    ],
  },
  {
    id: 'm11',
    no: 11,
    slug: '11-fungsi',
    file: 'modul/11-fungsi.html',
    title: 'Fungsi, Stack & Konvensi Pemanggilan',
    chapter: 2,
    minutes: 40,
    prereq: ['m06', 'm09', 'm10'],
    ready: false,
    objectives: [
      'Memanggil dan kembali dari fungsi dengan call/jal dan ret.',
      'Menerapkan konvensi argumen dan nilai kembali a0–a7.',
      'Menulis prolog/epilog stack dan menelusuri rekursi.',
    ],
  },
  {
    id: 'm12',
    no: 12,
    slug: '12-assembler',
    file: 'modul/12-assembler.html',
    title: 'Assembler: Dari Teks ke Biner',
    chapter: 2,
    minutes: 30,
    prereq: ['m07', 'm10'],
    ready: false,
    objectives: [
      'Menjelaskan rantai compiler, assembler, linker, dan loader.',
      'Menjelaskan assembler dua pass dan tabel simbol.',
      'Membaca listing dan pesan error assembler.',
    ],
  },
  {
    id: 'm13',
    no: 13,
    slug: '13-simulator',
    file: 'modul/13-simulator.html',
    title: 'Simulator: Misi Praktik',
    chapter: 2,
    minutes: 45,
    prereq: ['m08', 'm09', 'm10', 'm11', 'm12'],
    ready: false,
    objectives: [
      'Merakit, menjalankan, dan melakukan step mundur/maju program.',
      'Memeriksa perubahan register, memori, dan keluaran ecall.',
      'Menemukan dan memperbaiki bug assembly dengan breakpoint.',
    ],
  },
  {
    id: 'm14',
    no: 14,
    slug: '14-single-cycle',
    file: 'modul/14-single-cycle.html',
    title: 'Datapath Single-Cycle',
    chapter: 3,
    minutes: 45,
    prereq: ['m04', 'm07', 'm09', 'm10'],
    ready: false,
    objectives: [
      'Menyebutkan komponen datapath single-cycle RISC-V.',
      'Menelusuri jalur aktif untuk R, I, load, store, branch, jal, jalr, lui, auipc.',
      'Menentukan sinyal kontrol untuk setiap instruksi.',
    ],
  },
  {
    id: 'm15',
    no: 15,
    slug: '15-pipeline',
    file: 'modul/15-pipeline.html',
    title: 'Pipelining',
    chapter: 3,
    minutes: 35,
    prereq: ['m14'],
    ready: false,
    objectives: [
      'Menjelaskan konsep pipelining dengan analogi dan pada CPU.',
      'Menyebutkan 5 tahap IF, ID, EX, MEM, WB dan register pipeline.',
      'Membedakan latensi dan throughput serta menghitung siklus ideal.',
    ],
  },
  {
    id: 'm16',
    no: 16,
    slug: '16-hazard',
    file: 'modul/16-hazard.html',
    title: 'Hazard, Forwarding & Prediksi Cabang',
    chapter: 3,
    minutes: 45,
    prereq: ['m15'],
    ready: false,
    objectives: [
      'Mengidentifikasi data hazard (RAW) dan control hazard.',
      'Menghitung stall dengan dan tanpa forwarding, serta flush branch.',
      'Menjelaskan penjadwalan ulang instruksi dan prediktor 1-bit/2-bit.',
    ],
  },
  {
    id: 'm17',
    no: 17,
    slug: '17-cache',
    file: 'modul/17-cache.html',
    title: 'Hierarki Memori & Cache',
    chapter: 4,
    minutes: 45,
    prereq: ['m09'],
    ready: false,
    objectives: [
      'Menjelaskan hierarki memori dan prinsip lokalitas.',
      'Memecah alamat menjadi tag, index, dan offset.',
      'Mensimulasikan direct-mapped, set-associative, fully-associative, dan AMAT.',
    ],
  },
  {
    id: 'm18',
    no: 18,
    slug: '18-performa',
    file: 'modul/18-performa.html',
    title: 'Mengukur Performa',
    chapter: 4,
    minutes: 25,
    prereq: ['m15', 'm16', 'm17'],
    ready: false,
    objectives: [
      'Menghitung CPU time = IC × CPI × T dan CPI rata-rata.',
      'Menerapkan hukum Amdahl.',
      'Membandingkan desain single-cycle dan pipeline secara kuantitatif.',
    ],
  },
  {
    id: 'm19',
    no: 19,
    slug: '19-lanjutan',
    file: 'modul/19-lanjutan.html',
    title: 'Ke Mana Selanjutnya?',
    chapter: 4,
    minutes: 20,
    prereq: ['m14'],
    ready: false,
    objectives: [
      'Mengenali ekstensi RISC-V lanjutan seperti C, F/D, A, dan V.',
      'Menjelaskan mode privilege M/S/U, alur trap, dan virtual memory.',
      'Mengetahui alat dan bacaan untuk pendalaman lebih lanjut.',
    ],
  },
];

/**
 * Mengambil metadata modul berdasarkan ID.
 * @param {string} id - ID modul, misalnya 'm07'.
 * @returns {object | undefined} Metadata modul jika ditemukan.
 */
export function getModuleById(id) {
  return MODULES.find((m) => m.id === id);
}

/**
 * Mengambil modul sebelum dan sesudah modul tertentu.
 * @param {string} id - ID modul saat ini.
 * @returns {{ prev: object | null, next: object | null }} Tetangga modul.
 */
export function getModuleNeighbors(id) {
  const idx = MODULES.findIndex((m) => m.id === id);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? MODULES[idx - 1] : null,
    next: idx < MODULES.length - 1 ? MODULES[idx + 1] : null,
  };
}
