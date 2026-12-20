/**
 * Menilai jawaban satu item kuis untuk semua tipe kuis yang didukung.
 * @param {object} item - Definisi item kuis (mcq, multi, order, match, bits, predict, hotspot).
 * @param {unknown} response - Jawaban pengguna.
 * @returns {{ correct: boolean, detail: string }} Hasil penilaian dan keterangan ringkas.
 */
export function grade(item, response) {
  if (!item || typeof item !== 'object') {
    return { correct: false, detail: 'Item kuis tidak valid.' };
  }

  switch (item.type) {
    case 'mcq':
    case 'predict': {
      const correct = Number(response) === Number(item.answer);
      return {
        correct,
        detail: correct ? 'Pilihan sesuai kunci jawaban.' : 'Pilihan belum sesuai kunci jawaban.',
      };
    }

    case 'multi': {
      const expected = Array.from(new Set((item.answers || []).map(Number))).sort((a, b) => a - b);
      const actual = Array.isArray(response)
        ? Array.from(new Set(response.map(Number))).sort((a, b) => a - b)
        : [];
      const correct =
        expected.length === actual.length &&
        expected.every((val, idx) => val === actual[idx]);
      return {
        correct,
        detail: correct
          ? 'Semua opsi yang benar terpilih.'
          : `Periksa kembali pilihan (${actual.length} dipilih, target ${expected.length}).`,
      };
    }

    case 'order': {
      const expected = Array.isArray(item.items) ? item.items : [];
      const actual = Array.isArray(response) ? response : [];
      const correct =
        expected.length === actual.length &&
        expected.every((val, idx) => String(val) === String(actual[idx]));
      return {
        correct,
        detail: correct ? 'Urutan sudah tepat.' : 'Urutan belum tepat.',
      };
    }

    case 'match': {
      const pairs = Array.isArray(item.pairs) ? item.pairs : [];
      const map = response && typeof response === 'object' ? response : {};
      let matched = 0;
      for (const [left, right] of pairs) {
        if (String(map[left] ?? '') === String(right)) {
          matched += 1;
        }
      }
      const correct = pairs.length > 0 && matched === pairs.length;
      return {
        correct,
        detail: `${matched} dari ${pairs.length} pasangan cocok.`,
      };
    }

    case 'bits': {
      const width = Number(item.width) || 32;
      const mask = width >= 32 ? 0xFFFFFFFF : ((1 << width) - 1) >>> 0;
      const target = (Number(item.target) >>> 0) & mask;
      const actual = (Number(response) >>> 0) & mask;
      const correct = response !== null && response !== undefined && actual === target;
      return {
        correct,
        detail: correct ? 'Pola bit tepat.' : 'Pola bit belum sama dengan target.',
      };
    }

    case 'hotspot': {
      const correct = String(response ?? '') === String(item.answer ?? '');
      return {
        correct,
        detail: correct ? 'Area yang dipilih tepat.' : 'Area yang dipilih belum tepat.',
      };
    }

    default:
      return { correct: false, detail: `Tipe kuis tidak dikenal: ${item.type}` };
  }
}
