/**
 * Daftar 32 register RISC-V RV32 beserta nama ABI, peran, dan konvensi caller/callee-saved.
 */
export const REGISTERS = [
  { num: 0, abi: 'zero', role: 'Selalu bernilai nol', saver: null },
  { num: 1, abi: 'ra', role: 'Return address (alamat kembali)', saver: 'caller' },
  { num: 2, abi: 'sp', role: 'Stack pointer', saver: 'callee' },
  { num: 3, abi: 'gp', role: 'Global pointer', saver: null },
  { num: 4, abi: 'tp', role: 'Thread pointer', saver: null },
  { num: 5, abi: 't0', role: 'Sementara / link alternatif', saver: 'caller' },
  { num: 6, abi: 't1', role: 'Sementara', saver: 'caller' },
  { num: 7, abi: 't2', role: 'Sementara', saver: 'caller' },
  { num: 8, abi: 's0', alias: 'fp', role: 'Tersimpan / frame pointer', saver: 'callee' },
  { num: 9, abi: 's1', role: 'Tersimpan', saver: 'callee' },
  { num: 10, abi: 'a0', role: 'Argumen 0 / nilai kembali 0', saver: 'caller' },
  { num: 11, abi: 'a1', role: 'Argumen 1 / nilai kembali 1', saver: 'caller' },
  { num: 12, abi: 'a2', role: 'Argumen 2', saver: 'caller' },
  { num: 13, abi: 'a3', role: 'Argumen 3', saver: 'caller' },
  { num: 14, abi: 'a4', role: 'Argumen 4', saver: 'caller' },
  { num: 15, abi: 'a5', role: 'Argumen 5', saver: 'caller' },
  { num: 16, abi: 'a6', role: 'Argumen 6', saver: 'caller' },
  { num: 17, abi: 'a7', role: 'Argumen 7 / nomor ecall', saver: 'caller' },
  { num: 18, abi: 's2', role: 'Tersimpan', saver: 'callee' },
  { num: 19, abi: 's3', role: 'Tersimpan', saver: 'callee' },
  { num: 20, abi: 's4', role: 'Tersimpan', saver: 'callee' },
  { num: 21, abi: 's5', role: 'Tersimpan', saver: 'callee' },
  { num: 22, abi: 's6', role: 'Tersimpan', saver: 'callee' },
  { num: 23, abi: 's7', role: 'Tersimpan', saver: 'callee' },
  { num: 24, abi: 's8', role: 'Tersimpan', saver: 'callee' },
  { num: 25, abi: 's9', role: 'Tersimpan', saver: 'callee' },
  { num: 26, abi: 's10', role: 'Tersimpan', saver: 'callee' },
  { num: 27, abi: 's11', role: 'Tersimpan', saver: 'callee' },
  { num: 28, abi: 't3', role: 'Sementara', saver: 'caller' },
  { num: 29, abi: 't4', role: 'Sementara', saver: 'caller' },
  { num: 30, abi: 't5', role: 'Sementara', saver: 'caller' },
  { num: 31, abi: 't6', role: 'Sementara', saver: 'caller' },
];

/**
 * Tabel 48 instruksi RV32IM (40 RV32I + 8 ekstensi M).
 */
