// Fabrique le fichier ZIP de l'extension : pour la page de téléchargement de l'espace
// parent, et à envoyer tel quel au Chrome Web Store ou à Edge Add-ons.
//
// Usage : node extension/scripts/pack.mjs [fichier.zip]
// Par défaut : extension/dist/guardian-extension-<version>.zip
// Sans dépendance : Node 22 ou plus récent (zlib.crc32).
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
/** Ce qui ne part pas chez les familles : tests, outils, fiche de boutique, notes. */
const LEFT_OUT = new Set(['tests', 'scripts', 'store', 'dist', 'README.md']);

const manifest = JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8'));
const output = resolve(process.argv[2] ?? join(ROOT, 'dist', `guardian-extension-${manifest.version}.zip`));

function files(dir) {
  return readdirSync(dir)
    .filter((name) => !(dir === ROOT && LEFT_OUT.has(name)) && !name.startsWith('.'))
    .sort()
    .flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? files(path) : [path];
    });
}

// Date fixe (1er janvier 2026) : le même contenu donne le même fichier.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

const locals = [];
const centrals = [];
let offset = 0;
for (const path of files(ROOT)) {
  const name = Buffer.from(relative(ROOT, path).split('\\').join('/'), 'utf8');
  const data = readFileSync(path);
  const packed = deflateRawSync(data, { level: 9 });
  const crc = crc32(data);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4); // version nécessaire
  local.writeUInt16LE(0x0800, 6); // noms en UTF-8
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(packed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28);
  locals.push(local, name, packed);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(packed.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(offset, 42);
  centrals.push(central, name);

  offset += local.length + name.length + packed.length;
}

const directory = Buffer.concat(centrals);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(centrals.length / 2, 8);
end.writeUInt16LE(centrals.length / 2, 10);
end.writeUInt32LE(directory.length, 12);
end.writeUInt32LE(offset, 16);

mkdirSync(dirname(output), { recursive: true });
const zip = Buffer.concat([...locals, directory, end]);
writeFileSync(output, zip);
console.log(`${relative(process.cwd(), output)} : ${centrals.length / 2} fichiers, ${Math.round(zip.length / 1024)} Ko (version ${manifest.version})`);
