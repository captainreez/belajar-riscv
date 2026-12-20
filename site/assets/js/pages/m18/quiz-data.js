export const QUIZ_M18 = {
  'm18-s4-check': [
    {
      type: 'mcq',
      prompt: 'Jika fraksi yang dapat dipercepat adalah `f = 0,5` dan dipercepat hingga tak terhingga (`s = ∞`), berapakah speedup maksimum menurut Hukum Amdahl?',
      options: ['2×', '∞', '1,5×'],
      answer: 0,
      explain: 'Speedup = 1 / ((1 − 0,5) + 0) = 1 / 0,5 = 2×.',
    },
  ],
  'm18-final': [
    {
      type: 'mcq',
      prompt: 'Program memiliki IC = 2×10⁹, CPI = 2, dan frekuensi clock f = 4 GHz. Berapakah CPU time-nya?',
      options: ['1 s', '0,25 s', '4 s'],
      answer: 0,
      explain: 'CPU Time = (2×10⁹ × 2) / (4×10⁹) = 4×10⁹ / 4×10⁹ = 1 detik.',
    },
    {
      type: 'mcq',
      prompt: 'Mengganti bubble sort dengan algoritma merge sort terutama mengurangi…',
      options: ['IC (Instruction Count)', 'Periode clock (T)'],
      answer: 0,
      explain: 'Algoritma yang lebih efisien mengeksekusi jauh lebih sedikit instruksi (IC turun drastis).',
    },
    {
      type: 'mcq',
      prompt: 'Sebuah program terdiri atas 60% instruksi CPI = 1 dan 40% instruksi CPI = 3. Berapakah CPI rata-ratanya?',
      options: ['1,8', '2,0', '2,2'],
      answer: 0,
      explain: 'CPI = 0,6 × 1 + 0,4 × 3 = 0,6 + 1,2 = 1,8.',
    },
    {
      type: 'mcq',
      prompt: '90% bagian program (f = 0,9) dipercepat 10×. Speedup totalnya sekitar…',
      options: ['5,26×', '9×', '10×'],
      answer: 0,
      explain: 'Speedup = 1 / (0,1 + 0,9 / 10) = 1 / 0,19 ≈ 5,26×.',
    },
    {
      type: 'mcq',
      prompt: 'Mengapa pipeline tanpa forwarding pada rantai RAW (PL2) bisa nyaris tidak lebih cepat dari single-cycle?',
      options: ['Banyak stall menaikkan CPI secara drastis', 'Periode clock T menjadi lebih besar'],
      answer: 0,
      explain: '17 siklus untuk 5 instruksi (CPI = 3,4) dikali 220 ps = 3740 ps, hampir sama dengan 5 × 750 = 3750 ps.',
    },
    {
      type: 'mcq',
      prompt: 'Mengapa metrik MIPS (Million Instructions Per Second) sering menyesatkan untuk membandingkan dua ISA berbeda?',
      options: ['MIPS mengabaikan jumlah total instruksi (IC) yang dibutuhkan program', 'MIPS selalu akurat di semua program'],
      answer: 0,
      explain: 'ISA dengan instruksi sederhana bisa punya MIPS tinggi tetapi butuh IC jauh lebih besar sehingga waktu eksekusi total tidak lebih cepat.',
    },
  ],
};
