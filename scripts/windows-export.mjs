import { constants, copyFileSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";

// Next 16.4 on Windows leaves nested route segments in directories.
// Static prefetch requests the same dotted filename produced on Linux.
if (process.platform === "win32") {
  const files = readdirSync("out", { recursive: true });
  for (const file of files) {
    if (!file.endsWith(`${sep}__PAGE__.txt`)) continue;
    const parts = file.split(sep);
    const start = parts.findIndex((part) => part.startsWith("__next."));
    if (start < 0) continue;
    const flat = join(...parts.slice(0, start), parts.slice(start).join("."));
    if (!files.includes(flat)) {
      copyFileSync(join("out", file), join("out", flat), constants.COPYFILE_EXCL);
    }
  }
}
