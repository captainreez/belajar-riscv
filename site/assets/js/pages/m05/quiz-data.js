export const QUIZ_M05 = {
  'm05-s4-check': [
    {
      type: 'mcq',
      prompt: 'Varian ISA RISC-V yang disimulasikan di seluruh situs RISC-V Visual Lab ini adalah…',
      options: ['RV64GC', 'RV32IM', 'RV32E'],
      answer: 1,
      explain: 'Situs ini memfokuskan simulasi pada RV32IM: 40 instruksi dasar RV32I 32-bit ditambah 8 instruksi ekstensi M (mul/div/rem).',
    },
  ],
  'm05-final': [
    {
      type: 'multi',
      prompt: 'Pilih aspek yang didefinisikan oleh sebuah kontrak ISA:',
      options: ['Daftar instruksi yang didukung', 'Jumlah register arsitektural', 'Ukuran cache L1 pada chip tertentu', 'Encoding biner tiap instruksi'],
      answers: [0, 1, 3],
      explain: 'ISA menetapkan daftar instruksi, register, model memori, dan encoding biner. Ukuran cache L1 termasuk detail mikroarsitektur implementasi.',
    },
    {
      type: 'mcq',
      prompt: 'Berapa panjang setiap instruksi RV32I tanpa ekstensi terkompresi C?',
      options: ['2 byte', '4 byte', 'Bervariasi 1–15 byte'],
      answer: 1,
      explain: 'Tanpa ekstensi C, seluruh instruksi RISC-V RV32IM memiliki panjang tetap 32 bit (4 byte).',
    },
    {
      type: 'mcq',
      prompt: 'Apa arti nama varian RV64GC?',
      options: ['64-bit, basis I + M + A + F + D + Zicsr + Zifencei + C', 'Hanya 64 register tanpa ekstensi', '32-bit dengan GPU dan Cache'],
      answer: 0,
      explain: 'Huruf G menyingkat IMAFD + Zicsr + Zifencei, lalu C menambah instruksi terkompresi 16-bit pada arsitektur 64-bit.',
    },
    {
      type: 'mcq',
      prompt: 'Di RISC-V, bagaimana operasi ALU memproses nilai yang berada di memori utama?',
      options: ['Langsung dijumlahkan di memori dalam satu instruksi', 'Dimuat dengan load ke register, dihitung, lalu disimpan dengan store', 'Memakai pointer CISC tanpa register'],
      answer: 1,
      explain: 'RISC-V menganut arsitektur load-store: hanya instruksi load dan store yang mengakses memori, sementara ALU bekerja pada register.',
    },
    {
      type: 'mcq',
      prompt: 'Berapa jumlah instruksi unik dalam basis dasar RV32I?',
      options: ['32 instruksi', '40 instruksi', '48 instruksi'],
      answer: 1,
      explain: 'Basis RV32I berisi tepat 40 instruksi unik; ekstensi M menambah 8 instruksi sehingga simulator RV32IM memiliki total 48 instruksi.',
    },
    {
      type: 'mcq',
      prompt: 'Apa maksud sifat "terbuka" pada ISA RISC-V?',
      options: ['Semua chip RISC-V dijual gratis', 'Spesifikasi ISA boleh diimplementasikan siapa pun tanpa royalti', 'Tidak ada kode sumber terbuka di ekosistemnya'],
      answer: 1,
      explain: 'Spesifikasi RISC-V bersifat terbuka dan bebas royalti; implementasi chip nyatanya sendiri boleh bersifat open-source maupun komersial tertutup.',
    },
  ],
};
