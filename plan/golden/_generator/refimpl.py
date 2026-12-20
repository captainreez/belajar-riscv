"""Implementasi referensi (Python) untuk data golden RISC-V Visual Lab.
HANYA REFERENSI. Dialek & semantik mengikuti plan/04-referensi-riscv.md.
Tidak perlu dijalankan oleh agen eksekutor.
"""
import re

MASK = 0xFFFFFFFF
TEXT_BASE, DATA_BASE, SP_INIT, GP_INIT = 0x00400000, 0x10010000, 0x7FFFEFFC, 0x10008000


def u32(x): return x & MASK
def s32(x):
    x &= MASK
    return x - (1 << 32) if x & 0x80000000 else x
def sext(v, b):
    v &= (1 << b) - 1
    return v - (1 << b) if v >> (b - 1) else v
def bits(v, hi, lo): return (v >> lo) & ((1 << (hi - lo + 1)) - 1)


ABI = ['zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5',
       'a6', 'a7', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6']
REG = {f'x{i}': i for i in range(32)}
REG.update({n: i for i, n in enumerate(ABI)})
REG['fp'] = 8

ISA = {  # mnemonic: (fmt, opcode, funct3, funct7)
    'lui': ('U', 0x37, None, None), 'auipc': ('U', 0x17, None, None),
    'jal': ('J', 0x6F, None, None), 'jalr': ('I', 0x67, 0, None),
    'beq': ('B', 0x63, 0, None), 'bne': ('B', 0x63, 1, None), 'blt': ('B', 0x63, 4, None),
    'bge': ('B', 0x63, 5, None), 'bltu': ('B', 0x63, 6, None), 'bgeu': ('B', 0x63, 7, None),
    'lb': ('I', 0x03, 0, None), 'lh': ('I', 0x03, 1, None), 'lw': ('I', 0x03, 2, None),
    'lbu': ('I', 0x03, 4, None), 'lhu': ('I', 0x03, 5, None),
    'sb': ('S', 0x23, 0, None), 'sh': ('S', 0x23, 1, None), 'sw': ('S', 0x23, 2, None),
    'addi': ('I', 0x13, 0, None), 'slti': ('I', 0x13, 2, None), 'sltiu': ('I', 0x13, 3, None),
    'xori': ('I', 0x13, 4, None), 'ori': ('I', 0x13, 6, None), 'andi': ('I', 0x13, 7, None),
    'slli': ('I', 0x13, 1, 0x00), 'srli': ('I', 0x13, 5, 0x00), 'srai': ('I', 0x13, 5, 0x20),
    'add': ('R', 0x33, 0, 0x00), 'sub': ('R', 0x33, 0, 0x20), 'sll': ('R', 0x33, 1, 0),
    'slt': ('R', 0x33, 2, 0), 'sltu': ('R', 0x33, 3, 0), 'xor': ('R', 0x33, 4, 0),
    'srl': ('R', 0x33, 5, 0), 'sra': ('R', 0x33, 5, 0x20), 'or': ('R', 0x33, 6, 0), 'and': ('R', 0x33, 7, 0),
    'mul': ('R', 0x33, 0, 1), 'mulh': ('R', 0x33, 1, 1), 'mulhsu': ('R', 0x33, 2, 1), 'mulhu': ('R', 0x33, 3, 1),
    'div': ('R', 0x33, 4, 1), 'divu': ('R', 0x33, 5, 1), 'rem': ('R', 0x33, 6, 1), 'remu': ('R', 0x33, 7, 1),
    'fence': ('I', 0x0F, 0, None), 'ecall': ('I', 0x73, 0, None), 'ebreak': ('I', 0x73, 0, None),
}
LOADS = {'lb', 'lh', 'lw', 'lbu', 'lhu'}
STORES = {'sb', 'sh', 'sw'}
BRANCHES = {'beq', 'bne', 'blt', 'bge', 'bltu', 'bgeu'}
SHIFT_I = {'slli', 'srli', 'srai'}
ALU_I = {'addi', 'slti', 'sltiu', 'xori', 'ori', 'andi'}
R_TYPE = {m for m, v in ISA.items() if v[0] == 'R'}


def encode(m, rd=0, rs1=0, rs2=0, imm=0):
    fmt, op, f3, f7 = ISA[m]
    if m == 'ecall': return 0x00000073
    if m == 'ebreak': return 0x00100073
    if m == 'fence': return 0x0FF0000F
    if fmt == 'R':
        return u32((f7 << 25) | (rs2 << 20) | (rs1 << 15) | (f3 << 12) | (rd << 7) | op)
    if fmt == 'I':
        if m in SHIFT_I:
            assert 0 <= imm <= 31
            i = (f7 << 5) | imm
        else:
            assert -2048 <= imm <= 2047
            i = imm & 0xFFF
        return u32((i << 20) | (rs1 << 15) | (f3 << 12) | (rd << 7) | op)
    if fmt == 'S':
        assert -2048 <= imm <= 2047
        i = imm & 0xFFF
        return u32(((i >> 5) << 25) | (rs2 << 20) | (rs1 << 15) | (f3 << 12) | ((i & 31) << 7) | op)
    if fmt == 'B':
        assert -4096 <= imm <= 4094 and imm % 2 == 0
        i = imm & 0x1FFF
        return u32((((i >> 12) & 1) << 31) | (((i >> 5) & 63) << 25) | (rs2 << 20) | (rs1 << 15)
                   | (f3 << 12) | (((i >> 1) & 15) << 8) | (((i >> 11) & 1) << 7) | op)
    if fmt == 'U':
        assert 0 <= imm <= 0xFFFFF
        return u32((imm << 12) | (rd << 7) | op)
    if fmt == 'J':
        assert -(1 << 20) <= imm <= (1 << 20) - 2 and imm % 2 == 0
        i = imm & 0x1FFFFF
        return u32((((i >> 20) & 1) << 31) | (((i >> 1) & 0x3FF) << 21) | (((i >> 11) & 1) << 20)
                   | (((i >> 12) & 0xFF) << 12) | (rd << 7) | op)


def decode(w):
    w = u32(w)
    if w & 3 != 3: return {'error': 'not-32bit'}
    op, rd, f3 = w & 0x7F, bits(w, 11, 7), bits(w, 14, 12)
    rs1, rs2, f7 = bits(w, 19, 15), bits(w, 24, 20), bits(w, 31, 25)
    iI = sext(bits(w, 31, 20), 12)
    iS = sext((f7 << 5) | rd, 12)
    iB = sext((bits(w, 31, 31) << 12) | (bits(w, 7, 7) << 11) | (bits(w, 30, 25) << 5) | (bits(w, 11, 8) << 1), 13)
    iJ = sext((bits(w, 31, 31) << 20) | (bits(w, 19, 12) << 12) | (bits(w, 20, 20) << 11) | (bits(w, 30, 21) << 1), 21)
    D = lambda m, f, **k: dict(m=m, fmt=f, **k)
    if op == 0x37: return D('lui', 'U', rd=rd, imm=bits(w, 31, 12))
    if op == 0x17: return D('auipc', 'U', rd=rd, imm=bits(w, 31, 12))
    if op == 0x6F: return D('jal', 'J', rd=rd, imm=iJ)
    if op == 0x67:
        return D('jalr', 'I', rd=rd, rs1=rs1, imm=iI) if f3 == 0 else {'error': 'illegal'}
    if op == 0x63:
        m = {0: 'beq', 1: 'bne', 4: 'blt', 5: 'bge', 6: 'bltu', 7: 'bgeu'}.get(f3)
        return D(m, 'B', rs1=rs1, rs2=rs2, imm=iB) if m else {'error': 'illegal'}
    if op == 0x03:
        m = {0: 'lb', 1: 'lh', 2: 'lw', 4: 'lbu', 5: 'lhu'}.get(f3)
        return D(m, 'I', rd=rd, rs1=rs1, imm=iI) if m else {'error': 'illegal'}
    if op == 0x23:
        m = {0: 'sb', 1: 'sh', 2: 'sw'}.get(f3)
        return D(m, 'S', rs1=rs1, rs2=rs2, imm=iS) if m else {'error': 'illegal'}
    if op == 0x13:
        if f3 == 1:
            return D('slli', 'I', rd=rd, rs1=rs1, imm=rs2) if f7 == 0 else {'error': 'illegal'}
        if f3 == 5:
            if f7 == 0: return D('srli', 'I', rd=rd, rs1=rs1, imm=rs2)
            if f7 == 0x20: return D('srai', 'I', rd=rd, rs1=rs1, imm=rs2)
            return {'error': 'illegal'}
        m = {0: 'addi', 2: 'slti', 3: 'sltiu', 4: 'xori', 6: 'ori', 7: 'andi'}[f3]
        return D(m, 'I', rd=rd, rs1=rs1, imm=iI)
    if op == 0x33:
        for m in R_TYPE:
            if ISA[m][2] == f3 and ISA[m][3] == f7: return D(m, 'R', rd=rd, rs1=rs1, rs2=rs2)
        return {'error': 'illegal'}
    if op == 0x0F:
        return D('fence', 'I', rd=0, rs1=0, imm=0) if f3 == 0 else {'error': 'unsupported'}
    if op == 0x73:
        if w == 0x00000073: return D('ecall', 'I', rd=0, rs1=0, imm=0)
        if w == 0x00100073: return D('ebreak', 'I', rd=0, rs1=0, imm=1)
        return {'error': 'unsupported'}
    return {'error': 'unknown-opcode'}


def fmt_asm(d, abi=False):
    R = (lambda i: ABI[i]) if abi else (lambda i: f'x{i}')
    m, f = d['m'], d['fmt']
    if m in ('ecall', 'ebreak', 'fence'): return m
    if f == 'R': return f"{m} {R(d['rd'])}, {R(d['rs1'])}, {R(d['rs2'])}"
    if m in LOADS or m == 'jalr': return f"{m} {R(d['rd'])}, {d['imm']}({R(d['rs1'])})"
    if f == 'I': return f"{m} {R(d['rd'])}, {R(d['rs1'])}, {d['imm']}"
    if f == 'S': return f"{m} {R(d['rs2'])}, {d['imm']}({R(d['rs1'])})"
    if f == 'B': return f"{m} {R(d['rs1'])}, {R(d['rs2'])}, {d['imm']}"
    if f == 'U': return f"{m} {R(d['rd'])}, {hex(d['imm'])}"
    return f"jal {R(d['rd'])}, {d['imm']}"


# ---------------------------------------------------------------- assembler
class AsmError(Exception):
    def __init__(self, line, code, msg=''):
        super().__init__(f'line {line}: {code} {msg}')
        self.line, self.code = line, code


PSEUDO_SIZE1 = {'nop', 'mv', 'not', 'neg', 'seqz', 'snez', 'sltz', 'sgtz', 'beqz', 'bnez', 'blez', 'bgez',
                'bltz', 'bgtz', 'bgt', 'ble', 'bgtu', 'bleu', 'j', 'jr', 'ret', 'call', 'tail'}
LABEL_RE = re.compile(r'^[A-Za-z_.][A-Za-z0-9_.]*$')


def parse_imm(s, line):
    s = s.strip()
    m = re.fullmatch(r"'(\\?.)'", s)
    if m:
        c = m.group(1)
        return {'\\n': 10, '\\t': 9, '\\0': 0, '\\\\': 92, "\\'": 39}.get(c, ord(c[-1]))
    if re.fullmatch(r'[+-]?(0x[0-9a-fA-F]+|0b[01]+|\d+)', s):
        return int(s, 0)
    raise AsmError(line, 'bad-immediate', s)


def li_expand(rd, v):
    v = u32(v)
    if -2048 <= s32(v) <= 2047: return [('addi', rd, 0, 0, s32(v))]
    lo = sext(v & 0xFFF, 12)
    hi = (u32(v - lo) >> 12) & 0xFFFFF
    out = [('lui', rd, 0, 0, hi)]
    if lo: out.append(('addi', rd, rd, 0, lo))
    return out


def assemble(src):
    lines = src.split('\n')
    sec, pc_t, pc_d = 'text', TEXT_BASE, DATA_BASE
    sym, items, data, fix = {}, [], bytearray(), []

    def reg(s, ln):
        s = s.strip()
        if s not in REG: raise AsmError(ln, 'bad-register', s)
        return REG[s]

    for ln, raw in enumerate(lines, 1):
        s = raw.split('#')[0].strip() if '"' not in raw else raw.strip()
        if '"' in raw:  # strip comment outside strings
            q, out = False, ''
            for ch in raw:
                if ch == '"': q = not q
                if ch == '#' and not q: break
                out += ch
            s = out.strip()
        while True:
            m = re.match(r'^([A-Za-z_.][A-Za-z0-9_.]*)\s*:\s*(.*)$', s)
            if not m: break
            lab = m.group(1)
            if lab in REG: raise AsmError(ln, 'bad-label', lab)
            if lab in sym: raise AsmError(ln, 'duplicate-label', lab)
            sym[lab] = pc_t if sec == 'text' else DATA_BASE + len(data)
            s = m.group(2).strip()
        if not s: continue
        parts = s.split(None, 1)
        op = parts[0].lower() if not parts[0].startswith('.') else parts[0]
        args = parts[1].strip() if len(parts) > 1 else ''
        if op.startswith('.'):
            if op in ('.text', '.data'): sec = op[1:]; continue
            if op in ('.globl', '.global'): continue
            if sec == 'text': raise AsmError(ln, 'directive-in-text', op)
            if op in ('.word', '.half', '.byte'):
                size = {'.word': 4, '.half': 2, '.byte': 1}[op]
                while len(data) % size: data.append(0)
                for a in [x.strip() for x in args.split(',')]:
                    if LABEL_RE.match(a) and not re.fullmatch(r'\d+', a):
                        if size != 4: raise AsmError(ln, 'bad-immediate', a)
                        fix.append((len(data), a, ln)); data += b'\0\0\0\0'; continue
                    v = parse_imm(a, ln)
                    lo, hi = -(1 << (8 * size - 1)), (1 << (8 * size)) - 1
                    if not lo <= v <= hi: raise AsmError(ln, 'imm-range', a)
                    data += (v & ((1 << (8 * size)) - 1)).to_bytes(size, 'little')
            elif op in ('.ascii', '.asciz', '.string'):
                m2 = re.fullmatch(r'"((?:[^"\\]|\\.)*)"', args)
                if not m2: raise AsmError(ln, 'bad-string', args)
                txt = m2.group(1).encode().decode('unicode_escape').encode('latin-1')
                data += txt + (b'\0' if op != '.ascii' else b'')
            elif op == '.space':
                data += bytes(parse_imm(args, ln))
            elif op == '.align':
                n = 1 << parse_imm(args, ln)
                while len(data) % n: data.append(0)
            else:
                raise AsmError(ln, 'unknown-directive', op)
            continue
        if sec == 'data': raise AsmError(ln, 'instr-in-data', op)
        ops = [x.strip() for x in args.split(',')] if args else []
        if op not in ISA and op not in PSEUDO_SIZE1 and op not in ('li', 'la', 'jal', 'jalr'):
            raise AsmError(ln, 'unknown-mnemonic', op)
        if op == 'li':
            if len(ops) != 2: raise AsmError(ln, 'operand-count', op)
            v = parse_imm(ops[1], ln)
            if not -(1 << 31) <= v <= MASK: raise AsmError(ln, 'imm-range', ops[1])
            size = len(li_expand(0, v))
        elif op == 'la':
            size = 2
        else:
            size = 1
        items.append(dict(line=ln, op=op, ops=ops, addr=pc_t, size=size, src=raw.strip()))
        pc_t += 4 * size

    for off, lab, ln in fix:
        if lab not in sym: raise AsmError(ln, 'undefined-label', lab)
        data[off:off + 4] = sym[lab].to_bytes(4, 'little')

    text = []
    for it in items:
        ln, op, ops, pc = it['line'], it['op'], it['ops'], it['addr']

        def need(n):
            if len(ops) != n: raise AsmError(ln, 'operand-count', op)

        def target(s):
            s = s.strip()
            if not LABEL_RE.match(s): raise AsmError(ln, 'label-required', s)
            if s not in sym: raise AsmError(ln, 'undefined-label', s)
            return sym[s]

        def br(m, a, b, lab, at):
            off = target(lab) - at
            if not -4096 <= off <= 4094: raise AsmError(ln, 'branch-range', lab)
            return (m, 0, a, b, off)

        def memop(s):
            m = re.fullmatch(r'(.*)\(\s*([A-Za-z0-9]+)\s*\)', s.strip())
            if not m: raise AsmError(ln, 'bad-operand', s)
            imm = parse_imm(m.group(1), ln) if m.group(1).strip() else 0
            return imm, reg(m.group(2), ln)

        R_ = lambda i: reg(ops[i], ln)
        out = []
        if op in R_TYPE:
            need(3); out = [(op, R_(0), R_(1), R_(2), 0)]
        elif op in ALU_I:
            need(3); v = parse_imm(ops[2], ln)
            if not -2048 <= v <= 2047: raise AsmError(ln, 'imm-range', ops[2])
            out = [(op, R_(0), R_(1), 0, v)]
        elif op in SHIFT_I:
            need(3); v = parse_imm(ops[2], ln)
            if not 0 <= v <= 31: raise AsmError(ln, 'imm-range', ops[2])
            out = [(op, R_(0), R_(1), 0, v)]
        elif op in LOADS:
            need(2); v, b = memop(ops[1])
            if not -2048 <= v <= 2047: raise AsmError(ln, 'imm-range', ops[1])
            out = [(op, R_(0), b, 0, v)]
        elif op in STORES:
            need(2); v, b = memop(ops[1])
            if not -2048 <= v <= 2047: raise AsmError(ln, 'imm-range', ops[1])
            out = [(op, 0, b, R_(0), v)]
        elif op in BRANCHES:
            need(3); out = [br(op, R_(0), R_(1), ops[2], pc)]
        elif op in ('lui', 'auipc'):
            need(2); v = parse_imm(ops[1], ln)
            if not 0 <= v <= 0xFFFFF: raise AsmError(ln, 'imm-range', ops[1])
            out = [(op, R_(0), 0, 0, v)]
        elif op == 'jal':
            if len(ops) == 1: rd, lab = 1, ops[0]
            else: need(2); rd, lab = R_(0), ops[1]
            off = target(lab) - pc
            if not -(1 << 20) <= off < (1 << 20): raise AsmError(ln, 'branch-range', lab)
            out = [('jal', rd, 0, 0, off)]
        elif op == 'jalr':
            if len(ops) == 1: out = [('jalr', 1, R_(0), 0, 0)]
            elif len(ops) == 2 and '(' in ops[1]:
                v, b = memop(ops[1]); out = [('jalr', R_(0), b, 0, v)]
            elif len(ops) == 2: out = [('jalr', R_(0), R_(1), 0, 0)]
            else:
                need(3); v = parse_imm(ops[2], ln)
                if not -2048 <= v <= 2047: raise AsmError(ln, 'imm-range', ops[2])
                out = [('jalr', R_(0), R_(1), 0, v)]
        elif op in ('ecall', 'ebreak', 'fence'):
            need(0); out = [(op, 0, 0, 0, 0)]
        elif op == 'nop': need(0); out = [('addi', 0, 0, 0, 0)]
        elif op == 'li': out = li_expand(R_(0), parse_imm(ops[1], ln))
        elif op == 'la':
            need(2); delta = u32(target(ops[1]) - pc)
            lo = sext(delta & 0xFFF, 12); hi = (u32(delta - lo) >> 12) & 0xFFFFF
            out = [('auipc', R_(0), 0, 0, hi), ('addi', R_(0), R_(0), 0, lo)]
        elif op == 'mv': need(2); out = [('addi', R_(0), R_(1), 0, 0)]
        elif op == 'not': need(2); out = [('xori', R_(0), R_(1), 0, -1)]
        elif op == 'neg': need(2); out = [('sub', R_(0), 0, R_(1), 0)]
        elif op == 'seqz': need(2); out = [('sltiu', R_(0), R_(1), 0, 1)]
        elif op == 'snez': need(2); out = [('sltu', R_(0), 0, R_(1), 0)]
        elif op == 'sltz': need(2); out = [('slt', R_(0), R_(1), 0, 0)]
        elif op == 'sgtz': need(2); out = [('slt', R_(0), 0, R_(1), 0)]
        elif op in ('beqz', 'bnez', 'blez', 'bgez', 'bltz', 'bgtz'):
            need(2); r = R_(0)
            m, a, b = {'beqz': ('beq', r, 0), 'bnez': ('bne', r, 0), 'blez': ('bge', 0, r),
                       'bgez': ('bge', r, 0), 'bltz': ('blt', r, 0), 'bgtz': ('blt', 0, r)}[op]
            out = [br(m, a, b, ops[1], pc)]
        elif op in ('bgt', 'ble', 'bgtu', 'bleu'):
            need(3)
            m = {'bgt': 'blt', 'ble': 'bge', 'bgtu': 'bltu', 'bleu': 'bgeu'}[op]
            out = [br(m, R_(1), R_(0), ops[2], pc)]
        elif op == 'j': need(1); out = [('jal', 0, 0, 0, target(ops[0]) - pc)]
        elif op == 'call': need(1); out = [('jal', 1, 0, 0, target(ops[0]) - pc)]
        elif op == 'tail': need(1); out = [('jal', 0, 0, 0, target(ops[0]) - pc)]
        elif op == 'jr': need(1); out = [('jalr', 0, R_(0), 0, 0)]
        elif op == 'ret': need(0); out = [('jalr', 0, 1, 0, 0)]
        assert len(out) == it['size'], (op, out)
        for k, (m, rd, rs1, rs2, imm) in enumerate(out):
            w = encode(m, rd, rs1, rs2, imm)
            text.append(dict(addr=pc + 4 * k, word=w, line=ln, src=it['src'], asm=fmt_asm(decode(w))))
    entry = sym.get('main', TEXT_BASE)
    return dict(text=text, data=bytes(data), symbols=sym, entry=entry)


# ---------------------------------------------------------------- simulator
class SimError(Exception):
    def __init__(self, code, pc):
        super().__init__(f'{code} at {pc:#x}')
        self.code, self.pc = code, pc


class CPU:
    def __init__(self, prog):
        self.x = [0] * 32
        self.x[2], self.x[3] = SP_INIT, GP_INIT
        self.pc = prog['entry']
        self.mem = {}
        for i, b in enumerate(prog['data']): self.mem[DATA_BASE + i] = b
        for t in prog['text']:
            for k in range(4): self.mem[t['addr'] + k] = (t['word'] >> (8 * k)) & 0xFF
        self.lo, self.hi = TEXT_BASE, TEXT_BASE + 4 * len(prog['text'])
        self.out, self.status, self.exit_code, self.steps, self.trace = '', None, None, 0, []

    def rd(self, a, n): return sum(self.mem.get(u32(a + k), 0) << (8 * k) for k in range(n))

    def wr(self, a, n, v):
        if self.lo <= a < self.hi: raise SimError('store-to-text', self.pc)
        for k in range(n): self.mem[u32(a + k)] = (v >> (8 * k)) & 0xFF

    def step(self):
        pc = self.pc
        if pc == self.hi: self.status = 'end-of-text'; return False
        if pc % 4: raise SimError('pc-misaligned', pc)
        if not self.lo <= pc < self.hi: raise SimError('pc-out-of-range', pc)
        d = decode(self.rd(pc, 4))
        if 'error' in d: raise SimError('illegal-instruction', pc)
        m, x = d['m'], self.x
        a, b = x[d.get('rs1', 0)], x[d.get('rs2', 0)]
        imm, npc, res, taken = d.get('imm', 0), u32(pc + 4), None, False
        if m in R_TYPE:
            sa, sb = s32(a), s32(b)
            if m == 'add': res = a + b
            elif m == 'sub': res = a - b
            elif m == 'sll': res = a << (b & 31)
            elif m == 'slt': res = int(sa < sb)
            elif m == 'sltu': res = int(a < b)
            elif m == 'xor': res = a ^ b
            elif m == 'srl': res = a >> (b & 31)
            elif m == 'sra': res = sa >> (b & 31)
            elif m == 'or': res = a | b
            elif m == 'and': res = a & b
            elif m == 'mul': res = sa * sb
            elif m == 'mulh': res = (sa * sb) >> 32
            elif m == 'mulhsu': res = (sa * b) >> 32
            elif m == 'mulhu': res = (a * b) >> 32
            elif m in ('div', 'rem'):
                if sb == 0: q, r = -1, sa
                elif sa == -(1 << 31) and sb == -1: q, r = sa, 0
                else:
                    q = abs(sa) // abs(sb)
                    q = -q if (sa < 0) != (sb < 0) else q
                    r = sa - sb * q
                res = q if m == 'div' else r
            elif m in ('divu', 'remu'):
                q, r = (MASK, a) if b == 0 else (a // b, a % b)
                res = q if m == 'divu' else r
        elif m in ALU_I or m in SHIFT_I:
            ui = u32(imm)
            res = {'addi': lambda: a + imm, 'slti': lambda: int(s32(a) < imm), 'sltiu': lambda: int(a < ui),
                   'xori': lambda: a ^ ui, 'ori': lambda: a | ui, 'andi': lambda: a & ui,
                   'slli': lambda: a << imm, 'srli': lambda: a >> imm, 'srai': lambda: s32(a) >> imm}[m]()
        elif m == 'lui': res = imm << 12
        elif m == 'auipc': res = pc + (imm << 12)
        elif m == 'jal': res, npc, taken = pc + 4, u32(pc + imm), True
        elif m == 'jalr': res, npc, taken = pc + 4, u32(a + imm) & ~1, True
        elif m in BRANCHES:
            taken = {'beq': a == b, 'bne': a != b, 'blt': s32(a) < s32(b), 'bge': s32(a) >= s32(b),
                     'bltu': a < b, 'bgeu': a >= b}[m]
            if taken: npc = u32(pc + imm)
        elif m in LOADS:
            ad = u32(a + imm); n = {'lb': 1, 'lbu': 1, 'lh': 2, 'lhu': 2, 'lw': 4}[m]
            if ad % n: raise SimError('misaligned-load', pc)
            v = self.rd(ad, n)
            res = sext(v, 8 * n) if m in ('lb', 'lh') else v
        elif m in STORES:
            ad = u32(a + imm); n = {'sb': 1, 'sh': 2, 'sw': 4}[m]
            if ad % n: raise SimError('misaligned-store', pc)
            self.wr(ad, n, b)
        elif m == 'fence': pass
        elif m == 'ebreak': self.status = 'breakpoint'
        elif m == 'ecall':
            a0, a7 = x[10], x[17]
            if a7 == 1: self.out += str(s32(a0))
            elif a7 == 4:
                p, n = a0, 0
                while self.mem.get(p, 0) and n < 10000:
                    self.out += chr(self.mem[p]); p += 1; n += 1
            elif a7 == 10: self.status, self.exit_code = 'exit', 0
            elif a7 == 11: self.out += chr(a0 & 0xFF)
            elif a7 == 34: self.out += f'0x{a0:08x}'
            elif a7 == 35: self.out += f'{a0:032b}'
            elif a7 == 36: self.out += str(a0)
            elif a7 == 93: self.status, self.exit_code = 'exit', s32(a0)
            else: raise SimError('unknown-ecall', pc)
        if npc % 4: raise SimError('pc-misaligned', pc)
        if res is not None and d.get('rd', 0): x[d['rd']] = u32(res)
        x[0] = 0
        self.trace.append(dict(pc=pc, d=d, taken=taken))
        self.pc = npc
        self.steps += 1
        return self.status is None

    def run(self, max_steps=100000):
        while self.steps < max_steps and self.step(): pass
        if self.status is None: self.status = 'step-limit'
        return self


# ---------------------------------------------------------------- pipeline
def srcs(d):
    if d['m'] in ('ecall', 'ebreak', 'fence', 'lui', 'auipc', 'jal'): return []
    r = [d['rs1'], d['rs2']] if d['fmt'] in ('R', 'S', 'B') else [d['rs1']]
    return [v for v in r if v]


def dest(d):
    if d['fmt'] in ('S', 'B') or d['m'] in ('ecall', 'ebreak', 'fence'): return None
    return d['rd'] or None


def schedule(trace, text_by_addr, forwarding):
    rows, flushed, last_w, prev, next_if = [], [], {}, None, 1
    for k, t in enumerate(trace):
        d = t['d']
        IF = next_if
        ID = IF + 1 if prev is None else max(IF + 1, prev['EX'])
        ex, reason = ID + 1, None
        for r in srcs(d):
            if r in last_w:
                p = rows[last_w[r]]
                need = p['EX'] + ((2 if p['load'] else 1) if forwarding else 3)
                if need > ex:
                    ex = need
                    reason = dict(kind='load-use' if (forwarding and p['load']) else 'raw', reg=ABI[r], producer=p['idx'])
        row = dict(idx=k, pc=t['pc'], asm=fmt_asm(d, abi=True), IF=IF, ID=ID, EX=ex, MEM=ex + 1, WB=ex + 2,
                   stall=ex - ID - 1, load=d['m'] in LOADS, taken=t['taken'], stallReason=reason)
        rows.append(row)
        w = dest(d)
        if w: last_w[w] = k
        if t['taken']:
            for j, off in enumerate((4, 8)):
                a = t['pc'] + off
                if a in text_by_addr:
                    flushed.append(dict(afterIdx=k, pc=a, asm=text_by_addr[a],
                                        IF=ID if j == 0 else ex, ID=ex if j == 0 else None, flushAt=ex))
            next_if = ex + 1
        else:
            next_if = ID
        prev = row
    for r in rows: r.pop('load')
    total = rows[-1]['WB']
    stalls = sum(r['stall'] for r in rows)
    taken = sum(1 for r in rows[:-1] if r['taken'])
    assert total == len(rows) + 4 + stalls + 2 * taken
    return dict(rows=rows, flushed=flushed, totalCycles=total, instructions=len(rows), stallCycles=stalls,
                flushCycles=2 * taken, cpi=round(total / len(rows), 3))


# ---------------------------------------------------------------- cache
class Cache:
    def __init__(self, sizeBytes, blockBytes, ways, policy='LRU', write='WB-WA'):
        self.nb = sizeBytes // blockBytes
        self.ways = ways or self.nb
        self.sets = self.nb // self.ways
        self.ob, self.ib = blockBytes.bit_length() - 1, self.sets.bit_length() - 1
        self.policy, self.write, self.t = policy, write, 0
        self.L = [[dict(v=False, tag=None, d=False, last=0, fill=0) for _ in range(self.ways)] for _ in range(self.sets)]
        self.seen, self.fa = set(), []
        self.st = dict(accesses=0, hits=0, misses=0, memReads=0, memWrites=0)

    def access(self, addr, op='R'):
        self.t += 1; self.st['accesses'] += 1
        blk = addr >> self.ob
        idx, tag = blk % self.sets, blk >> self.ib
        S = self.L[idx]
        fa_hit = blk in self.fa
        if fa_hit: self.fa.remove(blk)
        self.fa.append(blk)
        if len(self.fa) > self.nb: self.fa.pop(0)
        for w, l in enumerate(S):
            if l['v'] and l['tag'] == tag:
                self.st['hits'] += 1; l['last'] = self.t
                if op == 'W':
                    if self.write == 'WB-WA': l['d'] = True
                    else: self.st['memWrites'] += 1
                self.seen.add(blk)
                return dict(hit=True, set=idx, tag=tag, way=w, kind=None, evictedTag=None)
        self.st['misses'] += 1
        kind = 'compulsory' if blk not in self.seen else ('conflict' if fa_hit else 'capacity')
        self.seen.add(blk)
        if op == 'W' and self.write == 'WT-NWA':
            self.st['memWrites'] += 1
            return dict(hit=False, set=idx, tag=tag, way=None, kind=kind, evictedTag=None)
        inv = [w for w, l in enumerate(S) if not l['v']]
        w = inv[0] if inv else min(range(self.ways), key=lambda i: S[i]['last' if self.policy == 'LRU' else 'fill'])
        ev = S[w]['tag'] if S[w]['v'] else None
        if S[w]['v'] and S[w]['d']: self.st['memWrites'] += 1
        self.st['memReads'] += 1
        S[w] = dict(v=True, tag=tag, d=(op == 'W'), last=self.t, fill=self.t)
        return dict(hit=False, set=idx, tag=tag, way=w, kind=kind, evictedTag=ev)


def predict(pattern, kind):
    st = 'N' if kind == '1bit' else 0
    preds, states = '', []
    for a in pattern:
        p = st if kind == '1bit' else ('T' if st >= 2 else 'N')
        preds += p
        st = a if kind == '1bit' else (min(3, st + 1) if a == 'T' else max(0, st - 1))
        states.append(st)
    return dict(predictions=preds, statesAfter=states,
                mispredicts=sum(1 for p, a in zip(preds, pattern) if p != a))