export const INSTRUCTIONS = [
  // U-type
  { mnemonic: 'lui', fmt: 'U', opcode: 0b0110111, funct3: null, funct7: null, ext: 'I', category: 'upper', syntax: 'lui rd, imm', semantics: 'rd = imm << 12', desc: 'Memuat konstanta 20-bit ke bit atas rd.' },
  { mnemonic: 'auipc', fmt: 'U', opcode: 0b0010111, funct3: null, funct7: null, ext: 'I', category: 'upper', syntax: 'auipc rd, imm', semantics: 'rd = PC + (imm << 12)', desc: 'Menambah PC dengan konstanta 20-bit tergeser kiri 12 bit.' },
  // J-type
  { mnemonic: 'jal', fmt: 'J', opcode: 0b1101111, funct3: null, funct7: null, ext: 'I', category: 'jump', syntax: 'jal rd, label', semantics: 'rd = PC + 4; PC = PC + off', desc: 'Melompat ke label dan menyimpan alamat kembali di rd.' },
  // I-type jump
  { mnemonic: 'jalr', fmt: 'I', opcode: 0b1100111, funct3: 0b000, funct7: null, ext: 'I', category: 'jump', syntax: 'jalr rd, imm(rs1)', semantics: 't = (rs1 + imm) & ~1; rd = PC + 4; PC = t', desc: 'Melompat ke alamat di register rs1 + imm dan menyimpan PC+4.' },
  // B-type
  { mnemonic: 'beq', fmt: 'B', opcode: 0b1100011, funct3: 0b000, funct7: null, ext: 'I', category: 'branch', syntax: 'beq rs1, rs2, label', semantics: 'jika rs1 == rs2: PC = PC + off', desc: 'Cabang jika rs1 sama dengan rs2.' },
  { mnemonic: 'bne', fmt: 'B', opcode: 0b1100011, funct3: 0b001, funct7: null, ext: 'I', category: 'branch', syntax: 'bne rs1, rs2, label', semantics: 'jika rs1 != rs2: PC = PC + off', desc: 'Cabang jika rs1 tidak sama dengan rs2.' },
  { mnemonic: 'blt', fmt: 'B', opcode: 0b1100011, funct3: 0b100, funct7: null, ext: 'I', category: 'branch', syntax: 'blt rs1, rs2, label', semantics: 'jika rs1 <s rs2: PC = PC + off', desc: 'Cabang jika rs1 lebih kecil (bertanda).' },
  { mnemonic: 'bge', fmt: 'B', opcode: 0b1100011, funct3: 0b101, funct7: null, ext: 'I', category: 'branch', syntax: 'bge rs1, rs2, label', semantics: 'jika rs1 >=s rs2: PC = PC + off', desc: 'Cabang jika rs1 lebih besar atau sama (bertanda).' },
  { mnemonic: 'bltu', fmt: 'B', opcode: 0b1100011, funct3: 0b110, funct7: null, ext: 'I', category: 'branch', syntax: 'bltu rs1, rs2, label', semantics: 'jika rs1 <u rs2: PC = PC + off', desc: 'Cabang jika rs1 lebih kecil (tak bertanda).' },
  { mnemonic: 'bgeu', fmt: 'B', opcode: 0b1100011, funct3: 0b111, funct7: null, ext: 'I', category: 'branch', syntax: 'bgeu rs1, rs2, label', semantics: 'jika rs1 >=u rs2: PC = PC + off', desc: 'Cabang jika rs1 lebih besar atau sama (tak bertanda).' },
  // I-type load
  { mnemonic: 'lb', fmt: 'I', opcode: 0b0000011, funct3: 0b000, funct7: null, ext: 'I', category: 'load', syntax: 'lb rd, imm(rs1)', semantics: 'rd = sext(M1[rs1 + imm])', desc: 'Membaca 1 byte bertanda (sign-extended).' },
  { mnemonic: 'lh', fmt: 'I', opcode: 0b0000011, funct3: 0b001, funct7: null, ext: 'I', category: 'load', syntax: 'lh rd, imm(rs1)', semantics: 'rd = sext(M2[rs1 + imm])', desc: 'Membaca 2 byte bertanda (sign-extended).' },
  { mnemonic: 'lw', fmt: 'I', opcode: 0b0000011, funct3: 0b010, funct7: null, ext: 'I', category: 'load', syntax: 'lw rd, imm(rs1)', semantics: 'rd = M4[rs1 + imm]', desc: 'Membaca 4 byte (1 word) dari memori.' },
  { mnemonic: 'lbu', fmt: 'I', opcode: 0b0000011, funct3: 0b100, funct7: null, ext: 'I', category: 'load', syntax: 'lbu rd, imm(rs1)', semantics: 'rd = zext(M1[rs1 + imm])', desc: 'Membaca 1 byte tak bertanda (zero-extended).' },
  { mnemonic: 'lhu', fmt: 'I', opcode: 0b0000011, funct3: 0b101, funct7: null, ext: 'I', category: 'load', syntax: 'lhu rd, imm(rs1)', semantics: 'rd = zext(M2[rs1 + imm])', desc: 'Membaca 2 byte tak bertanda (zero-extended).' },
  // S-type store
  { mnemonic: 'sb', fmt: 'S', opcode: 0b0100011, funct3: 0b000, funct7: null, ext: 'I', category: 'store', syntax: 'sb rs2, imm(rs1)', semantics: 'M1[rs1 + imm] = rs2[7:0]', desc: 'Menyimpan 1 byte terendah rs2 ke memori.' },
  { mnemonic: 'sh', fmt: 'S', opcode: 0b0100011, funct3: 0b001, funct7: null, ext: 'I', category: 'store', syntax: 'sh rs2, imm(rs1)', semantics: 'M2[rs1 + imm] = rs2[15:0]', desc: 'Menyimpan 2 byte terendah rs2 ke memori.' },
  { mnemonic: 'sw', fmt: 'S', opcode: 0b0100011, funct3: 0b010, funct7: null, ext: 'I', category: 'store', syntax: 'sw rs2, imm(rs1)', semantics: 'M4[rs1 + imm] = rs2', desc: 'Menyimpan 4 byte (1 word) rs2 ke memori.' },
  // I-type ALU & shift
  { mnemonic: 'addi', fmt: 'I', opcode: 0b0010011, funct3: 0b000, funct7: null, ext: 'I', category: 'alu', syntax: 'addi rd, rs1, imm', semantics: 'rd = rs1 + sext(imm)', desc: 'Menjumlahkan rs1 dengan konstanta 12-bit bertanda.' },
  { mnemonic: 'slti', fmt: 'I', opcode: 0b0010011, funct3: 0b010, funct7: null, ext: 'I', category: 'alu', syntax: 'slti rd, rs1, imm', semantics: 'rd = (rs1 <s sext(imm)) ? 1 : 0', desc: 'Set rd=1 jika rs1 < imm (bertanda).' },
  { mnemonic: 'sltiu', fmt: 'I', opcode: 0b0010011, funct3: 0b011, funct7: null, ext: 'I', category: 'alu', syntax: 'sltiu rd, rs1, imm', semantics: 'rd = (rs1 <u sext(imm)) ? 1 : 0', desc: 'Set rd=1 jika rs1 < imm (tak bertanda).' },
  { mnemonic: 'xori', fmt: 'I', opcode: 0b0010011, funct3: 0b100, funct7: null, ext: 'I', category: 'alu', syntax: 'xori rd, rs1, imm', semantics: 'rd = rs1 ^ sext(imm)', desc: 'Operasi XOR bitwise dengan konstanta.' },
  { mnemonic: 'ori', fmt: 'I', opcode: 0b0010011, funct3: 0b110, funct7: null, ext: 'I', category: 'alu', syntax: 'ori rd, rs1, imm', semantics: 'rd = rs1 | sext(imm)', desc: 'Operasi OR bitwise dengan konstanta.' },
  { mnemonic: 'andi', fmt: 'I', opcode: 0b0010011, funct3: 0b111, funct7: null, ext: 'I', category: 'alu', syntax: 'andi rd, rs1, imm', semantics: 'rd = rs1 & sext(imm)', desc: 'Operasi AND bitwise dengan konstanta.' },
  { mnemonic: 'slli', fmt: 'I', opcode: 0b0010011, funct3: 0b001, funct7: 0b0000000, ext: 'I', category: 'shift', syntax: 'slli rd, rs1, shamt', semantics: 'rd = rs1 << shamt', desc: 'Geser kiri logis sebanyak shamt (0..31).' },
  { mnemonic: 'srli', fmt: 'I', opcode: 0b0010011, funct3: 0b101, funct7: 0b0000000, ext: 'I', category: 'shift', syntax: 'srli rd, rs1, shamt', semantics: 'rd = rs1 >>> shamt', desc: 'Geser kanan logis (isi nol) sebanyak shamt.' },
  { mnemonic: 'srai', fmt: 'I', opcode: 0b0010011, funct3: 0b101, funct7: 0b0100000, ext: 'I', category: 'shift', syntax: 'srai rd, rs1, shamt', semantics: 'rd = rs1 >> shamt', desc: 'Geser kanan aritmetis (salin bit tanda) sebanyak shamt.' },
  // R-type RV32I
  { mnemonic: 'add', fmt: 'R', opcode: 0b0110011, funct3: 0b000, funct7: 0b0000000, ext: 'I', category: 'alu', syntax: 'add rd, rs1, rs2', semantics: 'rd = rs1 + rs2', desc: 'Menjumlahkan dua register.' },
  { mnemonic: 'sub', fmt: 'R', opcode: 0b0110011, funct3: 0b000, funct7: 0b0100000, ext: 'I', category: 'alu', syntax: 'sub rd, rs1, rs2', semantics: 'rd = rs1 - rs2', desc: 'Mengurangkan rs1 dengan rs2.' },
  { mnemonic: 'sll', fmt: 'R', opcode: 0b0110011, funct3: 0b001, funct7: 0b0000000, ext: 'I', category: 'shift', syntax: 'sll rd, rs1, rs2', semantics: 'rd = rs1 << (rs2 & 31)', desc: 'Geser kiri logis sebanyak 5 bit bawah rs2.' },
  { mnemonic: 'slt', fmt: 'R', opcode: 0b0110011, funct3: 0b010, funct7: 0b0000000, ext: 'I', category: 'alu', syntax: 'slt rd, rs1, rs2', semantics: 'rd = (rs1 <s rs2) ? 1 : 0', desc: 'Set rd=1 jika rs1 < rs2 (bertanda).' },
  { mnemonic: 'sltu', fmt: 'R', opcode: 0b0110011, funct3: 0b011, funct7: 0b0000000, ext: 'I', category: 'alu', syntax: 'sltu rd, rs1, rs2', semantics: 'rd = (rs1 <u rs2) ? 1 : 0', desc: 'Set rd=1 jika rs1 < rs2 (tak bertanda).' },
  { mnemonic: 'xor', fmt: 'R', opcode: 0b0110011, funct3: 0b100, funct7: 0b0000000, ext: 'I', category: 'alu', syntax: 'xor rd, rs1, rs2', semantics: 'rd = rs1 ^ rs2', desc: 'XOR bitwise dua register.' },
  { mnemonic: 'srl', fmt: 'R', opcode: 0b0110011, funct3: 0b101, funct7: 0b0000000, ext: 'I', category: 'shift', syntax: 'srl rd, rs1, rs2', semantics: 'rd = rs1 >>> (rs2 & 31)', desc: 'Geser kanan logis sebanyak 5 bit bawah rs2.' },
  { mnemonic: 'sra', fmt: 'R', opcode: 0b0110011, funct3: 0b101, funct7: 0b0100000, ext: 'I', category: 'shift', syntax: 'sra rd, rs1, rs2', semantics: 'rd = rs1 >> (rs2 & 31)', desc: 'Geser kanan aritmetis sebanyak 5 bit bawah rs2.' },
  { mnemonic: 'or', fmt: 'R', opcode: 0b0110011, funct3: 0b110, funct7: 0b0000000, ext: 'I', category: 'alu', syntax: 'or rd, rs1, rs2', semantics: 'rd = rs1 | rs2', desc: 'OR bitwise dua register.' },
  { mnemonic: 'and', fmt: 'R', opcode: 0b0110011, funct3: 0b111, funct7: 0b0000000, ext: 'I', category: 'alu', syntax: 'and rd, rs1, rs2', semantics: 'rd = rs1 & rs2', desc: 'AND bitwise dua register.' },
  // R-type ekstensi M
  { mnemonic: 'mul', fmt: 'R', opcode: 0b0110011, funct3: 0b000, funct7: 0b0000001, ext: 'M', category: 'muldiv', syntax: 'mul rd, rs1, rs2', semantics: 'rd = (rs1 * rs2)[31:0]', desc: 'Mengambil 32 bit bawah hasil perkalian.' },
  { mnemonic: 'mulh', fmt: 'R', opcode: 0b0110011, funct3: 0b001, funct7: 0b0000001, ext: 'M', category: 'muldiv', syntax: 'mulh rd, rs1, rs2', semantics: 'rd = (s(rs1) * s(rs2))[63:32]', desc: '32 bit atas perkalian bertanda × bertanda.' },
  { mnemonic: 'mulhsu', fmt: 'R', opcode: 0b0110011, funct3: 0b010, funct7: 0b0000001, ext: 'M', category: 'muldiv', syntax: 'mulhsu rd, rs1, rs2', semantics: 'rd = (s(rs1) * u(rs2))[63:32]', desc: '32 bit atas perkalian bertanda × tak bertanda.' },
  { mnemonic: 'mulhu', fmt: 'R', opcode: 0b0110011, funct3: 0b011, funct7: 0b0000001, ext: 'M', category: 'muldiv', syntax: 'mulhu rd, rs1, rs2', semantics: 'rd = (u(rs1) * u(rs2))[63:32]', desc: '32 bit atas perkalian tak bertanda × tak bertanda.' },
  { mnemonic: 'div', fmt: 'R', opcode: 0b0110011, funct3: 0b100, funct7: 0b0000001, ext: 'M', category: 'muldiv', syntax: 'div rd, rs1, rs2', semantics: 'rd = trunc(rs1 /s rs2)', desc: 'Pembagian bertanda (bagi 0 menghasilkan -1).' },
  { mnemonic: 'divu', fmt: 'R', opcode: 0b0110011, funct3: 0b101, funct7: 0b0000001, ext: 'M', category: 'muldiv', syntax: 'divu rd, rs1, rs2', semantics: 'rd = floor(rs1 /u rs2)', desc: 'Pembagian tak bertanda (bagi 0 menghasilkan 0xFFFFFFFF).' },
  { mnemonic: 'rem', fmt: 'R', opcode: 0b0110011, funct3: 0b110, funct7: 0b0000001, ext: 'M', category: 'muldiv', syntax: 'rem rd, rs1, rs2', semantics: 'rd = rs1 %s rs2', desc: 'Sisa bagi bertanda (tanda mengikuti pembilang).' },
  { mnemonic: 'remu', fmt: 'R', opcode: 0b0110011, funct3: 0b111, funct7: 0b0000001, ext: 'M', category: 'muldiv', syntax: 'remu rd, rs1, rs2', semantics: 'rd = rs1 %u rs2', desc: 'Sisa bagi tak bertanda.' },
  // System & fence
  { mnemonic: 'fence', fmt: 'I', opcode: 0b0001111, funct3: 0b000, funct7: null, ext: 'I', category: 'system', syntax: 'fence', semantics: 'NOP di simulator', desc: 'Pengurutan memori (dieksekusi sebagai NOP di simulator).' },
  { mnemonic: 'ecall', fmt: 'I', opcode: 0b1110011, funct3: 0b000, funct7: null, ext: 'I', category: 'system', syntax: 'ecall', semantics: 'Panggilan layanan simulator (a7)', desc: 'Meminta layanan sistem (cetak atau keluar) sesuai nilai a7.' },
  { mnemonic: 'ebreak', fmt: 'I', opcode: 0b1110011, funct3: 0b000, funct7: null, ext: 'I', category: 'system', syntax: 'ebreak', semantics: 'Berhenti sebagai breakpoint', desc: 'Menghentikan eksekusi untuk debugging.' },
];

