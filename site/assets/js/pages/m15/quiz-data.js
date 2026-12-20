export const QUIZ_M15 = {
  'm15-s3-check': [
    {
      type: 'predict',
      prompt: 'Pada diagram pipeline PL1, di siklus ke-3 instruksi pertama berada pada tahap…',
      options: ['EX (Execute)', 'ID (Decode)', 'MEM (Memory)'],
      answer: 0,
      explain: 'Siklus 1 = IF, Siklus 2 = ID, Siklus 3 = EX.',
    },
  ],
  'm15-final': [
    {
      type: 'order',
      prompt: 'Urutkan 5 tahap pipeline RISC-V dari awal hingga selesai:',
      items: ['IF', 'ID', 'EX', 'MEM', 'WB'],
      answer: [0, 1, 2, 3, 4],
      explain: 'Instruction Fetch → Instruction Decode → Execute → Memory Access → Write Back.',
    },
    {
      type: 'mcq',
      prompt: '10 instruksi independen tanpa hazard di pipeline 5 tahap membutuhkan…',
      options: ['14 siklus', '50 siklus', '10 siklus'],
      answer: 0,
      explain: 'Rumus ideal n instruksi pada pipeline 5 tahap adalah n + 4 = 10 + 4 = 14 siklus.',
    },
    {
      type: 'mcq',
      prompt: 'Pipelining terutama meningkatkan…',
      options: ['Throughput (instruksi selesai per detik)', 'Latensi satu instruksi tunggal'],
      answer: 0,
      explain: 'Latensi satu instruksi sedikit bertambah karena overhead register, tetapi throughput meningkat drastis.',
    },
    {
      type: 'mcq',
      prompt: 'Periode clock prosesor pipeline ditentukan oleh…',
      options: ['Tahap terlama + overhead register pipeline', 'Jumlah seluruh delay semua tahap'],
      answer: 0,
      explain: 'Setiap tahap harus selesai dalam satu siklus clock yang sama, dibatasi oleh tahap paling lambat.',
    },
    {
      type: 'mcq',
      prompt: 'Register pipeline yang terletak di antara tahap EX dan MEM bernama…',
      options: ['EX/MEM', 'MEM/WB'],
      answer: 0,
      explain: 'Register pipeline dinamai menurut dua tahap yang dipisahkannya: EX/MEM.',
    },
    {
      type: 'mcq',
      prompt: 'Tahap manakah yang membaca isi Register File (rs1 dan rs2)?',
      options: ['ID', 'EX', 'WB'],
      answer: 0,
      explain: 'Instruction Decode (ID) mendekode instruksi sekaligus membaca rs1 dan rs2 dari Register File.',
    },
    {
      type: 'mcq',
      prompt: 'Mengapa speedup nyata pipeline 5 tahap biasanya < 5×?',
      options: ['Tahap tidak seimbang, overhead register, dan adanya hazard', 'Karena ALU menjadi lebih lambat'],
      answer: 0,
      explain: 'Ketidakseimbangan delay antar tahap, overhead flip-flop, serta stall/flush akibat hazard mengurangi speedup ideal.',
    },
  ],
};
