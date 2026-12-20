export const DATAPATH_LAYOUT = {
 "viewBox": [
  0,
  0,
  1280,
  760
 ],
 "stages": [
  {
   "id": "IF",
   "x0": 0,
   "x1": 335
  },
  {
   "id": "ID",
   "x0": 335,
   "x1": 640
  },
  {
   "id": "EX",
   "x0": 640,
   "x1": 870
  },
  {
   "id": "MEM",
   "x0": 870,
   "x1": 1075
  },
  {
   "id": "WB",
   "x0": 1075,
   "x1": 1280
  }
 ],
 "components": [
  {
   "id": "mux_pc",
   "type": "mux",
   "x": 30,
   "y": 290,
   "w": 28,
   "h": 110,
   "label": "MUX",
   "stage": "IF",
   "ports": {
    "in0": [
     30,
     310
    ],
    "in1": [
     30,
     345
    ],
    "in2": [
     30,
     380
    ],
    "out": [
     58,
     345
    ]
   },
   "tags": [
    {
     "signal": "PCSrc",
     "x": 44,
     "y": 278
    }
   ]
  },
  {
   "id": "pc",
   "type": "register",
   "x": 80,
   "y": 315,
   "w": 50,
   "h": 60,
   "label": "PC",
   "stage": "IF",
   "ports": {
    "in": [
     80,
     345
    ],
    "out": [
     130,
     345
    ]
   },
   "tags": []
  },
  {
   "id": "add_pc4",
   "type": "adder",
   "x": 190,
   "y": 120,
   "w": 50,
   "h": 70,
   "label": "+",
   "stage": "IF",
   "ports": {
    "a": [
     190,
     135
    ],
    "b": [
     190,
     175
    ],
    "out": [
     240,
     155
    ]
   },
   "tags": []
  },
  {
   "id": "imem",
   "type": "memory",
   "x": 180,
   "y": 280,
   "w": 130,
   "h": 130,
   "label": "Memori\nInstruksi",
   "stage": "IF",
   "ports": {
    "addr": [
     180,
     345
    ],
    "instr": [
     310,
     345
    ]
   },
   "tags": []
  },
  {
   "id": "control",
   "type": "control",
   "x": 420,
   "y": 50,
   "w": 160,
   "h": 90,
   "label": "Control\nUnit",
   "stage": "ID",
   "ports": {
    "in": [
     420,
     95
    ]
   },
   "tags": []
  },
  {
   "id": "regfile",
   "type": "regfile",
   "x": 430,
   "y": 270,
   "w": 170,
   "h": 210,
   "label": "Register\nFile",
   "stage": "ID",
   "ports": {
    "A1": [
     430,
     300
    ],
    "A2": [
     430,
     340
    ],
    "A3": [
     430,
     380
    ],
    "WD3": [
     430,
     440
    ],
    "RD1": [
     600,
     310
    ],
    "RD2": [
     600,
     420
    ]
   },
   "tags": [
    {
     "signal": "RegWrite",
     "x": 515,
     "y": 258
    }
   ]
  },
  {
   "id": "immgen",
   "type": "block",
   "x": 430,
   "y": 530,
   "w": 170,
   "h": 60,
   "label": "Imm Gen",
   "stage": "ID",
   "ports": {
    "in": [
     430,
     560
    ],
    "out": [
     600,
     560
    ]
   },
   "tags": [
    {
     "signal": "ImmSrc",
     "x": 515,
     "y": 518
    }
   ]
  },
  {
   "id": "mux_a",
   "type": "mux",
   "x": 650,
   "y": 285,
   "w": 26,
   "h": 70,
   "label": "MUX",
   "stage": "EX",
   "ports": {
    "in0": [
     650,
     310
    ],
    "in1": [
     650,
     340
    ],
    "out": [
     676,
     320
    ]
   },
   "tags": [
    {
     "signal": "ALUSrcA",
     "x": 663,
     "y": 273
    }
   ]
  },
  {
   "id": "mux_b",
   "type": "mux",
   "x": 650,
   "y": 395,
   "w": 26,
   "h": 70,
   "label": "MUX",
   "stage": "EX",
   "ports": {
    "in0": [
     650,
     420
    ],
    "in1": [
     650,
     450
    ],
    "out": [
     676,
     435
    ]
   },
   "tags": [
    {
     "signal": "ALUSrcB",
     "x": 663,
     "y": 383
    }
   ]
  },
  {
   "id": "alu",
   "type": "alu",
   "x": 720,
   "y": 280,
   "w": 80,
   "h": 190,
   "label": "ALU",
   "stage": "EX",
   "ports": {
    "a": [
     720,
     320
    ],
    "b": [
     720,
     435
    ],
    "out": [
     800,
     375
    ],
    "flag": [
     800,
     300
    ]
   },
   "tags": [
    {
     "signal": "ALUControl",
     "x": 760,
     "y": 488
    }
   ]
  },
  {
   "id": "add_target",
   "type": "adder",
   "x": 720,
   "y": 560,
   "w": 50,
   "h": 70,
   "label": "+",
   "stage": "EX",
   "ports": {
    "a": [
     720,
     575
    ],
    "b": [
     720,
     615
    ],
    "out": [
     770,
     595
    ]
   },
   "tags": []
  },
  {
   "id": "branch",
   "type": "block",
   "x": 815,
   "y": 150,
   "w": 80,
   "h": 50,
   "label": "Logika\nBranch",
   "stage": "EX",
   "ports": {
    "flag": [
     850,
     200
    ],
    "out": [
     895,
     175
    ]
   },
   "tags": [
    {
     "signal": "Branch",
     "x": 830,
     "y": 138
    },
    {
     "signal": "Jump",
     "x": 880,
     "y": 138
    }
   ]
  },
  {
   "id": "dmem",
   "type": "memory",
   "x": 880,
   "y": 330,
   "w": 150,
   "h": 150,
   "label": "Memori\nData",
   "stage": "MEM",
   "ports": {
    "addr": [
     880,
     375
    ],
    "wd": [
     880,
     440
    ],
    "rd": [
     1030,
     390
    ]
   },
   "tags": [
    {
     "signal": "MemWrite",
     "x": 930,
     "y": 318
    },
    {
     "signal": "MemRead",
     "x": 990,
     "y": 318
    }
   ]
  },
  {
   "id": "mux_res",
   "type": "mux",
   "x": 1100,
   "y": 295,
   "w": 28,
   "h": 160,
   "label": "MUX",
   "stage": "WB",
   "ports": {
    "in0": [
     1100,
     315
    ],
    "in1": [
     1100,
     355
    ],
    "in2": [
     1100,
     395
    ],
    "in3": [
     1100,
     435
    ],
    "out": [
     1128,
     375
    ]
   },
   "tags": [
    {
     "signal": "ResultSrc",
     "x": 1114,
     "y": 283
    }
   ]
  }
 ],
 "wires": [
  {
   "id": "pc_imem",
   "points": [
    [
     130,
     345
    ],
    [
     180,
     345
    ]
   ],
   "label": "PC",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "pc_add4",
   "points": [
    [
     150,
     345
    ],
    [
     150,
     135
    ],
    [
     190,
     135
    ]
   ],
   "label": "PC",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "const4",
   "points": [
    [
     165,
     175
    ],
    [
     190,
     175
    ]
   ],
   "label": "4",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "pc4_up",
   "points": [
    [
     240,
     155
    ],
    [
     260,
     155
    ],
    [
     260,
     30
    ]
   ],
   "label": "PC+4",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "pc4_to_pcmux",
   "points": [
    [
     260,
     30
    ],
    [
     14,
     30
    ],
    [
     14,
     310
    ],
    [
     30,
     310
    ]
   ],
   "label": "PC+4",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "pc4_to_res",
   "points": [
    [
     260,
     30
    ],
    [
     1085,
     30
    ],
    [
     1085,
     395
    ],
    [
     1100,
     395
    ]
   ],
   "label": "PC+4",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "pcmux_pc",
   "points": [
    [
     58,
     345
    ],
    [
     80,
     345
    ]
   ],
   "label": "PCNext",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "imem_bus",
   "points": [
    [
     310,
     345
    ],
    [
     345,
     345
    ]
   ],
   "label": "Instr",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "bus_v",
   "points": [
    [
     345,
     95
    ],
    [
     345,
     560
    ]
   ],
   "label": "Instr[31:0]",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "bus_ctrl",
   "points": [
    [
     345,
     95
    ],
    [
     420,
     95
    ]
   ],
   "label": "op, funct3, funct7",
   "kind": "data",
   "bits": 17
  },
  {
   "id": "rs1",
   "points": [
    [
     345,
     300
    ],
    [
     430,
     300
    ]
   ],
   "label": "rs1 [19:15]",
   "kind": "data",
   "bits": 5
  },
  {
   "id": "rs2",
   "points": [
    [
     345,
     340
    ],
    [
     430,
     340
    ]
   ],
   "label": "rs2 [24:20]",
   "kind": "data",
   "bits": 5
  },
  {
   "id": "rd",
   "points": [
    [
     345,
     380
    ],
    [
     430,
     380
    ]
   ],
   "label": "rd [11:7]",
   "kind": "data",
   "bits": 5
  },
  {
   "id": "immbits",
   "points": [
    [
     345,
     560
    ],
    [
     430,
     560
    ]
   ],
   "label": "Instr[31:7]",
   "kind": "data",
   "bits": 25
  },
  {
   "id": "rd1_a",
   "points": [
    [
     600,
     310
    ],
    [
     650,
     310
    ]
   ],
   "label": "RD1",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "rd2_b",
   "points": [
    [
     600,
     420
    ],
    [
     650,
     420
    ]
   ],
   "label": "RD2",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "rd2_dmem",
   "points": [
    [
     620,
     420
    ],
    [
     620,
     500
    ],
    [
     860,
     500
    ],
    [
     860,
     440
    ],
    [
     880,
     440
    ]
   ],
   "label": "WriteData",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "pc_bus",
   "points": [
    [
     150,
     345
    ],
    [
     150,
     660
    ],
    [
     630,
     660
    ],
    [
     630,
     340
    ],
    [
     650,
     340
    ]
   ],
   "label": "PC",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "pc_target",
   "points": [
    [
     630,
     575
    ],
    [
     720,
     575
    ]
   ],
   "label": "PC",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "imm_b",
   "points": [
    [
     600,
     560
    ],
    [
     615,
     560
    ],
    [
     615,
     450
    ],
    [
     650,
     450
    ]
   ],
   "label": "ImmExt",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "imm_target",
   "points": [
    [
     615,
     560
    ],
    [
     615,
     615
    ],
    [
     720,
     615
    ]
   ],
   "label": "ImmExt",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "imm_res",
   "points": [
    [
     615,
     560
    ],
    [
     615,
     690
    ],
    [
     1092,
     690
    ],
    [
     1092,
     435
    ],
    [
     1100,
     435
    ]
   ],
   "label": "ImmExt",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "a_alu",
   "points": [
    [
     676,
     320
    ],
    [
     720,
     320
    ]
   ],
   "label": "SrcA",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "b_alu",
   "points": [
    [
     676,
     435
    ],
    [
     720,
     435
    ]
   ],
   "label": "SrcB",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "alu_dmem",
   "points": [
    [
     800,
     375
    ],
    [
     880,
     375
    ]
   ],
   "label": "ALUResult",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "alu_res",
   "points": [
    [
     830,
     375
    ],
    [
     830,
     265
    ],
    [
     1070,
     265
    ],
    [
     1070,
     315
    ],
    [
     1100,
     315
    ]
   ],
   "label": "ALUResult",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "alu_pcmux",
   "points": [
    [
     840,
     375
    ],
    [
     840,
     705
    ],
    [
     22,
     705
    ],
    [
     22,
     380
    ],
    [
     30,
     380
    ]
   ],
   "label": "ALUResult",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "alu_flag",
   "points": [
    [
     800,
     300
    ],
    [
     850,
     300
    ],
    [
     850,
     200
    ]
   ],
   "label": "Zero/LT",
   "kind": "data",
   "bits": 1
  },
  {
   "id": "target_pcmux",
   "points": [
    [
     770,
     595
    ],
    [
     790,
     595
    ],
    [
     790,
     720
    ],
    [
     8,
     720
    ],
    [
     8,
     345
    ],
    [
     30,
     345
    ]
   ],
   "label": "PCTarget",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "dmem_res",
   "points": [
    [
     1030,
     390
    ],
    [
     1060,
     390
    ],
    [
     1060,
     355
    ],
    [
     1100,
     355
    ]
   ],
   "label": "ReadData",
   "kind": "data",
   "bits": 32
  },
  {
   "id": "result_wb",
   "points": [
    [
     1128,
     375
    ],
    [
     1160,
     375
    ],
    [
     1160,
     675
    ],
    [
     410,
     675
    ],
    [
     410,
     440
    ],
    [
     430,
     440
    ]
   ],
   "label": "Result",
   "kind": "data",
   "bits": 32
  }
 ],
 "junctions": [
  [
   150,
   345
  ],
  [
   260,
   30
  ],
  [
   620,
   420
  ],
  [
   615,
   560
  ],
  [
   615,
   615
  ],
  [
   630,
   575
  ],
  [
   830,
   375
  ],
  [
   840,
   375
  ],
  [
   345,
   300
  ],
  [
   345,
   340
  ],
  [
   345,
   380
  ],
  [
   345,
   345
  ]
 ],
 "activeWires": {
  "R": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "pc4_to_pcmux",
   "rs1",
   "rs2",
   "rd",
   "rd1_a",
   "rd2_b",
   "a_alu",
   "b_alu",
   "alu_res",
   "result_wb"
  ],
  "I-ALU": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "pc4_to_pcmux",
   "rs1",
   "rd",
   "immbits",
   "rd1_a",
   "imm_b",
   "a_alu",
   "b_alu",
   "alu_res",
   "result_wb"
  ],
  "LOAD": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "pc4_to_pcmux",
   "rs1",
   "rd",
   "immbits",
   "rd1_a",
   "imm_b",
   "a_alu",
   "b_alu",
   "alu_dmem",
   "dmem_res",
   "result_wb"
  ],
  "STORE": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "pc4_to_pcmux",
   "rs1",
   "rs2",
   "immbits",
   "rd1_a",
   "imm_b",
   "a_alu",
   "b_alu",
   "alu_dmem",
   "rd2_dmem"
  ],
  "BRANCH-NOT-TAKEN": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "pc4_to_pcmux",
   "rs1",
   "rs2",
   "immbits",
   "rd1_a",
   "rd2_b",
   "a_alu",
   "b_alu",
   "alu_flag",
   "pc_bus",
   "pc_target",
   "imm_target"
  ],
  "BRANCH-TAKEN": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "rs1",
   "rs2",
   "immbits",
   "rd1_a",
   "rd2_b",
   "a_alu",
   "b_alu",
   "alu_flag",
   "pc_bus",
   "pc_target",
   "imm_target",
   "target_pcmux"
  ],
  "JAL": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "rd",
   "immbits",
   "pc_bus",
   "pc_target",
   "imm_target",
   "target_pcmux",
   "pc4_to_res",
   "result_wb"
  ],
  "JALR": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "rs1",
   "rd",
   "immbits",
   "rd1_a",
   "imm_b",
   "a_alu",
   "b_alu",
   "alu_pcmux",
   "pc4_to_res",
   "result_wb"
  ],
  "LUI": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "pc4_to_pcmux",
   "rd",
   "immbits",
   "imm_res",
   "result_wb"
  ],
  "AUIPC": [
   "pc_imem",
   "pc_add4",
   "const4",
   "pc4_up",
   "pcmux_pc",
   "imem_bus",
   "bus_v",
   "bus_ctrl",
   "pc4_to_pcmux",
   "rd",
   "immbits",
   "pc_bus",
   "imm_b",
   "a_alu",
   "b_alu",
   "alu_res",
   "result_wb"
  ]
 },
 "instructionClasses": {
  "R": "add sub and or xor sll srl sra slt sltu",
  "I-ALU": "addi andi ori xori slti sltiu slli srli srai",
  "LOAD": "lb lh lw lbu lhu",
  "STORE": "sb sh sw",
  "BRANCH": "beq bne blt bge bltu bgeu",
  "JAL": "jal",
  "JALR": "jalr",
  "LUI": "lui",
  "AUIPC": "auipc"
 },
 "muxSelect": {
  "mux_pc": {
   "PC+4": "in0",
   "PCTarget": "in1",
   "ALUResult": "in2"
  },
  "mux_a": {
   "rs1": "in0",
   "PC": "in1"
  },
  "mux_b": {
   "rs2": "in0",
   "imm": "in1"
  },
  "mux_res": {
   "ALU": "in0",
   "MEM": "in1",
   "PC+4": "in2",
   "IMM": "in3"
  }
 },
 "note": "Koordinat dalam unit viewBox. Kabel kontrol TIDAK digambar sebagai garis; tampilkan tag sinyal (tags) di dekat komponen tujuan, warnanya biru kontrol. Hover tag -> sorot stub di Control Unit."
};