/**
 * Daftar pseudo-instruksi standar beserta ekspansi kanoniknya.
 */
export const PSEUDO = [
  { mnemonic: 'nop', syntax: 'nop', expansion: 'addi x0, x0, 0' },
  { mnemonic: 'li', syntax: 'li rd, imm', expansion: 'addi rd, x0, imm (atau lui + addi)' },
  { mnemonic: 'la', syntax: 'la rd, label', expansion: 'auipc rd, hi + addi rd, rd, lo' },
  { mnemonic: 'mv', syntax: 'mv rd, rs', expansion: 'addi rd, rs, 0' },
  { mnemonic: 'not', syntax: 'not rd, rs', expansion: 'xori rd, rs, -1' },
  { mnemonic: 'neg', syntax: 'neg rd, rs', expansion: 'sub rd, x0, rs' },
  { mnemonic: 'seqz', syntax: 'seqz rd, rs', expansion: 'sltiu rd, rs, 1' },
  { mnemonic: 'snez', syntax: 'snez rd, rs', expansion: 'sltu rd, x0, rs' },
  { mnemonic: 'sltz', syntax: 'sltz rd, rs', expansion: 'slt rd, rs, x0' },
  { mnemonic: 'sgtz', syntax: 'sgtz rd, rs', expansion: 'slt rd, x0, rs' },
  { mnemonic: 'beqz', syntax: 'beqz rs, label', expansion: 'beq rs, x0, label' },
  { mnemonic: 'bnez', syntax: 'bnez rs, label', expansion: 'bne rs, x0, label' },
  { mnemonic: 'blez', syntax: 'blez rs, label', expansion: 'bge x0, rs, label' },
  { mnemonic: 'bgez', syntax: 'bgez rs, label', expansion: 'bge rs, x0, label' },
  { mnemonic: 'bltz', syntax: 'bltz rs, label', expansion: 'blt rs, x0, label' },
  { mnemonic: 'bgtz', syntax: 'bgtz rs, label', expansion: 'blt x0, rs, label' },
  { mnemonic: 'bgt', syntax: 'bgt rs, rt, label', expansion: 'blt rt, rs, label' },
  { mnemonic: 'ble', syntax: 'ble rs, rt, label', expansion: 'bge rt, rs, label' },
  { mnemonic: 'bgtu', syntax: 'bgtu rs, rt, label', expansion: 'bltu rt, rs, label' },
  { mnemonic: 'bleu', syntax: 'bleu rs, rt, label', expansion: 'bgeu rt, rs, label' },
  { mnemonic: 'j', syntax: 'j label', expansion: 'jal x0, label' },
  { mnemonic: 'jal', syntax: 'jal label', expansion: 'jal x1, label' },
  { mnemonic: 'jr', syntax: 'jr rs', expansion: 'jalr x0, 0(rs)' },
  { mnemonic: 'ret', syntax: 'ret', expansion: 'jalr x0, 0(x1)' },
  { mnemonic: 'call', syntax: 'call label', expansion: 'jal x1, label' },
  { mnemonic: 'tail', syntax: 'tail label', expansion: 'jal x0, label' },
];

