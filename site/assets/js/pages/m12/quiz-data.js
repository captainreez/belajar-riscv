export const QUIZ_M12 = {
  'm12-s3-check': [
    {
      type: 'match',
      prompt: 'Pasangkan pseudo-instruksi berikut dengan instruksi RV32I aslinya:',
      pairs: [
        ['ret', 'jalr x0, 0(ra)'],
        ['nop', 'addi x0, x0, 0'],
        ['mv rd, rs', 'addi rd, rs, 0'],
        ['j label', 'jal x0, label'],
      ],
      explain: 'Semua pseudo-instruksi diterjemahkan assembler menjadi instruksi dasar RV32I sebelum dijalankan CPU.',
    },
  ],
  'm12-final': [
    {
      type: 'order',
      prompt: 'Urutkan tahapan rantai alat dari kode sumber hingga dimuat ke memori:',
      items: ['Compiler', 'Assembler', 'Linker', 'Loader'],
      answer: [0, 1, 2, 3],
      explain: 'Compiler menghasilkan assembly, Assembler menghasilkan file objek, Linker menggabungkan objek, dan Loader memuat program ke memori.',
    },
    {
      type: 'mcq',
      prompt: 'Mengapa assembler membutuhkan dua pass?',
      options: ['Agar label yang didefinisikan belakangan sudah diketahui alamatnya', 'Agar kode berjalan dua kali lebih cepat'],
      answer: 0,
      explain: 'Lompatan ke depan (forward branch/jump) merujuk label yang baru muncul di baris bawah, sehingga alamatnya harus dicatat dulu di pass 1.',
    },
    {
      type: 'mcq',
      prompt: 'Instruksi `li a0, 100` diekspansi menjadi…',
      options: ['1 instruksi (addi a0, x0, 100)', '2 instruksi (lui + addi)'],
      answer: 0,
      explain: 'Nilai 100 muat dalam rentang immediate 12-bit bertanda (−2048..2047), sehingga cukup 1 instruksi addi.',
    },
    {
      type: 'mcq',
      prompt: 'Pseudo-instruksi `la a0, msg` selalu diekspansi menjadi…',
      options: ['auipc + addi', 'lui + addi', 'satu addi saja'],
      answer: 0,
      explain: 'la memakai pengalamatan PC-relative (auipc untuk 20 bit atas delta + addi untuk 12 bit bawah).',
    },
    {
      type: 'mcq',
      prompt: 'Pada program golden P02-sum, alamat label `loop` adalah…',
      options: ['0x0040000C', '0x00400008', '0x00400010'],
      answer: 0,
      explain: 'Tiga instruksi li sebelumnya menempati 0x00400000, 0x00400004, dan 0x00400008, sehingga loop berada di 0x0040000C.',
    },
    {
      type: 'mcq',
      prompt: 'Jika segmen `.data` berisi `.byte 1` lalu `.word 5`, di alamat manakah word `5` ditempatkan?',
      options: ['0x10010004 (karena perataan 4 byte)', '0x10010001'],
      answer: 0,
      explain: '.word wajib rata kelipatan 4 byte, sehingga assembler menyisipkan 3 byte padding setelah .byte 1.',
    },
    {
      type: 'mcq',
      prompt: 'Error "Label `nowhere` belum didefinisikan" terdeteksi pada tahap…',
      options: ['Pass 2', 'Pass 1'],
      answer: 0,
      explain: 'Pass 1 baru mengumpulkan label yang ada; pencarian label yang hilang terjadi saat pass 2 meng-encode instruksi.',
    },
  ],
};
