export const QUIZ_M03 = {
  'm03-s2-check': [
    {
      type: 'predict',
      prompt: 'Masukan D diubah 0 → 1 → 0 di antara dua tepi naik clock. Apa nilai Q setelah tepi naik berikutnya?',
      options: ['0 (mengikuti nilai D tepat saat tepi naik)', '1 (karena D sempat bernilai 1 di tengah siklus)'],
      answer: 0,
      explain: 'D flip-flop hanya mencuplik nilai D tepat pada saat tepi naik clock. Karena saat tepi naik tiba D bernilai 0, maka Q menjadi 0.',
    },
  ],
  'm03-s4-check': [
    {
      type: 'mcq',
      prompt: 'Jika total delay jalur kritis adalah 500 ps (overhead diabaikan), berapa frekuensi clock maksimumnya?',
      options: ['500 MHz', '2 GHz', '5 GHz'],
      answer: 1,
      explain: 'f_maks = 1 / T = 1 / (500 × 10⁻¹² s) = 2 × 10⁹ Hz = 2 GHz.',
    },
  ],
  'm03-final': [
    {
      type: 'mcq',
      prompt: 'Rangkaian sekuensial berbeda dari rangkaian kombinasional karena…',
      options: ['Selalu memakai lebih banyak gerbang', 'Memiliki keadaan/memori', 'Tidak membutuhkan sinyal clock'],
      answer: 1,
      explain: 'Rangkaian sekuensial memiliki elemen penyimpan (keadaan), sehingga keluarannya bergantung pada input saat ini dan keadaan sebelumnya.',
    },
    {
      type: 'mcq',
      prompt: 'Pada D flip-flop pemicu tepi naik, keluaran Q berubah…',
      options: ['Setiap kali masukan D berubah', 'Selama sinyal clock berada di level 1', 'Hanya saat clock bertransisi 0 → 1'],
      answer: 2,
      explain: 'Flip-flop pemicu tepi naik (rising-edge triggered) hanya menyalin D ke Q saat tepi naik clock (0 → 1).',
    },
    {
      type: 'mcq',
      prompt: 'Jika register diberi tepi naik clock saat sinyal WE = 0, register tersebut…',
      options: ['Tetap menyimpan nilai lama', 'Otomatis ter-reset menjadi 0', 'Memuat nilai baru dari D'],
      answer: 0,
      explain: 'Ketika Write Enable (WE) bernilai 0, tepi clock diabaikan sehingga nilai Q yang tersimpan dipertahankan.',
    },
    {
      type: 'mcq',
      prompt: 'Frekuensi clock 1 GHz setara dengan periode…',
      options: ['1 µs', '1 ns (1000 ps)', '1 ps'],
      answer: 1,
      explain: '1 GHz = 10⁹ siklus per detik, sehingga T = 1 / 10⁹ s = 1 nanodetik (1000 pikodetik).',
    },
    {
      type: 'mcq',
      prompt: 'Jika periode clock dibuat lebih pendek daripada delay jalur kritis…',
      options: ['CPU berjalan dua kali lebih cepat tanpa masalah', 'Clock otomatis berhenti menunggu', 'Register bisa menangkap nilai yang belum benar'],
      answer: 2,
      explain: 'Pelanggaran timing membuat sinyal dari jalur kritis belum stabil sebelum setup time register tujuan, sehingga data salah tersimpan.',
    },
    {
      type: 'order',
      prompt: 'Urutkan tahapan waktu dalam satu siklus jalur kritis register-ke-register:',
      items: ['clk→Q', 'logika kombinasional', 'setup'],
      explain: 'Setelah tepi naik clock, keluaran register asal muncul setelah clk→Q, melewati logika kombinasional, lalu harus stabil sebelum waktu setup register tujuan.',
    },
  ],
};
