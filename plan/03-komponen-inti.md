# 03 — Komponen Inti (API)

Semua modul dibangun di atas API ini. Bangun di Fase 1 (UI) dan Fase 3/6/7 (core). Jangan membuat komponen duplikat di halaman — perluas komponen bersama jika perlu (dengan opsi baru, tanpa merusak pemakai lama).

## A. Core (logika murni — `site/assets/js/core/`, wajib unit test)

### bits.js
```js
toU32(n) → number            // n >>> 0
toS32(n) → number            // n | 0
signExtend(value, bits) → s32
zeroExtend(value, bits) → u32
getBits(value, hi, lo) → u32
setBits(value, hi, lo, field) → u32
toHex(value, digits = 8) → "0x0000002A"      // huruf besar
toBin(value, bits = 32, group = 0) → "0010 1010" jika group=4
parseNumber(str) → { ok, value, error }      // "42", "-5", "0x2A", "0b101", "'A'"
fitsSigned(value, bits), fitsUnsigned(value, bits) → boolean
addWithFlags(a, b, bits) → { result, carry, overflow, zero, negative }
```
Tes: `plan/golden/numbers.json`.

### isa.js (data)
`INSTRUCTIONS`: array objek `{ mnemonic, fmt, opcode, funct3, funct7, ext:'I'|'M', category, syntax, semantics, desc }` untuk 48 instruksi RV32IM (lihat tabel di 04-referensi). `REGISTERS`: 32 objek `{ num, abi, alias?, role, saver:'caller'|'callee'|null }`. `PSEUDO`: daftar pseudo-instruksi + ekspansi. `FIELD_LAYOUT[fmt]`: daftar field `{ name, hi, lo, colorVar }` per format. `IMM_MAP[fmt]`: pemetaan bit instruksi → bit immediate (untuk animasi).

### encoder.js
```js
encode({ mnemonic, rd, rs1, rs2, imm }) → { ok, word, error }
decode(word) → { ok, mnemonic, fmt, rd, rs1, rs2, imm, fields } | { ok:false, error:'not-32bit'|'unknown-opcode'|'illegal'|'unsupported' }
formatAsm(decoded, { abi = false }) → string           // format kanonik di 04-referensi §3
fieldsOf(word, fmt) → [{ name, hi, lo, value }]
```
Tes: `plan/golden/encoding.json` (65 valid + 10 invalid) — `encode` dari field, `decode(hex)` → `asm` & `asmAbi` persis sama.

### assembler.js
```js
assemble(source) → {
  ok, errors: [{ line, code, message, hint }],
  text: [{ addr, word, line, source, asm, expandedFrom? }],
  data: Uint8Array, dataBase, symbols: { label: addr }, entry
}
```
Error berhenti pada error pertama (cukup untuk pemula) tetapi `errors` berupa array agar bisa diperluas. Kode error & pesan: 04-referensi §5. Tes: `programs.json` (`listing`, `symbols`, `textWords`, `errors`).

### memory.js
Memori byte sparse (Map halaman 4 KiB → Uint8Array). `loadByte/Half/Word(addr, signed)`, `storeByte/Half/Word`, `readBytes(addr, n)`, `snapshot()`, `onWrite(cb)`; cek alignment dilakukan oleh cpu.js.

### cpu.js
```js
createCPU({ program }) → cpu
cpu.step() → StepResult {
  pc, word, decoded, nextPc, taken,
  changes: { regs: [{ r, old, new }], mem: [{ addr, size, old, new }] },
  output: string,                  // output ecall langkah ini
  status: null | 'exit' | 'end-of-text' | 'breakpoint' | 'error', error?: { code, pc, line }
}
cpu.run({ maxSteps = 100000, breakpoints = Set<addr>, chunk = 2000 }) → Promise   // cicil per chunk via setTimeout agar UI tidak beku
cpu.undo() → boolean               // mundur satu langkah (riwayat maks 10 000 langkah)
cpu.reset()
cpu.state → { pc, regs: Uint32Array(32), steps, output, status, exitCode }
cpu.trace → [{ pc, decoded, taken }] // untuk pipeline
```
Tes: `programs.json` — status, exitCode, output, steps, pc, 32 register; `memWords` untuk P06.

