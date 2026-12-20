export const QUIZ_M02 = {
  'm02-s3-check': [
    {
      type: 'mcq',
      prompt: 'Sebuah full adder diberi masukan A = 1, B = 1, dan Cin = 0. Apa keluarannya?',
      options: ['Sum = 0, Cout = 1', 'Sum = 1, Cout = 1', 'Sum = 1, Cout = 0', 'Sum = 0, Cout = 0'],
      answer: 0,
      explain: '1 + 1 + 0 = 2 (biner 10), sehingga bit jumlah Sum = 0 dan carry keluar Cout = 1.',
    },
  ],
  'm02-final': [
    {
      type: 'match',
      prompt: 'Pasangkan gerbang logika berikut dengan aturan keluarannya:',
      pairs: [
        ['AND', '1 hanya jika semua input 1'],
        ['OR', '1 jika minimal satu input 1'],
        ['XOR', '1 jika jumlah input 1 ganjil'],
        ['NAND', '0 hanya jika semua input 1'],
      ],
      explain: 'AND menuntut semua input 1; OR cukup salah satu; XOR bernilai 1 bila input berbeda; NAND adalah kebalikan AND.',
    },
    {
      type: 'mcq',
      prompt: 'Output gerbang XOR bernilai 1 jika…',
      options: ['Jumlah input bernilai 1 ganjil', 'Semua input bernilai 1', 'Semua input bernilai 0'],
      answer: 0,
      explain: 'XOR (Exclusive OR) menghasilkan 1 ketika kedua input berbeda (jumlah angka 1 ganjil).',
    },
    {
      type: 'mcq',
      prompt: 'Pada full adder dengan A = 1, B = 1, Cin = 1, berapa nilai (Sum, Cout)?',
      options: ['Sum = 1, Cout = 1', 'Sum = 0, Cout = 1', 'Sum = 1, Cout = 0'],
      answer: 0,
      explain: '1 + 1 + 1 = 3 (biner 11): Sum = 1 dan Cout = 1.',
    },
    {
      type: 'mcq',
      prompt: 'Mengapa ripple-carry adder 32-bit lebih lambat daripada 8-bit?',
      options: [
        'Carry harus merambat melewati lebih banyak tahap full adder',
        'Gerbang logikanya memakai jenis berbeda',
        'Adder 32-bit harus membaca memori utama',
      ],
      answer: 0,
      explain: 'Pada ripple-carry adder, setiap tingkat full adder menunggu carry dari tingkat di kanannya.',
    },
    {
      type: 'mcq',
      prompt: 'Multiplexer 4:1 membutuhkan berapa bit sinyal select?',
      options: ['1 bit', '2 bit', '4 bit'],
      answer: 1,
      explain: 'Karena 2^2 = 4 pilihan, diperlukan tepat 2 bit sinyal select (00, 01, 10, 11).',
    },
    {
      type: 'mcq',
      prompt: 'Di dalam prosesor RISC-V, decoder 5→32 dipakai untuk…',
      options: [
        'Memilih satu dari 32 register',
        'Menjumlahkan dua bilangan 32-bit',
        'Menyimpan data permanen',
      ],
      answer: 0,
      explain: 'Nomor register 5-bit (0..31) diterjemahkan oleh decoder 5→32 menjadi satu jalur aktif (one-hot) untuk memilih register.',
    },
    {
      type: 'predict',
      prompt: 'Pada ripple-carry adder 8-bit, kita menjumlahkan 0x0F + 0x01. Bit tertinggi yang menerima carry masuk = 1 adalah…',
      options: ['Bit 0', 'Bit 3', 'Bit 4', 'Bit 7'],
      answer: 2,
      explain: '0x0F = 0000 1111 + 0000 0001: carry merambat keluar dari bit 0, 1, 2, dan 3, berhenti setelah masuk ke bit 4 (hasil 0x10).',
    },
  ],
};
