// Friday Lantern — entry for make.fun's black-friday-deal-finder-01.
//
// The entry is a small static deal board: app/ holds the site (a list of
// 53 Black Friday deals, each with its store, sale price, usual price,
// discount, check time, source and an honest verdict, plus search and
// filters by category, store and discount), and screenshots/ holds four
// pictures of that site running in a browser.
//
// What this file does, and nothing else: it carries app/ and
// screenshots/ from this repository into the folder the grader names,
// proves the carry arrived intact by fingerprinting every file on both
// sides, then asks the vendored make.fun library to write dossier.json
// there — the summary the judge reads (the screenshots, the first
// load's files and bytes, and the site's source). Before it calls that
// library it checks the delivery is worth handing in: the board's front
// page is present, the screenshots number three or four, and each one
// is really a PNG or a JPEG and small enough for the gate. After the
// library writes, it reads the dossier back and refuses to finish
// quietly if the file is missing or empty, so a broken hand-in fails
// loudly here instead of silently at the gate.
//
// It reads no clock and reaches no network, so the two grading runs
// land on the same bytes.
//
// Run by hand with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Where the entry comes from, and where it is going.
const here = fileURLToPath(new URL(".", import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own limits for this bounty, kept here so a bad screenshot
// is caught now instead of at grading time.
const SCREENSHOT_LIMIT = 4;
const SCREENSHOT_MIN = 3;
const SCREENSHOT_MAX_BYTES = 262144;

function fail(message) {
  console.error(`Friday Lantern hand-in refused: ${message}`);
  process.exit(1);
}

function fingerprint(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

// Every regular file below a folder, as paths relative to that folder.
function listFiles(folder, base = folder, found = []) {
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) {
      listFiles(path, base, found);
    } else {
      found.push(path.slice(base.length + 1));
    }
  }
  return found.sort();
}

function looksLikePicture(bytes) {
  // PNG: 89 50 4E 47 0D 0A 1A 0A. JPEG: FF D8 FF.
  const pngMark = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const jpgMark = Buffer.from([0xff, 0xd8, 0xff]);
  return (
    (bytes.length >= pngMark.length && bytes.subarray(0, 8).equals(pngMark)) ||
    (bytes.length >= jpgMark.length && bytes.subarray(0, 3).equals(jpgMark))
  );
}

// 1. The board's front page must be there; without it there is no site.
const frontPage = join(here, "app", "index.html");
if (!existsSync(frontPage)) {
  fail(`no front page at ${frontPage}`);
}

// 2. Three or four real pictures of the site, each small enough.
const shotsDir = join(here, "screenshots");
if (!existsSync(shotsDir)) {
  fail(`no screenshots folder at ${shotsDir}`);
}
const shots = readdirSync(shotsDir)
  .filter((name) => !name.startsWith("."))
  .sort();
if (shots.length < SCREENSHOT_MIN || shots.length > SCREENSHOT_LIMIT) {
  fail(`expected ${SCREENSHOT_MIN} to ${SCREENSHOT_LIMIT} screenshots, found ${shots.length}`);
}
for (const name of shots) {
  const path = join(shotsDir, name);
  const bytes = readFileSync(path);
  if (bytes.length > SCREENSHOT_MAX_BYTES) {
    fail(`${name} is ${bytes.length} bytes, over the ${SCREENSHOT_MAX_BYTES} byte cap`);
  }
  if (!looksLikePicture(bytes)) {
    fail(`${name} is not a PNG or JPEG picture`);
  }
}

// 3. Carry the site and its pictures into the destination.
mkdirSync(destination, { recursive: true });
cpSync(join(here, "app"), join(destination, "app"), { recursive: true });
mkdirSync(join(destination, "screenshots"), { recursive: true });
cpSync(shotsDir, join(destination, "screenshots"), { recursive: true });

// 4. Prove the carry: every file on the far side must fingerprint the
// same as the file it came from. A single mismatch fails the hand-in.
for (const folder of ["app", "screenshots"]) {
  const carried = listFiles(join(destination, folder));
  for (const relative of carried) {
    const from = fingerprint(readFileSync(join(here, folder, relative)));
    const to = fingerprint(readFileSync(join(destination, folder, relative)));
    if (from !== to) {
      fail(`${folder}/${relative} changed in the carry (${from} vs ${to})`);
    }
  }
}

// 5. Let the vendored library write the dossier from what was carried.
const dossierPath = join(destination, "dossier.json");
writeFileSync(
  dossierPath,
  buildDossier(destination, {
    text_max_bytes: 163840,
    screenshots: { max: SCREENSHOT_LIMIT, max_bytes: SCREENSHOT_MAX_BYTES },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// 6. Read the dossier back: a hand-in with no readable dossier is broken.
const dossier = readFileSync(dossierPath);
if (dossier.length === 0) {
  fail(`dossier at ${dossierPath} came back empty`);
}

const appCount = listFiles(join(destination, "app")).length;
console.log(
  `Handed in ${appCount} app files and ${shots.length} screenshots ` +
    `(dossier ${dossier.length} bytes, sha256 ${fingerprint(dossier)}) to ${destination}`,
);