### explain.js
`explainStep(stepResult, { abi:true }) → string` — kalimat narasi Indonesia (templat di 04-referensi §8).

### logic.js
Gerbang (`and, or, not, xor, nand, nor` untuk 0/1), `halfAdder`, `fullAdder(a,b,cin) → {sum,cout}`, `rippleAdd(aBits, bBits, cin) → { sumBits, carries[], stageDelays[] }`, `mux(sel, inputs)`, `decoder(nBits, value) → one-hot[]`, `dff` model (state + `tick(rising, d)`).

### alu.js
`ALU_OPS` = ADD, SUB, AND, OR, XOR, SLL, SRL, SRA, SLT, SLTU (kode 4-bit konvensi situs: lihat 04-referensi §9). `alu(op, a, b) → { result, zero }`.

### datapath.js
`classOf(mnemonic) → 'R'|'I-ALU'|'LOAD'|'STORE'|'BRANCH'|'JAL'|'JALR'|'LUI'|'AUIPC'|null`
`controlFor(mnemonic) → sinyal` (persis `plan/golden/control.json`)
`activeWires(mnemonic, taken) → string[]` (dari `datapath-layout.json > activeWires`, BRANCH → `BRANCH-TAKEN`/`BRANCH-NOT-TAKEN`)
`wireValues(cpuBefore, stepResult) → { wireId: number }` (nilai yang ditampilkan di token).

### pipeline.js
`schedule(trace, textByAddr, { forwarding }) → { rows, flushed, totalCycles, instructions, stallCycles, flushCycles, cpi }` — algoritma persis 04-referensi §10. `occupancy(schedule, cycle) → { IF, ID, EX, MEM, WB }` (indeks baris, `'bubble'`, atau `{ flushed }`). Tes: `pipeline.json`.

### predictor.js
`simulate(pattern, '1bit'|'2bit') → { predictions, statesAfter, mispredicts }`. Tes: `predictor.json`.

### cache.js
`createCache({ sizeBytes, blockBytes, ways, policy:'LRU'|'FIFO', write:'WB-WA'|'WT-NWA' })`, `split(addr) → { tag, index, offset }`, `access(addr, op) → { hit, set, tag, way, kind, evictedTag }`, `stats()`, `lines()` (untuk render). Tes: `cache.json`.

### perf.js
`cpuTime({ ic, cpi, clockHz })`, `avgCpi(mix)`, `amdahl(f, s)`, `amat(hit, missRate, penalty)`, `speedup(tOld, tNew)`.

### quiz-logic.js & rng.js
`grade(item, response) → { correct, detail }` untuk tipe `mcq|multi|order|match|bits|predict|hotspot`. `rng.js`: `mulberry32(seed)`, `hashString(s)`, `shuffle(arr, rand)`.

## B. UI (DOM — `site/assets/js/ui/`)

