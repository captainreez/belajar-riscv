export const QUIZ_M06 = {
  'm06-s2-check': [
    {
      type: 'match',
      prompt: 'Pasangkan nama ABI register berikut dengan perannya:',
      pairs: [
        ['a0', 'Argumen & nilai kembali'],
        ['sp', 'Stack pointer'],
        ['ra', 'Alamat kembali (return address)'],
        ['t0', 'Register sementara (temporary)'],
      ],
      explain: 'a0–a7 membawa argumen dan nilai kembali, sp menunjuk puncak stack, ra menyimpan alamat kembali dari jal, dan t0–t6 adalah register sementara.',
    },
  ],
  'm06-final': [
    {
      type: 'mcq',
      prompt: 'Setelah menjalankan `addi x0, x0, 5`, berapa nilai register x0?',
      options: ['5', '0'],
      answer: 1,
      explain: 'Register x0 terhubung permanen (hardwired) ke nol, sehingga segala penulisan ke x0 diabaikan.',
    },
    {
      type: 'mcq',
      prompt: 'Register ABI manakah yang digunakan untuk argumen pertama dan nilai kembali fungsi?',
      options: ['s0', 'a0', 't0', 'ra'],
      answer: 1,
      explain: 'Register a0 (x10) memegang argumen pertama dan sekaligus nilai kembali utama fungsi.',
    },
    {
      type: 'multi',
      prompt: 'Pilih seluruh register yang termasuk callee-saved (harus utuh saat fungsi kembali):',
      options: ['sp', 't0', 's0', 'a0', 's11'],
      answers: [0, 2, 4],
      explain: 'sp dan s0–s11 adalah callee-saved; t* dan a* (serta ra) termasuk caller-saved.',
    },
    {
      type: 'mcq',
      prompt: 'Mengapa setiap field alamat register pada instruksi RISC-V berukuran 5 bit?',
      options: ['Karena instruksi berukuran 32 bit', 'Karena 2⁵ = 32 register dapat dialamati oleh 5 bit'],
      answer: 1,
      explain: 'Dengan 5 bit biner (00000 sampai 11111), CPU dapat mengalamati tepat 2⁵ = 32 register (x0–x31).',
    },
    {
      type: 'mcq',
      prompt: 'Setelah memanggil suatu fungsi lain, register manakah yang nilainya dijamin masih utuh?',
      options: ['t1', 's1', 'a1'],
      answer: 1,
      explain: 's1 adalah callee-saved, sehingga fungsi yang dipanggil wajib memulihkan nilainya sebelum kembali.',
    },
    {
      type: 'mcq',
      prompt: 'Pseudo-instruksi `mv a0, t0` diterjemahkan oleh assembler menjadi…',
      options: ['add a0, t0, t0', 'addi a0, t0, 0'],
      answer: 1,
      explain: 'mv rd, rs diekspansi menjadi addi rd, rs, 0 karena menambah nol menyalin nilai rs ke rd.',
    },
    {
      type: 'mcq',
      prompt: 'Apa nama alias lain bagi register s0 (x8)?',
      options: ['sp (stack pointer)', 'fp (frame pointer)'],
      answer: 1,
      explain: 'Register x8 memiliki nama ABI s0 dan juga alias fp (frame pointer).',
    },
  ],
};
