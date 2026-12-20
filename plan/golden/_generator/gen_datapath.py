"""Layout datapath single-cycle (viewBox 0 0 1280 760) -> datapath-layout.json + pratinjau SVG.
HANYA REFERENSI."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), '..')

C = []  # components
def comp(id, type, x, y, w, h, label, stage, ports=None, tags=None):
    C.append(dict(id=id, type=type, x=x, y=y, w=w, h=h, label=label, stage=stage, ports=ports or {}, tags=tags or []))

comp('mux_pc', 'mux', 30, 290, 28, 110, 'MUX', 'IF',
     {'in0': [30, 310], 'in1': [30, 345], 'in2': [30, 380], 'out': [58, 345]}, [dict(signal='PCSrc', x=44, y=278)])
comp('pc', 'register', 80, 315, 50, 60, 'PC', 'IF', {'in': [80, 345], 'out': [130, 345]})
comp('add_pc4', 'adder', 190, 120, 50, 70, '+', 'IF', {'a': [190, 135], 'b': [190, 175], 'out': [240, 155]})
comp('imem', 'memory', 180, 280, 130, 130, 'Memori\nInstruksi', 'IF', {'addr': [180, 345], 'instr': [310, 345]})
comp('control', 'control', 420, 50, 160, 90, 'Control\nUnit', 'ID', {'in': [420, 95]})
comp('regfile', 'regfile', 430, 270, 170, 210, 'Register\nFile', 'ID',
     {'A1': [430, 300], 'A2': [430, 340], 'A3': [430, 380], 'WD3': [430, 440], 'RD1': [600, 310], 'RD2': [600, 420]},
     [dict(signal='RegWrite', x=515, y=258)])
comp('immgen', 'block', 430, 530, 170, 60, 'Imm Gen', 'ID', {'in': [430, 560], 'out': [600, 560]},
     [dict(signal='ImmSrc', x=515, y=518)])
comp('mux_a', 'mux', 650, 285, 26, 70, 'MUX', 'EX', {'in0': [650, 310], 'in1': [650, 340], 'out': [676, 320]},
     [dict(signal='ALUSrcA', x=663, y=273)])
comp('mux_b', 'mux', 650, 395, 26, 70, 'MUX', 'EX', {'in0': [650, 420], 'in1': [650, 450], 'out': [676, 435]},
     [dict(signal='ALUSrcB', x=663, y=383)])
comp('alu', 'alu', 720, 280, 80, 190, 'ALU', 'EX', {'a': [720, 320], 'b': [720, 435], 'out': [800, 375], 'flag': [800, 300]},
     [dict(signal='ALUControl', x=760, y=488)])
comp('add_target', 'adder', 720, 560, 50, 70, '+', 'EX', {'a': [720, 575], 'b': [720, 615], 'out': [770, 595]})
comp('branch', 'block', 815, 150, 80, 50, 'Logika\nBranch', 'EX', {'flag': [850, 200], 'out': [895, 175]},
     [dict(signal='Branch', x=830, y=138), dict(signal='Jump', x=880, y=138)])
comp('dmem', 'memory', 880, 330, 150, 150, 'Memori\nData', 'MEM', {'addr': [880, 375], 'wd': [880, 440], 'rd': [1030, 390]},
     [dict(signal='MemWrite', x=930, y=318), dict(signal='MemRead', x=990, y=318)])
comp('mux_res', 'mux', 1100, 295, 28, 160, 'MUX', 'WB',
     {'in0': [1100, 315], 'in1': [1100, 355], 'in2': [1100, 395], 'in3': [1100, 435], 'out': [1128, 375]},
     [dict(signal='ResultSrc', x=1114, y=283)])

W = []
def wire(id, pts, label='', kind='data', bits=32):
    W.append(dict(id=id, points=pts, label=label, kind=kind, bits=bits))

wire('pc_imem', [[130, 345], [180, 345]], 'PC')
wire('pc_add4', [[150, 345], [150, 135], [190, 135]], 'PC')
wire('const4', [[165, 175], [190, 175]], '4')
wire('pc4_up', [[240, 155], [260, 155], [260, 30]], 'PC+4')
wire('pc4_to_pcmux', [[260, 30], [14, 30], [14, 310], [30, 310]], 'PC+4')
wire('pc4_to_res', [[260, 30], [1085, 30], [1085, 395], [1100, 395]], 'PC+4')
wire('pcmux_pc', [[58, 345], [80, 345]], 'PCNext')
wire('imem_bus', [[310, 345], [345, 345]], 'Instr')
wire('bus_v', [[345, 95], [345, 560]], 'Instr[31:0]')
wire('bus_ctrl', [[345, 95], [420, 95]], 'op, funct3, funct7', bits=17)
wire('rs1', [[345, 300], [430, 300]], 'rs1 [19:15]', bits=5)
wire('rs2', [[345, 340], [430, 340]], 'rs2 [24:20]', bits=5)
wire('rd', [[345, 380], [430, 380]], 'rd [11:7]', bits=5)
wire('immbits', [[345, 560], [430, 560]], 'Instr[31:7]', bits=25)
wire('rd1_a', [[600, 310], [650, 310]], 'RD1')
wire('rd2_b', [[600, 420], [650, 420]], 'RD2')
wire('rd2_dmem', [[620, 420], [620, 500], [860, 500], [860, 440], [880, 440]], 'WriteData')
wire('pc_bus', [[150, 345], [150, 660], [630, 660], [630, 340], [650, 340]], 'PC')
wire('pc_target', [[630, 575], [720, 575]], 'PC')
wire('imm_b', [[600, 560], [615, 560], [615, 450], [650, 450]], 'ImmExt')
wire('imm_target', [[615, 560], [615, 615], [720, 615]], 'ImmExt')
wire('imm_res', [[615, 560], [615, 690], [1092, 690], [1092, 435], [1100, 435]], 'ImmExt')
wire('a_alu', [[676, 320], [720, 320]], 'SrcA')
wire('b_alu', [[676, 435], [720, 435]], 'SrcB')
wire('alu_dmem', [[800, 375], [880, 375]], 'ALUResult')
wire('alu_res', [[830, 375], [830, 265], [1070, 265], [1070, 315], [1100, 315]], 'ALUResult')
wire('alu_pcmux', [[840, 375], [840, 705], [22, 705], [22, 380], [30, 380]], 'ALUResult')
wire('alu_flag', [[800, 300], [850, 300], [850, 200]], 'Zero/LT', bits=1)
wire('target_pcmux', [[770, 595], [790, 595], [790, 720], [8, 720], [8, 345], [30, 345]], 'PCTarget')
wire('dmem_res', [[1030, 390], [1060, 390], [1060, 355], [1100, 355]], 'ReadData')
wire('result_wb', [[1128, 375], [1160, 375], [1160, 675], [410, 675], [410, 440], [430, 440]], 'Result')

junctions = [[150, 345], [260, 30], [620, 420], [615, 560], [615, 615], [630, 575], [830, 375], [840, 375], [345, 300],
             [345, 340], [345, 380], [345, 345]]
stages = [dict(id='IF', x0=0, x1=335), dict(id='ID', x0=335, x1=640), dict(id='EX', x0=640, x1=870),
          dict(id='MEM', x0=870, x1=1075), dict(id='WB', x0=1075, x1=1280)]

base = ['pc_imem', 'pc_add4', 'const4', 'pc4_up', 'pcmux_pc', 'imem_bus', 'bus_v', 'bus_ctrl']
nextpc = ['pc4_to_pcmux']
act = {
    'R': base + nextpc + ['rs1', 'rs2', 'rd', 'rd1_a', 'rd2_b', 'a_alu', 'b_alu', 'alu_res', 'result_wb'],
    'I-ALU': base + nextpc + ['rs1', 'rd', 'immbits', 'rd1_a', 'imm_b', 'a_alu', 'b_alu', 'alu_res', 'result_wb'],
    'LOAD': base + nextpc + ['rs1', 'rd', 'immbits', 'rd1_a', 'imm_b', 'a_alu', 'b_alu', 'alu_dmem', 'dmem_res', 'result_wb'],
    'STORE': base + nextpc + ['rs1', 'rs2', 'immbits', 'rd1_a', 'imm_b', 'a_alu', 'b_alu', 'alu_dmem', 'rd2_dmem'],
    'BRANCH-NOT-TAKEN': base + nextpc + ['rs1', 'rs2', 'immbits', 'rd1_a', 'rd2_b', 'a_alu', 'b_alu', 'alu_flag',
                                         'pc_bus', 'pc_target', 'imm_target'],
    'BRANCH-TAKEN': base + ['rs1', 'rs2', 'immbits', 'rd1_a', 'rd2_b', 'a_alu', 'b_alu', 'alu_flag', 'pc_bus',
                            'pc_target', 'imm_target', 'target_pcmux'],
    'JAL': base + ['rd', 'immbits', 'pc_bus', 'pc_target', 'imm_target', 'target_pcmux', 'pc4_to_res', 'result_wb'],
    'JALR': base + ['rs1', 'rd', 'immbits', 'rd1_a', 'imm_b', 'a_alu', 'b_alu', 'alu_pcmux', 'pc4_to_res', 'result_wb'],
    'LUI': base + nextpc + ['rd', 'immbits', 'imm_res', 'result_wb'],
    'AUIPC': base + nextpc + ['rd', 'immbits', 'pc_bus', 'imm_b', 'a_alu', 'b_alu', 'alu_res', 'result_wb'],
}
classes = {'R': 'add sub and or xor sll srl sra slt sltu', 'I-ALU': 'addi andi ori xori slti sltiu slli srli srai',
           'LOAD': 'lb lh lw lbu lhu', 'STORE': 'sb sh sw', 'BRANCH': 'beq bne blt bge bltu bgeu',
           'JAL': 'jal', 'JALR': 'jalr', 'LUI': 'lui', 'AUIPC': 'auipc'}
muxSel = {'mux_pc': {'PC+4': 'in0', 'PCTarget': 'in1', 'ALUResult': 'in2'}, 'mux_a': {'rs1': 'in0', 'PC': 'in1'},
          'mux_b': {'rs2': 'in0', 'imm': 'in1'}, 'mux_res': {'ALU': 'in0', 'MEM': 'in1', 'PC+4': 'in2', 'IMM': 'in3'}}
ids = {w['id'] for w in W}
for k, v in act.items(): assert set(v) <= ids, (k, set(v) - ids)
lay = dict(viewBox=[0, 0, 1280, 760], stages=stages, components=C, wires=W, junctions=junctions,
           activeWires=act, instructionClasses=classes, muxSelect=muxSel,
           note='Koordinat dalam unit viewBox. Kabel kontrol TIDAK digambar sebagai garis; tampilkan tag sinyal '
                '(tags) di dekat komponen tujuan, warnanya biru kontrol. Hover tag -> sorot stub di Control Unit.')
json.dump(lay, open(os.path.join(OUT, 'datapath-layout.json'), 'w'), indent=1)

# ---- preview SVG (untuk pengecekan visual saja)
def svg(cls):
    on = set(act[cls])
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 760" width="1280" height="760" font-family="sans-serif">',
         '<rect width="1280" height="760" fill="#F7F8FA"/>']
    tint = ['#EAF3FF', '#F1ECFF', '#FFF2E5', '#EAF8EE', '#FDEAF2']
    for st, t in zip(stages, tint):
        s.append(f'<rect x="{st["x0"]}" y="0" width="{st["x1"]-st["x0"]}" height="760" fill="{t}"/>'
                 f'<text x="{(st["x0"]+st["x1"])/2}" y="750" text-anchor="middle" font-size="16" font-weight="700" fill="#5A6372">{st["id"]}</text>')
    for w in W:
        p = ' '.join(f'{x},{y}' for x, y in w['points'])
        c, sw = ('#F59F00', 3.5) if w['id'] in on else ('#ADB5BD', 2)
        s.append(f'<polyline points="{p}" fill="none" stroke="{c}" stroke-width="{sw}"/>')
    for x, y in junctions: s.append(f'<circle cx="{x}" cy="{y}" r="4" fill="#495057"/>')
    for c in C:
        x, y, w, h = c['x'], c['y'], c['w'], c['h']
        if c['type'] == 'mux':
            s.append(f'<path d="M{x},{y} L{x+w},{y+10} L{x+w},{y+h-10} L{x},{y+h} Z" fill="#fff" stroke="#141821" stroke-width="2"/>')
        elif c['type'] == 'alu':
            s.append(f'<path d="M{x},{y} L{x+w},{y+40} L{x+w},{y+h-40} L{x},{y+h} L{x},{y+h/2+18} L{x+16},{y+h/2} L{x},{y+h/2-18} Z" fill="#fff" stroke="#141821" stroke-width="2"/>')
        elif c['type'] == 'control':
            s.append(f'<ellipse cx="{x+w/2}" cy="{y+h/2}" rx="{w/2}" ry="{h/2}" fill="#fff" stroke="#4C6EF5" stroke-width="2"/>')
        else:
            s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#fff" stroke="#141821" stroke-width="2"/>')
        lines = c['label'].split('\n')
        for i, t in enumerate(lines):
            fs = 11 if c['type'] == 'mux' else 15
            s.append(f'<text x="{x+w/2}" y="{y+h/2+5+(i-(len(lines)-1)/2)*18}" text-anchor="middle" font-size="{fs}" font-weight="600">{t}</text>')
        for t in c['tags']:
            s.append(f'<text x="{t["x"]}" y="{t["y"]}" text-anchor="middle" font-size="11" fill="#4C6EF5" font-weight="700">{t["signal"]}</text>')
    s.append('</svg>')
    return '\n'.join(s)

os.makedirs('/home/claude/preview', exist_ok=True)
for cls in ['R', 'LOAD', 'BRANCH-TAKEN', 'JAL']:
    open(f'/home/claude/preview/dp-{cls}.svg', 'w').write(svg(cls))
print('ok')
