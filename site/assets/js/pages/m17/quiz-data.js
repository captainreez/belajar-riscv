export const QUIZ_M17 = {
  'm17-s3-check': [
    {
      type: 'mcq',
      prompt: 'Cache berukuran 64 B dengan blok 16 B dan direct-mapped (1-way). Berapa bit yang dipakai untuk `index`?',
      options: ['2 bit (4 set)', '4 bit', '6 bit'],
      answer: 0,
      explain: 'Jumlah set = 64 / (16 × 1) = 4 set. Karena 4 = 2², maka index membutuhkan 2 bit.',
    },
  ],
  'm17-final': [
    {
      type: 'mcq',
      prompt: 'Mengakses `arr[i]` lalu `arr[i+1]` secara berurutan memanfaatkan prinsip…',
      options: ['Lokalitas spasial', 'Lokalitas temporal'],
      answer: 0,
      explain: 'Elemen yang berdekatan di memori ikut terbawa ke cache dalam satu blok yang sama (spasial).',
    },
    {
      type: 'mcq',
      prompt: 'Pada skenario C1 (direct-mapped 64 B), akses ke-5 (`0x0` setelah `0x40`) menghasilkan…',
      options: ['Miss conflict', 'Hit', 'Miss compulsory'],
      answer: 0,
      explain: 'Blok 0x0 pernah dimuat sebelumnya, tetapi terusir oleh 0x40 yang memetakan ke set 0 yang sama → conflict miss.',
    },
    {
      type: 'mcq',
      prompt: 'Cache 1 KiB (1024 B), blok 32 B, 2-way set-associative memiliki berapa set?',
      options: ['16 set', '32 set', '8 set'],
      answer: 0,
      explain: 'Jumlah set = 1024 / (32 × 2) = 1024 / 64 = 16 set.',
    },
    {
      type: 'mcq',
      prompt: 'Menaikkan asosiativitas (mis. dari direct-mapped ke 2-way) terutama mengurangi…',
      options: ['Conflict miss', 'Compulsory miss'],
      answer: 0,
      explain: 'Lebih banyak way per set mengurangi bentrokan antar alamat yang memiliki index sama.',
    },
    {
      type: 'mcq',
      prompt: 'Miss yang terjadi saat sebuah blok memori diakses untuk pertama kalinya disebut…',
      options: ['Compulsory miss (cold miss)', 'Capacity miss'],
      answer: 0,
      explain: 'Blok yang belum pernah masuk cache sebelumnya selalu memicu compulsory miss.',
    },
    {
      type: 'mcq',
      prompt: 'Kebijakan write-back menulis data ke memori utama ketika…',
      options: ['Blok yang bertanda dirty (D=1) dikeluarkan dari cache', 'Setiap kali instruksi store dijalankan'],
      answer: 0,
      explain: 'Write-back hanya memperbarui cache dan menandai D=1; penulisan ke memori ditunda hingga blok diganti.',
    },
    {
      type: 'mcq',
      prompt: 'Jika Hit Time = 1 siklus, Miss Rate = 10%, dan Miss Penalty = 50 siklus, berapakah AMAT?',
      options: ['6 siklus', '5,1 siklus', '51 siklus'],
      answer: 0,
      explain: 'AMAT = 1 + 0,10 × 50 = 1 + 5 = 6 siklus.',
    },
  ],
};
