export const QUIZ_M01 = {
  'm01-s1-check': [
    {
      type: 'bits',
      prompt: 'Nyalakan bit pada deretan 8-bit untuk membentuk nilai 0x2A (desimal 42):',
      width: 8,
      target: 0x2A,
      explain: '42 = 32 + 8 + 2 = 2^5 + 2^3 + 2^1, sehingga pola bitnya 0010 1010 (0x2A).',
    },
  ],
  'm01-s3-check': [
    {
      type: 'mcq',
      prompt: 'Bagaimana representasi −1 dalam 8-bit two’s complement?',
      options: ['0xFF', '0x81', '0x80', '0x01'],
      answer: 0,
      explain: 'Balik semua bit dari 1 (0000 0001 → 1111 1110) lalu tambah 1 → 1111 1111 = 0xFF.',
    },
  ],
  'm01-s6-check': [
    {
      type: 'hotspot',
      prompt: 'Word 0xCAFEBABE disimpan secara little-endian mulai alamat 0x1000. Byte mana yang berada di alamat terendah 0x1000?',
      regions: [
        { id: 'CA', label: '0xCA' },
        { id: 'FE', label: '0xFE' },
        { id: 'BA', label: '0xBA' },
        { id: 'BE', label: '0xBE' },
      ],
      answer: 'BE',
      explain: 'Pada little-endian, byte paling kecil (LSB = 0xBE) diletakkan di alamat terendah (0x1000).',
    },
  ],
  'm01-final': [
    {
      type: 'mcq',
      prompt: 'Berapa nilai desimal dari bilangan heksadesimal 0x2A?',
      options: ['40', '42', '32', '52'],
      answer: 1,
      explain: '2 × 16 + 10 (A) = 32 + 10 = 42.',
    },
    {
      type: 'bits',
      prompt: 'Susun 8 bit two’s complement untuk bilangan −2 (target 0xFE):',
      width: 8,
      target: 0xFE,
      explain: '2 = 0000 0010 → balik semua bit (1111 1101) + 1 = 1111 1110 = 0xFE.',
    },
    {
      type: 'mcq',
      prompt: 'Apa hasil sign-extension nilai 12-bit 0x800 menjadi 32-bit?',
      options: ['0x00000800', '0xFFFFF800', '0x80000000', '0xFFFF0800'],
      answer: 1,
      explain: 'Bit tanda (bit 11) pada 0x800 bernilai 1, sehingga 20 bit atas diisi 1 → 0xFFFFF800 (−2048).',
    },
    {
      type: 'mcq',
      prompt: 'Berapa rentang nilai bilangan 8-bit bertanda (two’s complement)?',
      options: ['0…255', '−128…127', '−127…127', '−256…255'],
      answer: 1,
      explain: 'Untuk n = 8 bit, rentang two’s complement adalah −2^7 sampai 2^7 − 1, yaitu −128…127.',
    },
    {
      type: 'mcq',
      prompt: 'Pada penjumlahan 8-bit 0x80 + 0x80, bagaimana status flag Carry (C) dan Overflow (V)?',
      options: ['C = 1, V = 1', 'C = 0, V = 1', 'C = 1, V = 0', 'C = 0, V = 0'],
      answer: 0,
      explain: 'Hasilnya 0x00 (ada carry keluar → C = 1). Dua bilangan negatif (−128 + −128) menghasilkan 0 (positif) → V = 1.',
    },
    {
      type: 'mcq',
      prompt: 'Word 0xCAFEBABE disimpan di alamat 0x2000 secara little-endian. Byte apa yang tersimpan di alamat 0x2003?',
      options: ['0xCA', '0xBE', '0xBA', '0xFE'],
      answer: 0,
      explain: 'Urutan alamat little-endian: 0x2000=BE, 0x2001=BA, 0x2002=FE, 0x2003=CA.',
    },
    {
      type: 'match',
      prompt: 'Pasangkan konsep berikut dengan pasangan yang tepat:',
      pairs: [
        ['lb', 'Sign extension'],
        ['lbu', 'Zero extension'],
        ['Immediate addi', 'Sign extension'],
        ['1 digit heks', '4 bit'],
      ],
      explain: 'Instruksi bertanda (lb, lh, addi) menyalin bit tanda (sign extension), sedangkan lbu/lhu mengisi nol (zero extension), dan 1 digit heks mewakili 4 bit.',
    },
    {
      type: 'mcq',
      prompt: 'Satu word 32-bit setara dengan berapa digit heksadesimal?',
      options: ['4 digit', '8 digit', '16 digit', '32 digit'],
      answer: 1,
      explain: 'Karena 1 digit heksadesimal = 4 bit, maka 32 / 4 = 8 digit heksadesimal.',
    },
  ],
};
