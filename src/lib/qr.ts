/**
 * Minimal dependency-free ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level L, Versions 1–4).
 * Supports URLs up to 78 UTF-8 bytes cleanly for scannable storefront SVG QR codes.
 */

interface VersionSpec {
  version: number;
  size: number;
  totalDataBytes: number;
  ecBytesPerBlock: number;
  alignCenters: number[];
}

const VERSIONS: VersionSpec[] = [
  { version: 1, size: 21, totalDataBytes: 19, ecBytesPerBlock: 7, alignCenters: [] },
  { version: 2, size: 25, totalDataBytes: 34, ecBytesPerBlock: 10, alignCenters: [6, 18] },
  { version: 3, size: 29, totalDataBytes: 55, ecBytesPerBlock: 15, alignCenters: [6, 22] },
  { version: 4, size: 33, totalDataBytes: 80, ecBytesPerBlock: 20, alignCenters: [6, 26] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: number[], ecCount: number): number[] {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Array(ecCount).fill(0);
  for (const byte of data) {
    const factor = byte ^ res[0];
    res.shift();
    res.push(0);
    for (let i = 0; i < ecCount; i++) {
      res[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return res;
}

function pushBits(bits: number[], value: number, count: number): void {
  for (let i = count - 1; i >= 0; i--) {
    bits.push((value >>> i) & 1);
  }
}

function encodeData(text: string, spec: VersionSpec): number[] {
  const bytes = new TextEncoder().encode(text);
  const bits: number[] = [];

  pushBits(bits, 0b0100, 4);
  pushBits(bits, bytes.length, 8);
  for (const b of bytes) pushBits(bits, b, 8);

  const maxBits = spec.totalDataBytes * 8;
  const terminator = Math.min(4, maxBits - bits.length);
  pushBits(bits, 0, terminator);

  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    dataBytes.push(val);
  }

  const pads = [0xec, 0x11];
  let p = 0;
  while (dataBytes.length < spec.totalDataBytes) {
    dataBytes.push(pads[p % 2]);
    p++;
  }

  const ecBytes = rsComputeEc(dataBytes, spec.ecBytesPerBlock);
  return [...dataBytes, ...ecBytes];
}

function placeFinder(grid: (boolean | null)[][], r: number, c: number): void {
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const rr = r + dr;
      const cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= grid.length || cc >= grid.length) continue;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      if (!inOuter) {
        grid[rr][cc] = false;
      } else {
        const isDark =
          dr === 0 ||
          dr === 6 ||
          dc === 0 ||
          dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
        grid[rr][cc] = isDark;
      }
    }
  }
}

function placeAlignment(grid: (boolean | null)[][], r: number, c: number): void {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const isDark =
        Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
      grid[r + dr][c + dc] = isDark;
    }
  }
}

function computeFormatBits(ecLevelBits: number, mask: number): number {
  const data = (ecLevelBits << 3) | mask;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

export function generateQrMatrix(text: string): boolean[][] {
  const byteLen = new TextEncoder().encode(text).length;
  const spec = VERSIONS.find((v) => byteLen + 2 <= v.totalDataBytes);
  if (!spec) {
    throw new Error(`QR payload too long (${byteLen} bytes)`);
  }

  const n = spec.size;
  const grid: (boolean | null)[][] = Array.from({ length: n }, () =>
    Array<boolean | null>(n).fill(null)
  );

  placeFinder(grid, 0, 0);
  placeFinder(grid, 0, n - 7);
  placeFinder(grid, n - 7, 0);

  for (const r of spec.alignCenters) {
    for (const c of spec.alignCenters) {
      if (grid[r][c] !== null) continue;
      placeAlignment(grid, r, c);
    }
  }

  for (let i = 8; i < n - 8; i++) {
    const dark = i % 2 === 0;
    if (grid[6][i] === null) grid[6][i] = dark;
    if (grid[i][6] === null) grid[i][6] = dark;
  }

  grid[4 * spec.version + 9][8] = true;

  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      if (grid[8][i] === null) grid[8][i] = false;
      if (grid[i][8] === null) grid[i][8] = false;
    }
  }
  for (let i = 0; i < 8; i++) {
    if (grid[8][n - 1 - i] === null) grid[8][n - 1 - i] = false;
    if (i < 7 && grid[n - 1 - i][8] === null) grid[n - 1 - i][8] = false;
  }

  const codewords = encodeData(text, spec);
  const dataBits: boolean[] = [];
  for (const cw of codewords) {
    for (let i = 7; i >= 0; i--) dataBits.push(((cw >>> i) & 1) === 1);
  }

  let bitIdx = 0;
  let upward = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < n; i++) {
      const r = upward ? n - 1 - i : i;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (grid[r][c] !== null) continue;
        const bit = bitIdx < dataBits.length ? dataBits[bitIdx++] : false;
        const masked = (r + c) % 2 === 0 ? !bit : bit;
        grid[r][c] = masked;
      }
    }
    upward = !upward;
  }

  const fmt = computeFormatBits(0b01, 0);
  const fmtBit = (i: number) => ((fmt >>> i) & 1) === 1;

  for (let i = 0; i <= 5; i++) grid[8][i] = fmtBit(14 - i);
  grid[8][7] = fmtBit(8);
  grid[8][8] = fmtBit(7);
  grid[7][8] = fmtBit(6);
  for (let i = 0; i <= 5; i++) grid[5 - i][8] = fmtBit(i);

  for (let i = 0; i < 8; i++) grid[8][n - 1 - i] = fmtBit(i);
  for (let i = 0; i < 7; i++) grid[n - 1 - i][8] = fmtBit(14 - i);

  return grid.map((row) => row.map((cell) => Boolean(cell)));
}

/**
 * Merges all dark QR modules into a single SVG path `d` attribute,
 * collapsing 300+ `<rect>` nodes into 1 element with zero hairline seams.
 */
export function qrMatrixToPath(matrix: boolean[][], quiet = 2): string {
  const parts: string[] = [];
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    let c = 0;
    while (c < row.length) {
      if (!row[c]) {
        c++;
        continue;
      }
      const start = c;
      while (c < row.length && row[c]) c++;
      const runWidth = c - start;
      parts.push(`M${start + quiet} ${r + quiet}h${runWidth}v1h-${runWidth}z`);
    }
  }
  return parts.join('');
}
