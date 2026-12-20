export const SIM_EXAMPLES = [
  {
    "id": "P01-hello",
    "title": "P01 · Halo, RISC-V!",
    "source": ".data\nmsg: .asciz \"Halo, RISC-V!\\n\"\n.text\nmain:\n    la a0, msg          # alamat string\n    li a7, 4            # PrintString\n    ecall\n    li a7, 10           # Exit\n    ecall"
  },
  {
    "id": "P02-sum",
    "title": "P02 · Jumlah 1..10",
    "source": ".text\nmain:\n    li t0, 1            # i\n    li t1, 10           # n\n    li a0, 0            # sum\nloop:\n    add a0, a0, t0\n    addi t0, t0, 1\n    ble t0, t1, loop\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall"
  },
  {
    "id": "P03-array-max",
    "title": "P03-array-max",
    "source": ".data\narr: .word 7, -3, 42, 15, 0, 42, -100, 8\nlen: .word 8\n.text\nmain:\n    la t0, arr\n    la t1, len\n    lw t1, 0(t1)\n    lw a0, 0(t0)        # max = arr[0]\n    li t2, 1            # i = 1\nloop:\n    bge t2, t1, done\n    slli t3, t2, 2\n    add t3, t0, t3\n    lw t4, 0(t3)\n    ble t4, a0, skip\n    mv a0, t4\nskip:\n    addi t2, t2, 1\n    j loop\ndone:\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall"
  },
  {
    "id": "P04-factorial",
    "title": "P04 · Faktorial Rekursif (5!)",
    "source": ".text\nmain:\n    li a0, 5\n    call fact\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall\nfact:\n    addi sp, sp, -16\n    sw ra, 12(sp)\n    sw a0, 8(sp)\n    li t0, 1\n    ble a0, t0, base\n    addi a0, a0, -1\n    call fact\n    lw t1, 8(sp)\n    mul a0, a0, t1\n    j end\nbase:\n    li a0, 1\nend:\n    lw ra, 12(sp)\n    addi sp, sp, 16\n    ret"
  },
  {
    "id": "P05-fibonacci",
    "title": "P05-fibonacci",
    "source": ".data\nspace: .asciz \" \"\n.text\nmain:\n    li s0, 0            # a\n    li s1, 1            # b\n    li s2, 13           # jumlah suku\nloop:\n    beqz s2, done\n    mv a0, s0\n    li a7, 1\n    ecall\n    la a0, space\n    li a7, 4\n    ecall\n    add t0, s0, s1\n    mv s0, s1\n    mv s1, t0\n    addi s2, s2, -1\n    j loop\ndone:\n    li a7, 10\n    ecall"
  },
  {
    "id": "P06-bubble-sort",
    "title": "P06-bubble-sort",
    "source": ".data\narr: .word 5, 2, 9, 1, 5, 6, -3, 0\nn:   .word 8\nsep: .asciz \",\"\n.text\nmain:\n    la s0, arr\n    la t0, n\n    lw s1, 0(t0)\n    addi s2, s1, -1\nouter:\n    blez s2, print\n    li t1, 0\ninner:\n    bge t1, s2, next_outer\n    slli t2, t1, 2\n    add t2, s0, t2\n    lw t3, 0(t2)\n    lw t4, 4(t2)\n    ble t3, t4, no_swap\n    sw t4, 0(t2)\n    sw t3, 4(t2)\nno_swap:\n    addi t1, t1, 1\n    j inner\nnext_outer:\n    addi s2, s2, -1\n    j outer\nprint:\n    li t1, 0\nploop:\n    bge t1, s1, exit\n    slli t2, t1, 2\n    add t2, s0, t2\n    lw a0, 0(t2)\n    li a7, 1\n    ecall\n    addi t5, s1, -1\n    bge t1, t5, skip_sep\n    la a0, sep\n    li a7, 4\n    ecall\nskip_sep:\n    addi t1, t1, 1\n    j ploop\nexit:\n    li a7, 10\n    ecall"
  },
  {
    "id": "P07-strlen",
    "title": "P07-strlen",
    "source": ".data\nstr: .asciz \"RISC-V\"\n.text\nmain:\n    la t0, str\n    li a0, 0\nloop:\n    lbu t1, 0(t0)\n    beqz t1, done\n    addi a0, a0, 1\n    addi t0, t0, 1\n    j loop\ndone:\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall"
  },
  {
    "id": "P08-gcd",
    "title": "P08-gcd",
    "source": ".text\nmain:\n    li a0, 48\n    li a1, 18\nloop:\n    beqz a1, done\n    rem t0, a0, a1\n    mv a0, a1\n    mv a1, t0\n    j loop\ndone:\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall"
  },
  {
    "id": "P09-shift-add-mul",
    "title": "P09-shift-add-mul",
    "source": ".text\nmain:\n    li a0, 13           # yang dikali\n    li a1, 11           # pengali\n    li a2, 0            # hasil\nloop:\n    beqz a1, done\n    andi t0, a1, 1\n    beqz t0, skip\n    add a2, a2, a0\nskip:\n    slli a0, a0, 1\n    srli a1, a1, 1\n    j loop\ndone:\n    mv a0, a2\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall"
  },
  {
    "id": "P10-edge-cases",
    "title": "P10-edge-cases",
    "source": ".data\nbytes: .byte 0x80, 0x7F, 0xFF, 0x01\n.text\nmain:\n    la t0, bytes\n    lb s0, 0(t0)\n    lbu s1, 0(t0)\n    lh s2, 2(t0)\n    lw s3, 0(t0)\n    li t1, -16\n    srai s4, t1, 2\n    srli s5, t1, 2\n    li t2, -1\n    li t3, 1\n    slt s6, t2, t3\n    sltu s7, t2, t3\n    li t4, 7\n    div s8, t4, zero\n    rem s9, t4, zero\n    li t5, 0x80000000\n    li t6, -1\n    div s10, t5, t6\n    rem s11, t5, t6\n    addi zero, zero, 5\n    li a0, 0x12345FFF\n    lui a1, 0xFFFFF\n    mulh a2, t6, t6\n    mulhu a3, t6, t6\n    mulhsu a4, t6, t6\n    auipc a5, 0\n    li a7, 10\n    ecall"
  },
  {
    "id": "P11-strcpy",
    "title": "P11-strcpy",
    "source": ".data\nsrc: .asciz \"Arsitektur\"\ndst: .space 16\n.text\nmain:\n    la a0, dst\n    la a1, src\n    call strcpy\n    la a0, dst\n    li a7, 4\n    ecall\n    li a7, 10\n    ecall\nstrcpy:\n    mv t0, a0\ncopy:\n    lbu t1, 0(a1)\n    sb t1, 0(t0)\n    addi a1, a1, 1\n    addi t0, t0, 1\n    bnez t1, copy\n    ret"
  },
  {
    "id": "P12-print-formats",
    "title": "P12-print-formats",
    "source": ".text\nmain:\n    li a0, 0xCAFE\n    li a7, 34\n    ecall\n    li a0, 10\n    li a7, 11\n    ecall\n    li a0, -1\n    li a7, 36\n    ecall\n    li a0, 10\n    li a7, 11\n    ecall\n    li a0, 5\n    li a7, 35\n    ecall\n    li a0, 3\n    li a7, 93\n    ecall"
  }
];
