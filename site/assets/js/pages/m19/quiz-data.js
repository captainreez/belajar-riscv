export const QUIZ_M19 = {
  'm19-s3-check': [
    {
      type: 'mcq',
      prompt: 'Mengapa trap handler menambah `mepc += 4` sebelum menjalankan `mret` setelah melayani `ecall`?',
      options: ['Agar eksekusi lanjut ke instruksi setelah ecall, bukan mengulang ecall terus-menerus', 'Agar PC melompat ke alamat 0x00400000'],
      answer: 0,
      explain: 'mepc menyimpan alamat instruksi ecall itu sendiri; menambah 4 mengarahkan kembalinya ke instruksi berikutnya.',
    },
  ],
  'm19-final': [
    {
      type: 'mcq',
      prompt: 'Instruksi 16-bit RISC-V yang memadatkan ukuran kode berasal dari ekstensi…',
      options: ['C (Compressed)', 'V (Vector)', 'M (Multiply)'],
      answer: 0,
      explain: 'Ekstensi C menyediakan instruksi 16-bit (bit [1:0] != 11) untuk instruksi yang paling sering dipakai.',
    },
    {
      type: 'mcq',
      prompt: 'Setelah terjadi trap, alamat instruksi penyebab trap disimpan di CSR…',
      options: ['mepc', 'mtvec', 'ra'],
      answer: 0,
      explain: 'mepc (Machine Exception Program Counter) menyimpan PC saat trap; mtvec menyimpan alamat handler.',
    },
    {
      type: 'mcq',
      prompt: 'Instruksi `mret` digunakan untuk…',
      options: ['Kembali dari handler trap mode Machine ke mode sebelumnya', 'Memanggil sistem operasi'],
      answer: 0,
      explain: 'mret memulihkan privilege dan melompat ke alamat di mepc.',
    },
    {
      type: 'mcq',
      prompt: 'Ekstensi RISC-V yang menyediakan operasi atomik untuk sinkronisasi multicore adalah…',
      options: ['A (Atomic)', 'F (Single-precision Float)'],
      answer: 0,
      explain: 'Ekstensi A menyediakan amoadd.w, lr.w, dan sc.w untuk akses memori atomik.',
    },
    {
      type: 'mcq',
      prompt: 'Dengan ukuran halaman (page) 4 KiB, berapakah jumlah bit offset halaman?',
      options: ['12 bit', '4 bit', '20 bit'],
      answer: 0,
      explain: '4 KiB = 4096 = 2¹² byte, sehingga offset halaman membutuhkan 12 bit (3 digit heks).',
    },
    {
      type: 'mcq',
      prompt: 'Ekstensi Vektor (V) mempercepat pemrosesan data dengan…',
      options: ['Memproses banyak elemen data sekaligus dalam satu instruksi', 'Menaikkan frekuensi clock dua kali lipat'],
      answer: 0,
      explain: 'Instruksi vektor (SIMD) mengolah seluruh vektor elemen secara paralel tanpa bergantung panjang vektor tetap.',
    },
  ],
};
