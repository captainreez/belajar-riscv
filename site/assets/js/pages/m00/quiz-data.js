export const QUIZ_M00 = {
  'm00-s1-check': [
    {
      type: 'order',
      prompt: 'Urutkan empat lapisan berikut dari paling abstrak (atas) ke paling konkret (bawah):',
      items: ['Aplikasi / C', 'Assembly RISC-V', 'Machine code', 'Transistor'],
      explain: 'Kode C diterjemahkan menjadi assembly, lalu dirakit ke machine code biner, dan akhirnya dijalankan oleh saklar transistor.',
    },
  ],
  'm00-s3-check': [
    {
      type: 'predict',
      prompt: 'Program memuat t0 = 5, t1 = 7, lalu menjalankan add t2, t0, t1. Setelah instruksi ketiga selesai, berapa nilai t2?',
      options: ['5', '7', '12', '0'],
      answer: 2,
      explain: 'Instruksi add t2, t0, t1 menjumlahkan isi t0 (5) dan t1 (7), sehingga t2 bernilai 12.',
    },
  ],
  'm00-final': [
    {
      type: 'mcq',
      prompt: 'Lapisan yang menjadi kontrak antara perangkat lunak (software) dan perangkat keras (hardware) adalah…',
      options: ['Mikroarsitektur', 'ISA', 'Transistor', 'Sistem operasi'],
      answer: 1,
      explain: 'ISA mendefinisikan daftar instruksi, register, dan perilakunya; banyak mikroarsitektur berbeda bisa mewujudkan ISA yang sama.',
    },
    {
      type: 'mcq',
      prompt: 'Pada konsep stored-program, instruksi disimpan…',
      options: ['Di dalam ALU', 'Di memori, bersama data', 'Di register PC saja', 'Di layar I/O'],
      answer: 1,
      explain: 'Instruksi dan data sama-sama tinggal di memori sebagai bit; CPU mengambil instruksi dari alamat yang ditunjuk PC.',
    },
    {
      type: 'order',
      prompt: 'Urutkan keempat langkah dalam satu siklus instruksi CPU:',
      items: ['Fetch', 'Decode', 'Execute', 'Update PC'],
      explain: 'CPU mengambil instruksi (Fetch), menerjemahkan bitnya (Decode), menjalankannya (Execute), lalu memperbarui PC.',
    },
    {
      type: 'mcq',
      prompt: 'Isi register PC (Program Counter) adalah…',
      options: [
        'Hasil operasi ALU terakhir',
        'Alamat instruksi yang sedang atau akan diambil',
        'Jumlah seluruh instruksi program',
        'Data angka dari memori',
      ],
      answer: 1,
      explain: 'PC menunjuk alamat instruksi; setelah instruksi biasa selesai, PC bertambah 4 byte.',
    },
    {
      type: 'mcq',
      prompt: 'Word 0x006283B3 yang tersimpan di memori adalah…',
      options: [
        'Pasti instruksi selamanya',
        'Pasti angka biasa',
        'Bisa dibaca sebagai instruksi atau data, tergantung cara CPU membacanya',
      ],
      answer: 2,
      explain: 'Memori hanya menyimpan deretan bit. Jika diambil lewat PC ia ditafsirkan sebagai add t2, t0, t1; jika dibaca lw ia menjadi bilangan 6.456.243.',
    },
    {
      type: 'mcq',
      prompt: 'Dua chip dengan ISA yang sama menjalankan program yang sama. Pernyataan yang benar adalah…',
      options: [
        'Hasil register akhirnya pasti berbeda',
        'Hasil akhirnya sama, tetapi waktu eksekusinya bisa berbeda',
        'Waktu eksekusinya pasti sama persis',
      ],
      answer: 1,
      explain: 'Itulah guna kontrak ISA: hasil program dijamin sama walaupun rancangan mikroarsitektur dan kecepatannya berbeda.',
    },
  ],
};