/**
 * Tata letak field 32-bit per format instruksi RV32.
 */
export const FIELD_LAYOUT = {
  R: [
    { name: 'funct7', hi: 31, lo: 25, colorKey: 'funct7', colorVar: '--f-funct7' },
    { name: 'rs2', hi: 24, lo: 20, colorKey: 'rs2', colorVar: '--f-rs2' },
    { name: 'rs1', hi: 19, lo: 15, colorKey: 'rs1', colorVar: '--f-rs1' },
    { name: 'funct3', hi: 14, lo: 12, colorKey: 'funct3', colorVar: '--f-funct3' },
    { name: 'rd', hi: 11, lo: 7, colorKey: 'rd', colorVar: '--f-rd' },
    { name: 'opcode', hi: 6, lo: 0, colorKey: 'opcode', colorVar: '--f-opcode' },
  ],
  I: [
    { name: 'imm[11:0]', hi: 31, lo: 20, colorKey: 'imm', colorVar: '--f-imm' },
    { name: 'rs1', hi: 19, lo: 15, colorKey: 'rs1', colorVar: '--f-rs1' },
    { name: 'funct3', hi: 14, lo: 12, colorKey: 'funct3', colorVar: '--f-funct3' },
    { name: 'rd', hi: 11, lo: 7, colorKey: 'rd', colorVar: '--f-rd' },
    { name: 'opcode', hi: 6, lo: 0, colorKey: 'opcode', colorVar: '--f-opcode' },
  ],
  S: [
    { name: 'imm[11:5]', hi: 31, lo: 25, colorKey: 'imm', colorVar: '--f-imm' },
    { name: 'rs2', hi: 24, lo: 20, colorKey: 'rs2', colorVar: '--f-rs2' },
    { name: 'rs1', hi: 19, lo: 15, colorKey: 'rs1', colorVar: '--f-rs1' },
    { name: 'funct3', hi: 14, lo: 12, colorKey: 'funct3', colorVar: '--f-funct3' },
    { name: 'imm[4:0]', hi: 11, lo: 7, colorKey: 'imm', colorVar: '--f-imm' },
    { name: 'opcode', hi: 6, lo: 0, colorKey: 'opcode', colorVar: '--f-opcode' },
  ],
  B: [
    { name: 'imm[12|10:5]', hi: 31, lo: 25, colorKey: 'imm', colorVar: '--f-imm' },
    { name: 'rs2', hi: 24, lo: 20, colorKey: 'rs2', colorVar: '--f-rs2' },
    { name: 'rs1', hi: 19, lo: 15, colorKey: 'rs1', colorVar: '--f-rs1' },
    { name: 'funct3', hi: 14, lo: 12, colorKey: 'funct3', colorVar: '--f-funct3' },
    { name: 'imm[4:1|11]', hi: 11, lo: 7, colorKey: 'imm', colorVar: '--f-imm' },
    { name: 'opcode', hi: 6, lo: 0, colorKey: 'opcode', colorVar: '--f-opcode' },
  ],
  U: [
    { name: 'imm[31:12]', hi: 31, lo: 12, colorKey: 'imm', colorVar: '--f-imm' },
    { name: 'rd', hi: 11, lo: 7, colorKey: 'rd', colorVar: '--f-rd' },
    { name: 'opcode', hi: 6, lo: 0, colorKey: 'opcode', colorVar: '--f-opcode' },
  ],
  J: [
    { name: 'imm[20|10:1|11|19:12]', hi: 31, lo: 12, colorKey: 'imm', colorVar: '--f-imm' },
    { name: 'rd', hi: 11, lo: 7, colorKey: 'rd', colorVar: '--f-rd' },
    { name: 'opcode', hi: 6, lo: 0, colorKey: 'opcode', colorVar: '--f-opcode' },
  ],
};

