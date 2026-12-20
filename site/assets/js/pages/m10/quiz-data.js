export const QUIZ_M10 = {
  'm10-s5-check': [
    {
      type: 'predict',
      prompt: 'Pada program loop P02-sum dengan n = 5, berapa output dan jumlah langkah eksekusinya?',
      options: ['Output 15, langkah 22 (3 + 3×5 + 4)', 'Output 10, langkah 19', 'Output 15, langkah 15'],
      answer: 0,
      explain: 'Jumlah 1+2+3+4+5 = 15. Total instruksi = 3 inisialisasi + 3×5 iterasi + 4 ecall cetak & keluar = 22 langkah.',
    },
  ],
  'm10-final': [
    {
      type: 'mcq',
      prompt: 'Instruksi `bne t0, t1, L` dieksekusi saat `t0 = t1`. Ke mana PC bergerak?',
      options: ['Lanjut ke PC + 4', 'Melompat ke L'],
      answer: 0,
      explain: 'bne hanya melompat jika t0 != t1. Karena t0 == t1, kondisi salah sehingga PC maju ke PC + 4.',
    },
    {
      type: 'mcq',
      prompt: 'Pseudo-instruksi `bgt a0, a1, L` diekspansi oleh assembler menjadi…',
      options: ['blt a1, a0, L', 'bge a0, a1, L'],
      answer: 0,
      explain: 'a0 > a1 ekuivalen dengan a1 < a0, sehingga bgt a0, a1, L diterjemahkan menjadi blt a1, a0, L.',
    },
    {
      type: 'mcq',
      prompt: 'Untuk pola `if (x == 0) { ... }`, assembler biasanya memakai…',
      options: ['bnez x, lewati', 'beqz x, lewati'],
      answer: 0,
      explain: 'Kondisi if dibalik agar badan if langsung mengikuti: jika x != 0 (bnez), lewati badan if.',
    },
    {
      type: 'mcq',
      prompt: 'Offset branch pada RISC-V dihitung relatif terhadap…',
      options: ['Alamat instruksi branch itu sendiri', 'Alamat instruksi berikutnya (PC + 4)', 'Alamat 0x00000000'],
      answer: 0,
      explain: 'Pada RISC-V, target lompatan adalah PC_branch + sext(imm), dihitung dari alamat instruksi branch itu sendiri.',
    },
    {
      type: 'mcq',
      prompt: 'Pseudo-instruksi `j loop` sama dengan…',
      options: ['jal x0, loop', 'jal ra, loop'],
      answer: 0,
      explain: 'j loop tidak perlu menyimpan alamat kembali, sehingga memakai register tujuan x0 (jal x0, loop).',
    },
    {
      type: 'mcq',
      prompt: 'Loop P02-sum dengan n = 10 mengeksekusi berapa instruksi total?',
      options: ['37', '30', '40'],
      answer: 0,
      explain: 'Rumus langkah P02-sum adalah 3 + 3×n + 4 = 3 + 30 + 4 = 37 instruksi.',
    },
    {
      type: 'mcq',
      prompt: 'Untuk kembali dari fungsi dipakai…',
      options: ['jalr (ret) karena alamat kembali ada di register ra', 'jal karena offset-nya selalu tetap'],
      answer: 0,
      explain: 'Fungsi bisa dipanggil dari banyak tempat, sehingga alamat kembali disimpan di register ra dan dibaca oleh ret (jalr x0, 0(ra)).',
    },
  ],
};
