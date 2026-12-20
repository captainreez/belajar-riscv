export const QUIZ_M16 = {
  'm16-s2-check': [
    {
      type: 'predict',
      prompt: 'Instruksi `lw t0, 0(s0)` diikuti langsung oleh `add t1, t0, t0` dengan forwarding ON. Berapa siklus stall yang terjadi?',
      options: ['1 siklus stall', '0 siklus stall', '2 siklus stall'],
      answer: 0,
      explain: 'Data lw baru tersedia di akhir tahap MEM, sedangkan add membutuhkannya di awal EX — sehingga tetap butuh 1 siklus stall.',
    },
  ],
  'm16-final': [
    {
      type: 'mcq',
      prompt: '`add t1, t0, t0` tepat setelah `addi t0, zero, 5` dengan forwarding OFF mengalami…',
      options: ['2 siklus stall', '1 siklus stall', '0 siklus stall'],
      answer: 0,
      explain: 'Tanpa forwarding, consumer harus menunggu hasil ditulis ke Register File pada tahap WB.',
    },
    {
      type: 'mcq',
      prompt: 'Pasangan instruksi yang sama (`addi` lalu `add`) dengan forwarding ON mengalami…',
      options: ['0 siklus stall', '1 siklus stall'],
      answer: 0,
      explain: 'Hasil ALU sudah siap di akhir EX dan langsung diteruskan (forward) ke input ALU instruksi berikutnya.',
    },
    {
      type: 'mcq',
      prompt: 'Load-use hazard (`lw` langsung diikuti pemakainya) dengan forwarding ON mengalami…',
      options: ['1 siklus stall', '0 siklus stall', '2 siklus stall'],
      answer: 0,
      explain: 'Data dari Memori Data baru tersedia setelah tahap MEM, sehingga forwarding dari MEM/WB ke EX tetap menyisakan 1 stall.',
    },
    {
      type: 'mcq',
      prompt: 'Pada model pipeline ini, branch yang diambil membuang berapa instruksi?',
      options: ['2 instruksi', '1 instruksi', '3 instruksi'],
      answer: 0,
      explain: 'Branch baru diputuskan di tahap EX, sehingga dua instruksi di IF dan ID terlanjur masuk dan harus di-flush.',
    },
    {
      type: 'mcq',
      prompt: 'Mengapa menjadwal ulang PL5 menjadi PL6 mengurangi jumlah siklus dari 14 menjadi 12?',
      options: ['lw t3 dipindah ke atas sehingga celah load-use terisi instruksi independen', 'Mengurangi jumlah instruksi'],
      answer: 0,
      explain: 'Jumlah instruksi tetap sama, tetapi celah stall load-use terisi oleh pekerjaan berguna.',
    },
    {
      type: 'mcq',
      prompt: 'Pola cabang bergantian T, N, T, N, … paling buruk untuk…',
      options: ['Prediktor 1-bit (salah terus tiap langkah)', 'Prediktor 2-bit'],
      answer: 0,
      explain: 'Prediktor 1-bit langsung membalik prediksi setelah 1 kesalahan, sehingga pada pola T,N,T,N salah di hampir setiap cabang.',
    },
    {
      type: 'mcq',
      prompt: 'Hazard WAR (Write-After-Read) pada pipeline in-order 5 tahap ini…',
      options: ['Tidak menimbulkan masalah', 'Selalu menyebabkan stall'],
      answer: 0,
      explain: 'Semua pembacaan register terjadi di tahap ID dan penulisan di tahap WB secara berurutan, sehingga instruksi lebih muda tidak pernah menulis sebelum yang lebih tua membaca.',
    },
    {
      type: 'mcq',
      prompt: 'Program 10 instruksi memiliki 3 siklus stall dan 2 branch diambil (bukan instruksi terakhir). Total siklusnya adalah…',
      options: ['21 (10 + 4 + 3 + 4)', '17', '19'],
      answer: 0,
      explain: 'Dasar n + 4 = 14 siklus, ditambah 3 stall dan 2 × 2 = 4 flush → total 21 siklus.',
    },
  ],
};
