/**
 * Glosarium istilah RISC-V Visual Lab (diisi bertahap hingga >= 82 entri di Fase 8).
 */
export const GLOSSARY = [
  {
    id: 'isa',
    term: 'ISA',
    en: 'Instruction Set Architecture',
    def: 'Kontrak antara perangkat lunak dan perangkat keras yang menetapkan daftar instruksi, register, tipe data, dan model memori.',
    modules: ['m00', 'm05'],
    see: ['mikroarsitektur', 'risc-v'],
  },
  {
    id: 'mikroarsitektur',
    term: 'Mikroarsitektur',
    en: 'Microarchitecture',
    def: 'Rancangan perangkat keras nyata untuk menjalankan ISA, misalnya single-cycle atau pipeline 5 tahap.',
    modules: ['m00', 'm14', 'm15'],
    see: ['isa', 'datapath'],
  },
  {
    id: 'instruksi',
    term: 'Instruksi',
    en: 'Instruction',
    def: 'Perintah dasar 32-bit yang dijalankan prosesor, seperti penjumlahan, baca memori, atau lompatan.',
    modules: ['m00', 'm07'],
    see: ['isa', 'opcode'],
  },
  {
    id: 'register',
    term: 'Register',
    en: 'Register',
    def: 'Penyimpanan sangat cepat di dalam prosesor yang menampung data kerja sementara.',
    modules: ['m03', 'm06'],
    see: ['register-file', 'x0'],
  },
  {
    id: 'register-file',
    term: 'Register file',
    en: 'Register file',
    def: 'Berkas berisi 32 register x0 sampai x31 yang dapat dibaca dan ditulis dalam satu siklus.',
    modules: ['m06', 'm14'],
    see: ['register', 'abi'],
  },
  {
    id: 'pc',
    term: 'PC',
    en: 'Program Counter',
    def: 'Register khusus penyimpan alamat instruksi yang sedang atau akan diambil berikutnya.',
    modules: ['m00', 'm06', 'm10'],
    see: ['siklus-instruksi'],
  },
  {
    id: 'alu',
    term: 'ALU',
    en: 'Arithmetic Logic Unit',
    def: 'Unit hitung utama CPU yang menjalankan operasi aritmetika, logika, pergeseran, dan perbandingan.',
    modules: ['m04', 'm14'],
    see: ['mux'],
  },
  {
    id: 'bit',
    term: 'Bit',
    en: 'Binary digit',
    def: 'Satuan data terkecil yang hanya bernilai 0 atau 1.',
    modules: ['m01'],
    see: ['byte', 'word'],
  },
  {
    id: 'byte',
    term: 'Byte',
    en: 'Byte',
    def: 'Kumpulan 8 bit; menjadi satuan dasar pengalamatan memori pada RISC-V.',
    modules: ['m01', 'm09'],
    see: ['bit', 'word'],
  },
  {
    id: 'word',
    term: 'Word',
    en: 'Word',
    def: 'Kumpulan 32 bit (4 byte) yang menjadi ukuran standar data dan instruksi RV32.',
    modules: ['m01', 'm07', 'm09'],
    see: ['byte', 'xlen'],
  },
  {
    id: 'immediate',
    term: 'Immediate',
    en: 'Immediate',
    def: 'Nilai konstanta yang disematkan langsung di dalam bit instruksi.',
    modules: ['m07', 'm08'],
    see: ['sign-extension'],
  },
  {
    id: 'sign-extension',
    term: 'Sign extension',
    en: 'Sign extension',
    def: 'Memperlebar bilangan bertanda ke 32 bit dengan menyalin bit tanda ke seluruh bit atas.',
    modules: ['m01', 'm07', 'm09'],
    see: ['zero-extension', 'twos-complement'],
  },
  {
    id: 'zero-extension',
    term: 'Zero extension',
    en: 'Zero extension',
    def: 'Memperlebar bilangan tak bertanda ke 32 bit dengan mengisi bit atas bernilai 0.',
    modules: ['m01', 'm09'],
    see: ['sign-extension'],
  },
  {
    id: 'opcode',
    term: 'Opcode',
    en: 'Operation code',
    def: 'Field 7-bit pada bit 6:0 instruksi yang menentukan kelompok operasi dan formatnya.',
    modules: ['m07'],
    see: ['format-instruksi'],
  },
  {
    id: 'pipeline',
    term: 'Pipeline',
    en: 'Pipeline',
    def: 'Teknik mengeksekusi beberapa instruksi secara bertumpang-tindih di tahap IF, ID, EX, MEM, dan WB.',
    modules: ['m15', 'm16'],
    see: ['hazard', 'forwarding'],
  },
  {
    id: 'hazard',
    term: 'Hazard',
    en: 'Hazard',
    def: 'Kondisi yang menghambat instruksi berikutnya berjalan di siklus ideal pada pipeline.',
    modules: ['m16'],
    see: ['forwarding', 'stall', 'flush'],
  },
  {
    id: 'forwarding',
    term: 'Forwarding',
    en: 'Forwarding / Bypassing',
    def: 'Mengirim hasil komputasi langsung dari tahap EX/MEM atau MEM/WB ke input EX tanpa menunggu WB.',
    modules: ['m16'],
    see: ['hazard', 'stall'],
  },
  {
    id: 'cache',
    term: 'Cache',
    en: 'Cache',
    def: 'Memori kecil super cepat di dekat CPU yang menyimpan salinan data yang sering atau baru diakses.',
    modules: ['m17'],
    see: ['amat', 'hit-rate'],
  },
  {
    id: 'abi',
    term: 'ABI',
    en: 'Application Binary Interface',
    def: 'Konvensi peran register (seperti a0, sp, ra) dan pemanggilan fungsi agar kode antar komponen saling cocok.',
    modules: ['m06', 'm11'],
    see: ['register-file'],
  },
  {
    id: 'risc-v',
    term: 'RISC-V',
    en: 'RISC-V',
    def: 'Arsitektur set instruksi terbuka dan modular yang dikembangkan mulai 2010 di UC Berkeley.',
    modules: ['m05'],
    see: ['isa'],
  },
];

const GLOSSARY_MAP = new Map(GLOSSARY.map((entry) => [entry.id, entry]));

/**
 * Mengambil entri glosarium berdasarkan ID.
 * @param {string} id - ID istilah.
 * @returns {object | undefined} Entri glosarium jika ada.
 */
export function getGlossaryEntry(id) {
  return GLOSSARY_MAP.get(id);
}