/**
 * Pemetaan potongan bit instruksi ke posisi bit immediate untuk visualisasi pengacakan bit.
 */
export const IMM_MAP = {
  I: [{ instHi: 31, instLo: 20, immHi: 11, immLo: 0 }],
  S: [
    { instHi: 31, instLo: 25, immHi: 11, immLo: 5 },
    { instHi: 11, instLo: 7, immHi: 4, immLo: 0 },
  ],
  B: [
    { instHi: 31, instLo: 31, immHi: 12, immLo: 12 },
    { instHi: 7, instLo: 7, immHi: 11, immLo: 11 },
    { instHi: 30, instLo: 25, immHi: 10, immLo: 5 },
    { instHi: 11, instLo: 8, immHi: 4, immLo: 1 },
  ],
  U: [{ instHi: 31, instLo: 12, immHi: 31, immLo: 12 }],
  J: [
    { instHi: 31, instLo: 31, immHi: 20, immLo: 20 },
    { instHi: 19, instLo: 12, immHi: 19, immLo: 12 },
    { instHi: 20, instLo: 20, immHi: 11, immLo: 11 },
    { instHi: 30, instLo: 21, immHi: 10, immLo: 1 },
  ],
};

export const INSTRUCTION_MAP = new Map(INSTRUCTIONS.map((inst) => [inst.mnemonic, inst]));

