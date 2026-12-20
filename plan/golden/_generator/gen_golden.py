"""Membangkitkan plan/golden/*.json dari refimpl.py. HANYA REFERENSI."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from refimpl import *

OUT = os.path.join(os.path.dirname(__file__), '..')
H = lambda v: f'0x{u32(v):08X}'


def dump(name, obj):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write('\n')


# ------------------------------------------------------------- numbers
vals = [0, 1, 5, 42, 127, 128, 255, 256, 1000, 2047, 2048, 4095, 65535, 0x7FFFFFFF, 0x80000000,
        0xDEADBEEF, 0xFFFFFFFF, -1, -2, -128, -2048, -2147483648]
numbers = dict(
    conversions=[dict(input=v, unsigned32=u32(v), signed32=s32(v), hex=H(v), bin=f'{u32(v):032b}') for v in vals],
    twos8=[dict(signed=v, bits=f'{v & 0xFF:08b}', hex=f'0x{v & 0xFF:02X}') for v in [0, 1, 42, 127, -1, -2, -42, -127, -128]],
    signExtend=[dict(value=f'0x{v:X}', fromBits=b, sext=H(sext(v, b)), zext=H(v & ((1 << b) - 1)))
                for v, b in [(0x800, 12), (0x7FF, 12), (0xFFF, 12), (0x80, 8), (0x7F, 8), (0xFF, 8), (0x8000, 16), (0x1234, 16)]],
    add8=[], endian=[])
for a, b in [(0x7F, 0x01), (0xFF, 0x01), (0x80, 0x80), (0x50, 0x50), (0x30, 0x20), (0xF0, 0xF0), (0x80, 0x7F)]:
    r = (a + b) & 0xFF
    numbers['add8'].append(dict(a=f'0x{a:02X}', b=f'0x{b:02X}', result=f'0x{r:02X}', carry=int(a + b > 0xFF),
                                overflow=int((sext(a, 8) + sext(b, 8)) != sext(r, 8)), zero=int(r == 0), negative=r >> 7))
for w in [0x12345678, 0xCAFEBABE, 0x000000FF]:
    numbers['endian'].append(dict(word=H(w), addr='0x00001000',
                                  little=[f'0x{(w >> (8 * k)) & 0xFF:02X}' for k in range(4)],
                                  big=[f'0x{(w >> (8 * (3 - k))) & 0xFF:02X}' for k in range(4)]))
dump('numbers.json', numbers)

# ------------------------------------------------------------- encoding
E = [('add', 3, 1, 2, 0), ('sub', 3, 1, 2, 0), ('add', 7, 5, 6, 0), ('sll', 10, 11, 12, 0), ('slt', 5, 6, 7, 0),
     ('sltu', 5, 6, 7, 0), ('xor', 28, 29, 30, 0), ('srl', 10, 10, 11, 0), ('sra', 10, 10, 11, 0), ('or', 18, 19, 20, 0),
     ('and', 31, 0, 1, 0), ('mul', 10, 11, 12, 0), ('mulh', 10, 11, 12, 0), ('mulhsu', 10, 11, 12, 0),
     ('mulhu', 10, 11, 12, 0), ('div', 5, 6, 7, 0), ('divu', 5, 6, 7, 0), ('rem', 5, 6, 7, 0), ('remu', 5, 6, 7, 0),
     ('addi', 1, 0, 0, 5), ('addi', 10, 10, 0, -1), ('addi', 2, 2, 0, -16), ('addi', 5, 5, 0, 2047),
     ('addi', 5, 5, 0, -2048), ('addi', 0, 0, 0, 0), ('slti', 6, 7, 0, -5), ('sltiu', 10, 11, 0, 1),
     ('xori', 10, 10, 0, -1), ('ori', 12, 13, 0, 0x0F0), ('andi', 14, 15, 0, 255), ('slli', 10, 10, 0, 3),
     ('srli', 11, 12, 0, 31), ('srai', 10, 10, 0, 31), ('lb', 10, 11, 0, -1), ('lh', 6, 2, 0, 6),
     ('lw', 5, 2, 0, 8), ('lbu', 7, 8, 0, 0), ('lhu', 9, 3, 0, -2048), ('jalr', 0, 1, 0, 0), ('jalr', 1, 5, 0, 4),
     ('sb', 0, 11, 10, -1), ('sh', 0, 2, 6, 2), ('sw', 0, 2, 1, 12), ('sw', 0, 2, 5, 8), ('sw', 0, 8, 10, -4),
     ('beq', 0, 1, 2, 8), ('bne', 0, 10, 0, -8), ('blt', 0, 5, 6, 16), ('bge', 0, 0, 0, -4096),
     ('bltu', 0, 7, 8, 4094), ('bgeu', 0, 9, 3, 2048), ('beq', 0, 0, 0, 0),
     ('lui', 5, 0, 0, 0x12345), ('lui', 10, 0, 0, 0xFFFFF), ('lui', 1, 0, 0, 0), ('auipc', 5, 0, 0, 0),
     ('auipc', 1, 0, 0, 0x1), ('jal', 1, 0, 0, 16), ('jal', 0, 0, 0, -4), ('jal', 1, 0, 0, 2048),
     ('jal', 0, 0, 0, -1048576), ('jal', 0, 0, 0, 1048574), ('ecall', 0, 0, 0, 0), ('ebreak', 0, 0, 0, 0),
     ('fence', 0, 0, 0, 0)]
enc = []
for m, rd, rs1, rs2, imm in E:
    w = encode(m, rd, rs1, rs2, imm)
    d = decode(w)
    fmt = ISA[m][0]
    enc.append(dict(asm=fmt_asm(d), asmAbi=fmt_asm(d, abi=True), hex=H(w), fmt=fmt,
                    fields=dict(opcode=w & 0x7F, rd=bits(w, 11, 7), funct3=bits(w, 14, 12), rs1=bits(w, 19, 15),
                                rs2=bits(w, 24, 20), funct7=bits(w, 31, 25)),
                    imm=d.get('imm')))
invalid = [(0x00000000, 'not-32bit'), (0xFFFFFFFF, 'unknown-opcode'), (0x0000700B, 'unknown-opcode'),
           (0x00003003, 'illegal'), (0x00002063, 'illegal'), (0x40001033, 'illegal'), (0x02001013, 'illegal'),
           (0x0000100F, 'unsupported'), (0x30200073, 'unsupported'), (0x34001073, 'unsupported')]
for w, e in invalid: assert decode(w)['error'] == e, (hex(w), decode(w))
dump('encoding.json', dict(valid=enc, invalid=[dict(hex=H(w), error=e) for w, e in invalid]))

# ------------------------------------------------------------- programs
P = {}
P['P01-hello'] = '''.data
msg: .asciz "Halo, RISC-V!\\n"
.text
main:
    la a0, msg          # alamat string
    li a7, 4            # PrintString
    ecall
    li a7, 10           # Exit
    ecall'''
P['P02-sum'] = '''.text
main:
    li t0, 1            # i
    li t1, 10           # n
    li a0, 0            # sum
loop:
    add a0, a0, t0
    addi t0, t0, 1
    ble t0, t1, loop
    li a7, 1
    ecall
    li a7, 10
    ecall'''
P['P03-array-max'] = '''.data
arr: .word 7, -3, 42, 15, 0, 42, -100, 8
len: .word 8
.text
main:
    la t0, arr
    la t1, len
    lw t1, 0(t1)
    lw a0, 0(t0)        # max = arr[0]
    li t2, 1            # i = 1
loop:
    bge t2, t1, done
    slli t3, t2, 2
    add t3, t0, t3
    lw t4, 0(t3)
    ble t4, a0, skip
    mv a0, t4
skip:
    addi t2, t2, 1
    j loop
done:
    li a7, 1
    ecall
    li a7, 10
    ecall'''
P['P04-factorial'] = '''.text
main:
    li a0, 5
    call fact
    li a7, 1
    ecall
    li a7, 10
    ecall
fact:
    addi sp, sp, -16
    sw ra, 12(sp)
    sw a0, 8(sp)
    li t0, 1
    ble a0, t0, base
    addi a0, a0, -1
    call fact
    lw t1, 8(sp)
    mul a0, a0, t1
    j end
base:
    li a0, 1
end:
    lw ra, 12(sp)
    addi sp, sp, 16
    ret'''
P['P05-fibonacci'] = '''.data
space: .asciz " "
.text
main:
    li s0, 0            # a
    li s1, 1            # b
    li s2, 13           # jumlah suku
loop:
    beqz s2, done
    mv a0, s0
    li a7, 1
    ecall
    la a0, space
    li a7, 4
    ecall
    add t0, s0, s1
    mv s0, s1
    mv s1, t0
    addi s2, s2, -1
    j loop
done:
    li a7, 10
    ecall'''
P['P06-bubble-sort'] = '''.data
arr: .word 5, 2, 9, 1, 5, 6, -3, 0
n:   .word 8
sep: .asciz ","
.text
main:
    la s0, arr
    la t0, n
    lw s1, 0(t0)
    addi s2, s1, -1
outer:
    blez s2, print
    li t1, 0
inner:
    bge t1, s2, next_outer
    slli t2, t1, 2
    add t2, s0, t2
    lw t3, 0(t2)
    lw t4, 4(t2)
    ble t3, t4, no_swap
    sw t4, 0(t2)
    sw t3, 4(t2)
no_swap:
    addi t1, t1, 1
    j inner
next_outer:
    addi s2, s2, -1
    j outer
print:
    li t1, 0
ploop:
    bge t1, s1, exit
    slli t2, t1, 2
    add t2, s0, t2
    lw a0, 0(t2)
    li a7, 1
    ecall
    addi t5, s1, -1
    bge t1, t5, skip_sep
    la a0, sep
    li a7, 4
    ecall
skip_sep:
    addi t1, t1, 1
    j ploop
exit:
    li a7, 10
    ecall'''
P['P07-strlen'] = '''.data
str: .asciz "RISC-V"
.text
main:
    la t0, str
    li a0, 0
loop:
    lbu t1, 0(t0)
    beqz t1, done
    addi a0, a0, 1
    addi t0, t0, 1
    j loop
done:
    li a7, 1
    ecall
    li a7, 10
    ecall'''
P['P08-gcd'] = '''.text
main:
    li a0, 48
    li a1, 18
loop:
    beqz a1, done
    rem t0, a0, a1
    mv a0, a1
    mv a1, t0
    j loop
done:
    li a7, 1
    ecall
    li a7, 10
    ecall'''
P['P09-shift-add-mul'] = '''.text
main:
    li a0, 13           # yang dikali
    li a1, 11           # pengali
    li a2, 0            # hasil
loop:
    beqz a1, done
    andi t0, a1, 1
    beqz t0, skip
    add a2, a2, a0
skip:
    slli a0, a0, 1
    srli a1, a1, 1
    j loop
done:
    mv a0, a2
    li a7, 1
    ecall
    li a7, 10
    ecall'''
P['P10-edge-cases'] = '''.data
bytes: .byte 0x80, 0x7F, 0xFF, 0x01
.text
main:
    la t0, bytes
    lb s0, 0(t0)
    lbu s1, 0(t0)
    lh s2, 2(t0)
    lw s3, 0(t0)
    li t1, -16
    srai s4, t1, 2
    srli s5, t1, 2
    li t2, -1
    li t3, 1
    slt s6, t2, t3
    sltu s7, t2, t3
    li t4, 7
    div s8, t4, zero
    rem s9, t4, zero
    li t5, 0x80000000
    li t6, -1
    div s10, t5, t6
    rem s11, t5, t6
    addi zero, zero, 5
    li a0, 0x12345FFF
    lui a1, 0xFFFFF
    mulh a2, t6, t6
    mulhu a3, t6, t6
    mulhsu a4, t6, t6
    auipc a5, 0
    li a7, 10
    ecall'''
P['P11-strcpy'] = '''.data
src: .asciz "Arsitektur"
dst: .space 16
.text
main:
    la a0, dst
    la a1, src
    call strcpy
    la a0, dst
    li a7, 4
    ecall
    li a7, 10
    ecall
strcpy:
    mv t0, a0
copy:
    lbu t1, 0(a1)
    sb t1, 0(t0)
    addi a1, a1, 1
    addi t0, t0, 1
    bnez t1, copy
    ret'''
P['P12-print-formats'] = '''.text
main:
    li a0, 0xCAFE
    li a7, 34
    ecall
    li a0, 10
    li a7, 11
    ecall
    li a0, -1
    li a7, 36
    ecall
    li a0, 10
    li a7, 11
    ecall
    li a0, 5
    li a7, 35
    ecall
    li a0, 3
    li a7, 93
    ecall'''

progs = []
for pid, src in P.items():
    prog = assemble(src)
    cpu = CPU(prog).run()
    entry = dict(id=pid, source=src,
                 expect=dict(status=cpu.status, exitCode=cpu.exit_code, output=cpu.out, steps=cpu.steps,
                             pc=H(cpu.pc), regs={f'x{i}': H(v) for i, v in enumerate(cpu.x)},
                             textWords=len(prog['text']), symbols={k: H(v) for k, v in prog['symbols'].items()}))
    if pid in ('P02-sum', 'P04-factorial', 'P01-hello'):
        entry['listing'] = [dict(addr=H(t['addr']), hex=H(t['word']), line=t['line'], asm=t['asm'])
                            for t in prog['text']]
    if pid == 'P06-bubble-sort':
        entry['expect']['memWords'] = {H(DATA_BASE + 4 * i): H(cpu.rd(DATA_BASE + 4 * i, 4)) for i in range(8)}
    progs.append(entry)

ERR = [('E01-imm-range', '.text\nmain:\n    addi t0, t0, 5000', 'assemble', 'imm-range', 3),
       ('E02-unknown', '.text\nmain:\n    li t1, 1\n    ad t0, t1, t1', 'assemble', 'unknown-mnemonic', 4),
       ('E03-undef-label', '.text\nmain:\n    j nowhere', 'assemble', 'undefined-label', 3),
       ('E04-bad-reg', '.text\nmain:\n    add t0, t1, x32', 'assemble', 'bad-register', 3),
       ('E05-dup-label', '.text\nmain:\nloop:\nloop:\n    nop', 'assemble', 'duplicate-label', 4),
       ('E06-label-required', '.text\nmain:\n    beq t0, t1, 8', 'assemble', 'label-required', 3),
       ('E07-operand-count', '.text\nmain:\n    add t0, t1', 'assemble', 'operand-count', 3),
       ('E08-misaligned', '.text\nmain:\n    li t0, 0x10010001\n    lw t1, 0(t0)', 'run', 'misaligned-load', 4),
       ('E09-store-text', '.text\nmain:\n    la t0, main\n    sw zero, 0(t0)', 'run', 'store-to-text', 4),
       ('E10-unknown-ecall', '.text\nmain:\n    li a7, 999\n    ecall', 'run', 'unknown-ecall', 4)]
errs = []
for eid, src, phase, code, line in ERR:
    try:
        prog = assemble(src)
        assert phase == 'run', eid
        try:
            CPU(prog).run(); raise AssertionError(eid)
        except SimError as e:
            assert e.code == code, (eid, e.code)
            got_line = next(t['line'] for t in prog['text'] if t['addr'] == e.pc)
    except AsmError as e:
        assert phase == 'assemble' and e.code == code, (eid, e.code)
        got_line = e.line
    assert got_line == line, (eid, got_line)
    errs.append(dict(id=eid, source=src, expect=dict(phase=phase, code=code, line=line)))
dump('programs.json', dict(layout=dict(textBase=H(TEXT_BASE), dataBase=H(DATA_BASE), sp=H(SP_INIT), gp=H(GP_INIT)),
                           programs=progs, errors=errs))

# ------------------------------------------------------------- pipeline
PL = {}
PL['PL1-independent'] = '''.text
main:
    addi t0, zero, 1
    addi t1, zero, 2
    addi t2, zero, 3
    addi t3, zero, 4
    addi t4, zero, 5'''
PL['PL2-raw-chain'] = '''.text
main:
    addi t0, zero, 5
    add t1, t0, t0
    sub t2, t1, t0
    and t3, t2, t1
    or t4, t3, t2'''
PL['PL3-load-use'] = '''.data
d: .word 10, 20, 0
.text
main:
    la s0, d
    lw t0, 0(s0)
    add t1, t0, t0
    lw t2, 4(s0)
    addi t3, t2, 1
    sw t3, 8(s0)'''
PL['PL4-loop-branch'] = '''.text
main:
    li t0, 0
    li t1, 3
loop:
    addi t0, t0, 1
    bne t0, t1, loop
    addi t2, t0, 10'''
PL['PL5-schedule-before'] = '''.data
d: .word 1, 2, 0, 4
.text
main:
    la s0, d
    lw t0, 0(s0)
    lw t1, 4(s0)
    add t2, t0, t1
    sw t2, 8(s0)
    lw t3, 12(s0)
    add t4, t3, t2'''
PL['PL6-schedule-after'] = '''.data
d: .word 1, 2, 0, 4
.text
main:
    la s0, d
    lw t0, 0(s0)
    lw t1, 4(s0)
    lw t3, 12(s0)
    add t2, t0, t1
    sw t2, 8(s0)
    add t4, t3, t2'''
PL['PL7-call-return'] = '''.text
main:
    li a0, 3
    jal ra, f
    addi a1, a0, 1
    j end
f:
    addi a0, a0, 2
    ret
end:
    nop'''
pipe = []
for pid, src in PL.items():
    prog = assemble(src)
    cpu = CPU(prog).run()
    assert cpu.status == 'end-of-text'
    tba = {t['addr']: fmt_asm(decode(t['word']), abi=True) for t in prog['text']}
    pipe.append(dict(id=pid, source=src, model='5-stage, branch resolved in EX, predict-not-taken, flush 2',
                     forwarding=schedule(cpu.trace, tba, True), noForwarding=schedule(cpu.trace, tba, False)))
dump('pipeline.json', dict(programs=pipe))

# ------------------------------------------------------------- cache
seqA = [0x00, 0x04, 0x10, 0x40, 0x00, 0x44, 0x80, 0x10]
C = [('C1-direct', dict(sizeBytes=64, blockBytes=16, ways=1, policy='LRU', write='WB-WA'), [(a, 'R') for a in seqA]),
     ('C2-2way', dict(sizeBytes=64, blockBytes=16, ways=2, policy='LRU', write='WB-WA'), [(a, 'R') for a in seqA]),
     ('C3-fully', dict(sizeBytes=64, blockBytes=16, ways=4, policy='LRU', write='WB-WA'), [(a, 'R') for a in seqA]),
     ('C4-sequential', dict(sizeBytes=64, blockBytes=16, ways=1, policy='LRU', write='WB-WA'),
      [(0x1000 + 4 * i, 'R') for i in range(32)]),
     ('C5-thrash-dm', dict(sizeBytes=64, blockBytes=16, ways=1, policy='LRU', write='WB-WA'),
      [(a, 'R') for a in [0x0, 0x40] * 4]),
     ('C6-thrash-2way', dict(sizeBytes=64, blockBytes=16, ways=2, policy='LRU', write='WB-WA'),
      [(a, 'R') for a in [0x0, 0x40] * 4]),
     ('C7-lru', dict(sizeBytes=48, blockBytes=16, ways=3, policy='LRU', write='WB-WA'),
      [(a, 'R') for a in [0x00, 0x10, 0x20, 0x00, 0x30, 0x00, 0x10]]),
     ('C8-fifo', dict(sizeBytes=48, blockBytes=16, ways=3, policy='FIFO', write='WB-WA'),
      [(a, 'R') for a in [0x00, 0x10, 0x20, 0x00, 0x30, 0x00, 0x10]]),
     ('C9-write-back', dict(sizeBytes=32, blockBytes=16, ways=1, policy='LRU', write='WB-WA'),
      [(0x00, 'W'), (0x04, 'W'), (0x20, 'R'), (0x00, 'R'), (0x10, 'W'), (0x30, 'R')]),
     ('C10-write-through', dict(sizeBytes=32, blockBytes=16, ways=1, policy='LRU', write='WT-NWA'),
      [(0x00, 'W'), (0x04, 'W'), (0x20, 'R'), (0x00, 'R'), (0x10, 'W'), (0x30, 'R')])]
cache = []
for cid, cfg, acc in C:
    c = Cache(**cfg)
    res = [c.access(a, o) for a, o in acc]
    cache.append(dict(id=cid, config=cfg, accesses=[dict(addr=f'0x{a:X}', op=o) for a, o in acc],
                      offsetBits=c.ob, indexBits=c.ib, sets=c.sets,
                      expected=[dict(hit=r['hit'], set=r['set'], tag=f"0x{r['tag']:X}",
                                     kind=r['kind'] if (cfg['policy'] == 'LRU' and all(o == 'R' for _, o in acc)) else None,
                                     evictedTag=None if r['evictedTag'] is None else f"0x{r['evictedTag']:X}") for r in res],
                      stats=c.st))
dump('cache.json', dict(note='kind (3C) hanya diisi untuk skenario LRU baca-saja (null selain itu); tie-break: way invalid terkecil dulu',
                        scenarios=cache))

# ------------------------------------------------------------- predictor
pats = {'BP1-loop10x3': 'TTTTTTTTTN' * 3, 'BP2-alternate': 'TN' * 8, 'BP3-always': 'T' * 10, 'BP4-mixed': 'TTNTTNTTN'}
dump('predictor.json', dict(
    rules=dict(oneBit='init N; prediksi = state; state = hasil aktual',
               twoBit='state 0=SNT,1=WNT,2=WT,3=ST; init 0; prediksi T jika state>=2; T: +1 (maks 3), N: -1 (min 0)'),
    cases=[dict(id=k, pattern=v, oneBit=predict(v, '1bit'), twoBit=predict(v, '2bit')) for k, v in pats.items()]))

# ------------------------------------------------------------- control (single-cycle)
def ctl(RegWrite, ImmSrc, ALUSrcA, ALUSrcB, ALUOp, MemRead, MemWrite, ResultSrc, Branch, Jump):
    return dict(RegWrite=RegWrite, ImmSrc=ImmSrc, ALUSrcA=ALUSrcA, ALUSrcB=ALUSrcB, ALUOp=ALUOp,
                MemRead=MemRead, MemWrite=MemWrite, ResultSrc=ResultSrc, Branch=Branch, Jump=Jump)
CTL = {}
for m in ['add', 'sub', 'and', 'or', 'xor', 'sll', 'srl', 'sra', 'slt', 'sltu']:
    CTL[m] = ctl(1, '-', 'rs1', 'rs2', m.upper(), 0, 0, 'ALU', 0, 0)
for m, op in [('addi', 'ADD'), ('andi', 'AND'), ('ori', 'OR'), ('xori', 'XOR'), ('slti', 'SLT'), ('sltiu', 'SLTU'),
              ('slli', 'SLL'), ('srli', 'SRL'), ('srai', 'SRA')]:
    CTL[m] = ctl(1, 'I', 'rs1', 'imm', op, 0, 0, 'ALU', 0, 0)
for m in ['lb', 'lh', 'lw', 'lbu', 'lhu']: CTL[m] = ctl(1, 'I', 'rs1', 'imm', 'ADD', 1, 0, 'MEM', 0, 0)
for m in ['sb', 'sh', 'sw']: CTL[m] = ctl(0, 'S', 'rs1', 'imm', 'ADD', 0, 1, '-', 0, 0)
for m, op in [('beq', 'SUB'), ('bne', 'SUB'), ('blt', 'SLT'), ('bge', 'SLT'), ('bltu', 'SLTU'), ('bgeu', 'SLTU')]:
    CTL[m] = ctl(0, 'B', 'rs1', 'rs2', op, 0, 0, '-', 1, 0)
CTL['jal'] = ctl(1, 'J', '-', '-', '-', 0, 0, 'PC+4', 0, 1)
CTL['jalr'] = ctl(1, 'I', 'rs1', 'imm', 'ADD', 0, 0, 'PC+4', 0, 1)
CTL['lui'] = ctl(1, 'U', '-', '-', '-', 0, 0, 'IMM', 0, 0)
CTL['auipc'] = ctl(1, 'U', 'PC', 'imm', 'ADD', 0, 0, 'ALU', 0, 0)
dump('control.json', dict(
    takenRule=dict(beq='Zero==1', bne='Zero==0', blt='ALUResult==1', bge='ALUResult==0', bltu='ALUResult==1',
                   bgeu='ALUResult==0'),
    pcSrc=dict(default='PC+4', branchTaken='PCTarget (PC+imm)', jal='PCTarget (PC+imm)', jalr='ALUResult & ~1'),
    signals=CTL))
print('ok')
