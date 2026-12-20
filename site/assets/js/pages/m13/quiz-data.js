export const QUIZ_M13 = {
  'm13-s2-check': [
    {
      type: 'mcq',
      prompt: 'Saat debugging fungsi rekursif, nilai register apa yang paling penting diperiksa sebelum dan sesudah `call`?',
      options: ['sp (stack pointer) harus kembali sama', 't0 karena selalu dipertahankan'],
      answer: 0,
      explain: 'sp harus kembali ke nilai semula setelah fungsi selesai; t0 adalah caller-saved dan boleh berubah.',
    },
  ],
  'm13-final': [
    {
      type: 'mcq',
      prompt: 'Breakpoint pada simulator menghentikan eksekusi…',
      options: ['Sebelum instruksi di baris tersebut dijalankan', 'Sesudah instruksi di baris tersebut dijalankan'],
      answer: 0,
      explain: 'Breakpoint berhenti tepat saat PC mencapai baris target sebelum instruksi dieksekusi, sehingga kamu bisa melihat kondisi awal.',
    },
    {
      type: 'mcq',
      prompt: 'Status `end-of-text` pada simulator berarti…',
      options: ['PC melewati instruksi terakhir tanpa ecall exit (a7 = 10)', 'Terjadi error sintaks pada kode'],
      answer: 0,
      explain: 'Program mencapai akhir segmen .text tanpa memanggil ecall 10 untuk keluar secara eksplisit.',
    },
    {
      type: 'mcq',
      prompt: 'Tombol Mundur (Step Back) berguna untuk…',
      options: ['Melihat keadaan register & memori tepat sebelum instruksi terakhir', 'Menghapus kode dari editor'],
      answer: 0,
      explain: 'Riwayat eksekusi memungkinkan CPU membalikkan efek instruksi terakhir.',
    },
    {
      type: 'mcq',
      prompt: 'Jika program berhenti dengan pesan "Batas langkah tercapai", penyebab paling mungkin adalah…',
      options: ['Loop tak berujung', 'Kurang ruang memori .data'],
      answer: 0,
      explain: 'Simulator membatasi eksekusi per run (100.000 langkah) untuk mencegah infinite loop membekukan browser.',
    },
    {
      type: 'mcq',
      prompt: 'Untuk mencetak bilangan desimal di `a0` lewat `ecall`, register `a7` diisi…',
      options: ['1', '4'],
      answer: 0,
      explain: 'a7 = 1 mencetak integer di a0, sedangkan a7 = 4 mencetak string null-terminated di alamat a0.',
    },
    {
      type: 'mcq',
      prompt: 'Output untuk `li a0, 0xCAFE; li a7, 34; ecall` adalah…',
      options: ['0x0000cafe', '51966'],
      answer: 0,
      explain: 'Layanan ecall 34 mencetak nilai a0 dalam format heksadesimal 8 digit (0x0000cafe).',
    },
  ],
};