/**
 * Mengurai nama register (`x0`..`x31` atau nama ABI/fp) menjadi indeks 0..31.
 * @param {string | number} token - Nama atau nomor register.
 * @returns {number} Indeks register 0..31, atau -1 jika tidak valid.
 */
export function parseRegister(token) {
  if (typeof token === 'number') {
    return Number.isInteger(token) && token >= 0 && token <= 31 ? token : -1;
  }
  const s = String(token ?? '').trim().toLowerCase();
  if (/^x([0-9]|[12][0-9]|3[01])$/.test(s)) {
    return Number(s.slice(1));
  }
  if (s === 'fp') return 8;
  const reg = REGISTERS.find((r) => r.abi === s);
  return reg ? reg.num : -1;
}

/**
 * Mengambil nama register kanonik (`x0`..`x31` atau nama ABI).
 * @param {number} num - Indeks register 0..31.
 * @param {boolean} [abi=false] - Gunakan nama ABI jika true.
 * @returns {string} Nama register.
 */
export function registerName(num, abi = false) {
  const reg = REGISTERS[num];
  if (!reg) return `x${num}`;
  return abi ? reg.abi : `x${reg.num}`;
}

/**
 * Menyusun nama varian ISA RISC-V kanonik dari lebar XLEN, basis, dan daftar ekstensi.
 * @param {object} spec - Spesifikasi varian.
 * @param {32|64} [spec.xlen=32] - Lebar register (32 atau 64).
 * @param {'I'|'E'} [spec.base='I'] - Basis ISA ('E' hanya untuk RV32).
 * @param {Iterable<string>} [spec.extensions=[]] - Ekstensi aktif (M, A, F, D, C, V, Zicsr, Zifencei).
 * @returns {{ name: string, normalizedExtensions: string[], usedG: boolean, effectiveBase: 'I'|'E', autoAddedF: boolean }} Hasil pembentukan varian.
 */
