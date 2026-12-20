export const QUIZ_M09 = {
  'm09-s3-check': [
    {
      type: 'predict',
      prompt: 'Byte 0xFF di memori dimuat memakai instruksi `lb t0, 0(s0)`. Berapa nilai akhir t0?',
      options: ['255 (0x000000FF)', '−1 (0xFFFFFFFF)'],
      answer: 1,
      explain: 'lb melakukan sign-extension dari bit 7 (yang bernilai 1 pada 0xFF) ke seluruh 24 bit atas, menghasilkan 0xFFFFFFFF (−1).',
    },
  ],
  'm09-s7-check': [
    {
      type: 'mcq',
      prompt: 'Jika alamat awal array `arr` (berisi word 4-byte) adalah `0x10010000`, berapa alamat `arr[3]`?',
      options: ['0x10010003', '0x1001000C'],
      answer: 1,
      explain: 'Setiap word berukuran 4 byte, sehingga alamat arr[3] = 0x10010000 + 3 × 4 = 0x10010000 + 12 = 0x1001000C.',
    },
  ],
  'm09-final': [
    {
      type: 'mcq',
      prompt: 'Dengan sp = 0x7FFFEFFC, instruksi `lw t0, -4(sp)` membaca dari alamat…',
      options: ['0x7FFFF000', '0x7FFFEFF8'],
      answer: 1,
      explain: '0x7FFFEFFC − 4 = 0x7FFFEFF8.',
    },
    {
      type: 'mcq',
      prompt: 'Byte 0x80 di memori dimuat memakai `lbu t0, 0(s0)`. Nilai t0 adalah…',
      options: ['0xFFFFFF80', '0x00000080'],
      answer: 1,
      explain: 'lbu melakukan zero-extension sehingga 24 bit atas diisi nol: 0x00000080 (128).',
    },
    {
      type: 'mcq',
      prompt: 'Instruksi store manakah yang hanya menulis 2 byte (halfword)?',
      options: ['sb', 'sh', 'sw'],
      answer: 1,
      explain: 'sb = 1 byte, sh = 2 byte (halfword), dan sw = 4 byte (word).',
    },
    {
      type: 'mcq',
      prompt: 'Apa yang terjadi pada simulator ini jika menjalankan `lw` ke alamat 0x10010006?',
      options: ['Membaca 4 byte secara normal', 'Menghasilkan error misaligned'],
      answer: 1,
      explain: 'Alamat 0x10010006 bukan kelipatan 4 sehingga memicu error misaligned-load pada simulator.',
    },
    {
      type: 'mcq',
      prompt: 'Stack pada konvensi memori RISC-V tumbuh ke arah…',
      options: ['Alamat yang lebih besar', 'Alamat yang lebih kecil'],
      answer: 1,
      explain: 'Saat fungsi memesan ruang di stack (push), pointer sp dikurangi sehingga stack tumbuh ke bawah (alamat lebih kecil).',
    },
    {
      type: 'mcq',
      prompt: 'Instruksi yang efisien untuk menghitung offset byte `i × 4` dari indeks `i` di t0 adalah…',
      options: ['srli t1, t0, 2', 'slli t1, t0, 2', 'addi t1, t0, 4'],
      answer: 1,
      explain: 'Menggeser ke kiri sebanyak 2 bit (slli t1, t0, 2) sama dengan mengalikan 2² = 4.',
    },
    {
      type: 'multi',
      prompt: 'Pilih seluruh instruksi load yang melakukan sign-extension:',
      options: ['lb', 'lbu', 'lh', 'lhu'],
      answers: [0, 2],
      explain: 'lb dan lh menyalin bit tanda ke bit atas (sign-extension); varian berakhiran u (lbu, lhu) mengisi nol (zero-extension).',
    },
  ],
};
