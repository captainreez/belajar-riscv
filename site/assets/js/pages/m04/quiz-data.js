export const QUIZ_M04 = {
  'm04-s4-check': [
    {
      type: 'predict',
      prompt: 'Dengan A = 0x80000000 dan B = 0, berapa keluaran SLT (signed) dan SLTU (unsigned)?',
      options: ['SLT = 0, SLTU = 1', 'SLT = 1, SLTU = 0', 'SLT = 1, SLTU = 1'],
      answer: 1,
      explain: '0x80000000 dalam signed adalah −2.147.483.648 (< 0 → SLT = 1), sedangkan dalam unsigned adalah +2.147.483.648 (> 0 → SLTU = 0).',
    },
  ],
  'm04-final': [
    {
      type: 'mcq',
      prompt: 'Di dalam ALU, pengurangan A − B dihitung menggunakan rangkaian adder sebagai…',
      options: ['A + B − 1', 'A + ~B + 1', '~(A + B)'],
      answer: 1,
      explain: 'Pada two\'s complement, −B = ~B + 1 sehingga A − B dapat memakai adder yang sama dengan B dibalik (~B) dan carry-in = 1.',
    },
    {
      type: 'mcq',
      prompt: 'Diberikan A = 0xFFFFFFFF dan B = 1. Berapa hasil SLTU(A, B)?',
      options: ['0', '1'],
      answer: 0,
      explain: 'Sebagai bilangan unsigned, 0xFFFFFFFF = 4.294.967.295 yang jauh lebih besar dari 1, sehingga A <u B bernilai salah (0).',
    },
    {
      type: 'mcq',
      prompt: 'Berapa hasil 0xFFFFFFF0 SRA 4?',
      options: ['0x0FFFFFFF', '0xFFFFFF00', '0xFFFFFFFF'],
      answer: 2,
      explain: 'SRA (shift right arithmetic) menyalin bit tanda (1) ke posisi bit kiri yang baru masuk, sehingga 0xFFFFFFF0 >>a 4 = 0xFFFFFFFF.',
    },
    {
      type: 'mcq',
      prompt: 'Berapa hasil 0xFFFFFFF0 SRL 4?',
      options: ['0xFFFFFFFF', '0x0FFFFFFF', '0xFFFFFFF0'],
      answer: 1,
      explain: 'SRL (shift right logical) selalu mengisi bit 0 ke posisi kiri yang kosong, sehingga 0xFFFFFFF0 >>> 4 = 0x0FFFFFFF.',
    },
    {
      type: 'mcq',
      prompt: 'Pada RV32I, jumlah geser B = 35 saat menjalankan SLL akan menggeser sebanyak…',
      options: ['35 bit', '0 bit', '3 bit'],
      answer: 2,
      explain: 'Instruksi geser RV32I hanya membaca 5 bit terendah B (B & 0x1F): 35 & 31 = 3 bit.',
    },
    {
      type: 'mcq',
      prompt: 'Bagaimana RISC-V memeriksa kondisi "a0 < a1?" untuk melompat tanpa register flag?',
      options: ['Membaca bit flag N di register status', 'Instruksi blt langsung membandingkan kedua register', 'Menjalankan SUB lalu memeriksa flag C'],
      answer: 1,
      explain: 'RISC-V tidak memiliki register flag; instruksi percabangan seperti blt langsung membandingkan rs1 dan rs2.',
    },
    {
      type: 'mcq',
      prompt: 'Sinyal keluaran Zero pada ALU bernilai 1 jika…',
      options: ['A = 0', 'B = 0', 'Result = 0'],
      answer: 2,
      explain: 'Keluaran Zero hanya bernilai 1 ketika seluruh 32 bit Result bernilai nol (Result == 0).',
    },
  ],
};
