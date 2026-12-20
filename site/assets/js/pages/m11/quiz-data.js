export const QUIZ_M11 = {
  'm11-s2-check': [
    {
      type: 'mcq',
      prompt: 'Menurut konvensi pemanggilan RISC-V (ABI), nilai kembali fungsi diletakkan di register…',
      options: ['a0 (dan a1 jika 64-bit)', 'ra', 's0'],
      answer: 0,
      explain: 'a0 (x10) adalah register standar untuk nilai kembali fungsi; ra menyimpan alamat kembali dan s0 adalah callee-saved.',
    },
  ],
  'm11-s4-check': [
    {
      type: 'predict',
      prompt: 'Saat `fact(1)` baru dimulai pada eksekusi `fact(5)`, berapa frame yang berada di stack?',
      options: ['5 frame (fact(5) sampai fact(1))', '1 frame saja', '4 frame'],
      answer: 0,
      explain: 'fact(5), fact(4), fact(3), fact(2), dan fact(1) masing-masing mengalokasikan 1 frame 16 byte, total 5 frame (80 byte).',
    },
  ],
  'm11-final': [
    {
      type: 'mcq',
      prompt: '`call f` menyimpan alamat kembali di register…',
      options: ['ra (x1)', 'sp (x2)', 'a0 (x10)'],
      answer: 0,
      explain: 'call adalah pseudo-instruksi untuk jal ra, f yang menyimpan PC + 4 di ra (x1).',
    },
    {
      type: 'mcq',
      prompt: 'Fungsi non-leaf wajib menyimpan register apa di stack sebelum memanggil fungsi lain?',
      options: ['ra', 'a0 tanpa terkecuali', 't0'],
      answer: 0,
      explain: 'Pemanggilan fungsi lain akan menimpa register ra, sehingga fungsi non-leaf wajib menyimpan ra terlebih dahulu.',
    },
    {
      type: 'mcq',
      prompt: 'Prolog yang benar untuk mengalokasikan stack frame 16 byte dimulai dengan…',
      options: ['addi sp, sp, -16', 'addi sp, sp, 16'],
      answer: 0,
      explain: 'Stack RISC-V tumbuh ke arah alamat lebih kecil, sehingga alokasi mengurangi sp sebesar 16.',
    },
    {
      type: 'mcq',
      prompt: 'Register yang harus dipulihkan fungsi sebelum kembali ke pemanggil adalah…',
      options: ['s0–s11 dan sp', 't0–t6', 'a0–a7'],
      answer: 0,
      explain: 'Register s* dan sp bersifat callee-saved; t* dan a* boleh diubah oleh fungsi yang dipanggil.',
    },
    {
      type: 'mcq',
      prompt: 'Pada `fact(5)` rekursif, jumlah stack frame maksimum secara bersamaan adalah…',
      options: ['5', '1', '120'],
      answer: 0,
      explain: 'Kedalaman rekursi dari n = 5 turun ke n = 1 adalah 5 pemanggilan aktif sekaligus.',
    },
    {
      type: 'mcq',
      prompt: 'Setelah semua fungsi kembali ke `main`, nilai `sp` harus…',
      options: ['Sama dengan nilai sp sebelum call', 'Lebih kecil 16 byte'],
      answer: 0,
      explain: 'Setiap alokasi di prolog harus dibatalkan di epilog agar stack pointer tidak bocor.',
    },
    {
      type: 'order',
      prompt: 'Urutkan langkah epilog fungsi dari awal hingga kembali ke pemanggil:',
      items: ['lw s0, 8(sp)', 'lw ra, 12(sp)', 'addi sp, sp, 16', 'ret'],
      answer: [0, 1, 2, 3],
      explain: 'Pulihkan s0 dan ra terlebih dahulu selagi sp masih menunjuk frame, baru naikkan sp + 16 dan jalankan ret.',
    },
  ],
};
