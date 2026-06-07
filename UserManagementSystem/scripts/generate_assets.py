"""Generate logo.png and favicon.ico without external dependencies."""
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "frontend" / "src" / "assets"
PUBLIC = ROOT / "frontend" / "public"

# Brand color #4f46e5
R, G, B = 0x4F, 0x46, 0xE5


def _chunk(tag: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(tag + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)


def create_png(width: int, height: int) -> bytes:
    raw_rows = []
    for y in range(height):
        row = b"\x00"
        for x in range(width):
            # Rounded corners (simple mask)
            margin = min(width, height) // 8
            cx, cy = width / 2, height / 2
            in_corner = (
                (x < margin and y < margin and (margin - x) ** 2 + (margin - y) ** 2 > margin**2 * 0.6)
                or (x >= width - margin and y < margin and (x - (width - margin)) ** 2 + (margin - y) ** 2 > margin**2 * 0.6)
                or (x < margin and y >= height - margin and (margin - x) ** 2 + (y - (height - margin)) ** 2 > margin**2 * 0.6)
                or (x >= width - margin and y >= height - margin and (x - (width - margin)) ** 2 + (y - (height - margin)) ** 2 > margin**2 * 0.6)
            )
            if in_corner:
                row += b"\x00\x00\x00\x00"
            else:
                row += bytes([R, G, B, 255])
        raw_rows.append(row)
    compressed = zlib.compress(b"".join(raw_rows), 9)
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + _chunk(b"IHDR", ihdr)
        + _chunk(b"IDAT", compressed)
        + _chunk(b"IEND", b"")
    )


def create_ico(sizes: list[int]) -> bytes:
    images = []
    for size in sizes:
        png = create_png(size, size)
        images.append((size, png))

    offset = 6 + 16 * len(images)
    header = struct.pack("<HHH", 0, 1, len(images))
    entries = b""
    data = b""
    for size, png in images:
        entries += struct.pack(
            "<BBBBHHII",
            size if size < 256 else 0,
            size if size < 256 else 0,
            0,
            0,
            1,
            32,
            len(png),
            offset + len(data),
        )
        data += png
    return header + entries + data


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)

    logo_path = ASSETS / "logo.png"
    favicon_path = PUBLIC / "favicon.ico"

    logo_path.write_bytes(create_png(64, 64))
    favicon_path.write_bytes(create_ico([16, 32]))

    print(f"Wrote {logo_path}")
    print(f"Wrote {favicon_path}")


if __name__ == "__main__":
    main()