| Komponen | API ringkas | Catatan wajib |
|---|---|---|
| `dom.js` | `h(tag, attrs, ...children)`, `qs`, `qsa`, `on(el, ev, fn) → off` | `h` men-set atribut aman (tanpa innerHTML untuk data pengguna) |
| `bitrow.js` | `mountBitRow(el, { width, value, fields?, editable, showIndex, groupBy, onChange, ariaLabel })` → `{ set, get, highlight(hi,lo,cls), flash(bits) }` | MSB di kiri. Tiap bit `<button role="switch" aria-checked>`; panah ←/→ pindah fokus, Spasi/Enter toggle |
| `number-input.js` | `mountNumberInput(el, { bits, signed, value, onChange })` | 3 tampilan tersinkron Des/Hex/Bin + tombol −1, +1, ≪1, ≫1, NOT, Acak; validasi dengan pesan ramah |
| `stepper.js` | `mountStepper(el, { total, onStep(i), autoplayMs, label(i) })` → `{ goto, next, prev, play, pause, reset, index }` | Tombol ⏮ ◀ ▶/⏸ ▶| + slider kecepatan 0.5×–4×; ←/→/Spasi saat stage fokus |
| `narrator.js` | `createNarrator(el)` → `{ say(text, tone), clear() }` | `aria-live="polite"`, riwayat 5 |
| `quiz.js` | `mountQuiz(el, { id, mode:'checkpoint'|'final', items, passScore:70, onFinish })` | Tipe item di 04-referensi §12; skor = benar pada percobaan pertama; tombol "Ulangi kuis" |
| `tooltip.js` | `attachTooltip(target, content)` | muncul saat hover DAN fokus; Esc menutup |
| `tabs.js`, `controls.js` | tabs, segmented, slider berlabel, toggle | slider: `<input type=range>` + nilai terlihat |
| `register-view.js` | `mountRegisterView(el, { cpu, mode:'abi'|'x', format:'hex'|'dec' })` → `{ update(changes) }` | flash register berubah; x0 diberi ikon gembok |
| `memory-view.js` | `mountMemoryView(el, { memory, start, rows, unit:'byte'|'word' })` | lompat ke alamat/segmen; sorot akses terakhir (baca biru, tulis amber) |
| `code-editor.js` | `mountCodeEditor(el, { value, onChange, errors })` | textarea + overlay highlight (mnemonic, register, angka, label, komentar, direktif, string), nomor baris, gutter breakpoint, Tab = 4 spasi |
| `code-view.js` | baris read-only dengan sorotan baris aktif & panah lompatan | |
| `svg.js` | `wire()`, `highlightWires(ids)`, `animateToken(path, label, ms)`, `mountZoomPan(el)` | |
| `datapath-view.js` | `mountDatapath(el, { layout, mode:'single'|'pipeline' })` → `{ showInstruction(stepResult, cpuBefore), setPhase(p), setFault(signal, value) }` | dirender dari `data/datapath-layout.js` |
| `pipeline-grid.js` | `mountPipelineGrid(el, { schedule, cycle })` | baris instruksi × kolom siklus; garis vertikal "sekarang"; stall/flush arsir |
| `waveform.js` | `mountWaveform(el, { signals, cycles })` | timing diagram ala logic analyzer |
| `cache-view.js` | `mountCacheView(el, { cache })` → `{ animateAccess(result) }` | |
| `flipcard.js` | kartu miskonsepsi (depan: mitos, belakang: fakta) | bisa dibalik dengan klik/Enter |
| `simulator.js` | `mountSimulator(el, { source, compact:false, missions? })` | editor + toolbar + register + memori + konsol + listing + panel penjelasan |
| `mini-sim.js` | `mountMiniSim(el, { source, showRegs:[...], showMem? })` | versi ringkas untuk modul M08–M11 (read-only code, stepper, register terpilih) |

## C. App (`site/assets/js/app/`)
- `shell.js > initPage({ moduleId? })`: render header (logo, judul situs, menu bab, pencarian ringkas opsional, tombol tema, tombol pengaturan gerak), footer (lisensi, link repo, versi), TOC, prev/next, mount kuis dari `data-quiz`, glosarium, section tracker. Juga banner "Beta" sampai fase 9.
- `section-tracker.js`: IntersectionObserver → `progress.markSectionSeen`.
- `glossary.js`: setiap `<span class="term" data-term="id">` diberi tooltip definisi + tautan ke glosarium.
- `settings.js`, `progress.js`: lihat 01-arsitektur §5.

## D. Galeri komponen
`site/dev/komponen.html` menampilkan setiap komponen UI dalam beberapa keadaan (default, fokus, error, tema gelap). Dipakai untuk screenshot QA di Fase 1 sebelum modul dibangun.
