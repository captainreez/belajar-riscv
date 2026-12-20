export const QUIZ_M14 = {
  'm14-s2-check': [
    {
      type: 'mcq',
      prompt: 'Untuk instruksi store (`sw`), komponen mana yang TIDAK menulis data apa pun?',
      options: ['Register File (RegWrite = 0)', 'Memori Data (MemWrite = 1)', 'ALU (menghitung alamat)'],
      answer: 0,
      explain: 'sw hanya membaca rs1 dan rs2 dari Register File lalu menulis ke Memori Data, sehingga RegWrite = 0.',
    },
  ],
  'm14-s4-check': [
    {
      type: 'match',
      prompt: 'Pasangkan instruksi dengan nilai `ResultSrc` yang dipilih mux hasil:',
      pairs: [
        ['lw', 'MEM'],
        ['jal', 'PC+4'],
        ['lui', 'IMM'],
        ['add', 'ALU'],
      ],
      explain: 'lw mengambil data dari Memori Data (MEM), jal menyimpan PC+4 ke rd, lui menulis immediate langsung (IMM), dan add menulis hasil ALU.',
    },
  ],
  'm14-final': [
    {
      type: 'mcq',
      prompt: 'Untuk instruksi `addi`, mux `ALUSrcB` memilih…',
      options: ['imm', 'rs2'],
      answer: 0,
      explain: 'addi menjumlahkan register rs1 dengan immediate 12-bit, sehingga ALUSrcB = imm.',
    },
    {
      type: 'mcq',
      prompt: 'Instruksi manakah yang menyetel `MemWrite = 1`?',
      options: ['sw', 'lw', 'add'],
      answer: 0,
      explain: 'Hanya instruksi store (sb/sh/sw) yang menulis ke Memori Data.',
    },
    {
      type: 'mcq',
      prompt: 'Untuk `lui`, nilai `ResultSrc` adalah…',
      options: ['IMM', 'ALU', 'MEM'],
      answer: 0,
      explain: 'lui langsung meneruskan immediate 20-bit atas ke register tujuan lewat jalur IMM.',
    },
    {
      type: 'mcq',
      prompt: 'Instruksi `beq` memakai ALU untuk…',
      options: ['Mengurangkan rs1 − rs2 dan mengecek flag Zero', 'Menghitung alamat target PC + imm'],
      answer: 0,
      explain: 'ALU membandingkan rs1 dan rs2 (SUB → Zero), sedangkan alamat target PC + imm dihitung oleh adder terpisah.',
    },
    {
      type: 'mcq',
      prompt: 'Alamat target `jalr` berasal dari…',
      options: ['ALUResult (rs1 + imm) dengan bit 0 dinolkan', 'PC + imm'],
      answer: 0,
      explain: 'jalr menghitung target dari register rs1 + offset melalui ALU.',
    },
    {
      type: 'mcq',
      prompt: 'Jika sinyal `RegWrite` rusak menjadi 0, instruksi yang TIDAK terpengaruh adalah…',
      options: ['sw dan beq', 'add', 'lw'],
      answer: 0,
      explain: 'sw dan beq memang memiliki RegWrite = 0, sedangkan add dan lw gagal menulis ke register tujuan.',
    },
    {
      type: 'mcq',
      prompt: 'Periode clock prosesor single-cycle ditentukan oleh…',
      options: ['Instruksi dengan jalur kritis terpanjang (lw)', 'Rata-rata waktu seluruh instruksi'],
      answer: 0,
      explain: 'Semua instruksi harus selesai dalam 1 periode clock yang tetap, sehingga periode wajib >= delay instruksi terlama.',
    },
    {
      type: 'mcq',
      prompt: 'Mengapa datapath single-cycle memisahkan Memori Instruksi dan Memori Data?',
      options: ['Agar instruksi dan data bisa diakses dalam siklus clock yang sama', 'Karena arsitektur RISC-V melarang memori gabungan'],
      answer: 0,
      explain: 'Instruksi lw/sw harus membaca instruksi dari IMem sekaligus mengakses data di DMem pada siklus yang sama.',
    },
  ],
};
