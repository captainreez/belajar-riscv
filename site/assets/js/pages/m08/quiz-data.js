export const QUIZ_M08 = {
  'm08-s3-check': [
    {
      type: 'mcq',
      prompt: 'Bagaimana `li a0, 0x00001800` diekspansi oleh assembler RISC-V?',
      options: ['lui a0, 0x1 lalu addi a0, a0, 0x800', 'lui a0, 0x2 lalu addi a0, a0, −2048'],
      answer: 1,
      explain: 'Bit 11 dari 0x00001800 bernilai 1 (0x800 tidak muat di 12-bit signed), sehingga lo = −2048 dan hi ditambah 1 menjadi 0x2: 0x2000 + (−2048) = 0x1800.',
    },
  ],
  'm08-final': [
    {
      type: 'mcq',
      prompt: 'Setelah menjalankan `addi t0, zero, -1`, nilai register t0 adalah…',
      options: ['0x00000FFF', '0xFFFFFFFF'],
      answer: 1,
      explain: 'Immediate 12-bit -1 (0xFFF) mengalami sign-extension menjadi 32-bit 0xFFFFFFFF.',
    },
    {
      type: 'mcq',
      prompt: 'Ekspansi yang benar untuk `li a0, 0x12345FFF` adalah…',
      options: ['lui a0, 0x12345 + addi a0, a0, 0xFFF', 'lui a0, 0x12346 + addi a0, a0, −1'],
      answer: 1,
      explain: 'Karena 0xFFF bernilai -1 dalam 12-bit signed, bagian atas lui dikoreksi +1 menjadi 0x12346: 0x12346000 + (−1) = 0x12345FFF.',
    },
    {
      type: 'mcq',
      prompt: 'Untuk mengambil hanya 4 bit terbawah dari register rs, instruksi yang tepat adalah…',
      options: ['ori rd, rs, 0xF', 'andi rd, rs, 0xF', 'xori rd, rs, 0xF'],
      answer: 1,
      explain: 'Operasi AND dengan mask 0xF (0b1111) meloloskan 4 bit terbawah dan menolkan 28 bit sisanya.',
    },
    {
      type: 'mcq',
      prompt: 'Hasil `srai` pada bilangan −16 sebanyak 2 bit adalah…',
      options: ['1073741820', '−4'],
      answer: 1,
      explain: 'srai mempertahankan bit tanda (1) saat menggeser ke kanan, sehingga −16 >> 2 = −4 (0xFFFFFFFC).',
    },
    {
      type: 'mcq',
      prompt: 'Jika `div` membagi 7 dengan 0 di RISC-V, hasilnya adalah…',
      options: ['Program langsung crash dengan exception', '−1, tanpa memicu exception'],
      answer: 1,
      explain: 'Spesifikasi ekstensi M RISC-V mendefinisikan pembagian bertanda dengan nol mengembalikan −1 (0xFFFFFFFF) tanpa trap.',
    },
    {
      type: 'mcq',
      prompt: 'Dengan t1 = −1 (0xFFFFFFFF) dan t2 = 1, hasil `sltu t0, t1, t2` adalah…',
      options: ['1', '0'],
      answer: 1,
      explain: 'sltu membandingkan secara unsigned: 0xFFFFFFFF (4.294.967.295) > 1, sehingga hasilnya 0.',
    },
    {
      type: 'mcq',
      prompt: 'Instruksi untuk membaca alamat instruksi saat ini (PC) ke register rd adalah…',
      options: ['lui rd, 0', 'auipc rd, 0'],
      answer: 1,
      explain: 'auipc rd, 0 menghitung rd = PC + (0 << 12) = PC.',
    },
  ],
};