export function buildRiscvVariant({ xlen = 32, base = 'I', extensions = [] } = {}) {
  const cleanXlen = Number(xlen) === 64 ? 64 : 32;
  const effectiveBase = cleanXlen === 32 && base === 'E' ? 'E' : 'I';
  const extSet = new Set(Array.from(extensions));
  let autoAddedF = false;
  if (extSet.has('D') && !extSet.has('F')) {
    extSet.add('F');
    autoAddedF = true;
  }

  const gReq = ['M', 'A', 'F', 'D', 'Zicsr', 'Zifencei'];
  const usedG = effectiveBase === 'I' && gReq.every((e) => extSet.has(e));

  const singleOrder = ['M', 'A', 'F', 'D', 'C', 'V'];
  const zOrder = ['Zicsr', 'Zifencei'];

  let main = effectiveBase;
  if (usedG) {
    main = 'G';
    if (extSet.has('C')) main += 'C';
    if (extSet.has('V')) main += 'V';
  } else {
    for (const k of singleOrder) {
      if (extSet.has(k)) main += k;
    }
  }

  const zParts = usedG ? [] : zOrder.filter((z) => extSet.has(z));
  const name = `RV${cleanXlen}${main}${zParts.length ? `_${zParts.join('_')}` : ''}`;

  return {
    name,
    normalizedExtensions: [...singleOrder.filter((k) => extSet.has(k)), ...zOrder.filter((z) => extSet.has(z))],
    usedG,
    effectiveBase,
    autoAddedF,
  };
}
