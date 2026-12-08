// Kleines ZIP ohne Kompression: JPG-Dateien sind bereits komprimiert.

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let value = n;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

function crc32(data: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Baut einen Header aus [Wert, Anzahl Bytes] in Little Endian. */
function header(fields: [number, 2 | 4][]) {
  const bytes = new Uint8Array(fields.reduce((sum, [, size]) => sum + size, 0));
  const view = new DataView(bytes.buffer);
  let offset = 0;

  for (const [value, size] of fields) {
    if (size === 2) view.setUint16(offset, value, true);
    else view.setUint32(offset, value, true);
    offset += size;
  }

  return bytes;
}

const UTF8_NAMES = 0x0800;

export function createZip(files: { name: string; data: Uint8Array }[]) {
  const parts: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = new TextEncoder().encode(file.name);
    const crc = crc32(file.data);
    const size = file.data.length;
    // Version, Flags, Methode, Zeit, Datum (1.1.1980), CRC, Grössen, Namenslänge, Extra
    const common: [number, 2 | 4][] = [
      [20, 2], [UTF8_NAMES, 2], [0, 2], [0, 2], [33, 2],
      [crc, 4], [size, 4], [size, 4], [name.length, 2], [0, 2],
    ];

    const local = header([[0x04034b50, 4], ...common]);
    parts.push(local, name, file.data);

    directory.push(
      header([
        [0x02014b50, 4], [20, 2], ...common,
        [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4],
      ]),
      name
    );

    offset += local.length + name.length + size;
  }

  const directorySize = directory.reduce((sum, part) => sum + part.length, 0);
  const end = header([
    [0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2],
    [directorySize, 4], [offset, 4], [0, 2],
  ]);

  return new Blob([...parts, ...directory, end] as BlobPart[], { type: "application/zip" });
}
