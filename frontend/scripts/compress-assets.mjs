import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dirs = [
  path.resolve(__dirname, '..', 'public', 'assets'),
  path.resolve(__dirname, '..', '..', 'assets'),
].filter((d) => fs.existsSync(d));

const MAX_WIDTH = 1600;
const PNG_QUALITY = 80;

async function processFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) return;

  const before = fs.statSync(filePath).size;
  let pipeline = sharp(filePath, { failOnError: false }).rotate();

  const meta = await pipeline.metadata().catch(() => null);
  if (meta && meta.width && meta.width > MAX_WIDTH) {
    pipeline = pipeline.resize({ width: MAX_WIDTH, withoutEnlargement: true });
  }

  if (ext === '.png') {
    pipeline = pipeline.png({
      quality: PNG_QUALITY,
      compressionLevel: 9,
      effort: 10,
      palette: true,
    });
  } else if (ext === '.jpg' || ext === '.jpeg') {
    pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
  } else if (ext === '.webp') {
    pipeline = pipeline.webp({ quality: 80 });
  } else {
    return;
  }

  const outBuf = await pipeline.toBuffer();
  if (outBuf.length < before) {
    fs.writeFileSync(filePath, outBuf);
    const after = outBuf.length;
    const pct = (((before - after) / before) * 100).toFixed(1);
    console.log(`✓ ${path.relative(process.cwd(), filePath)}  ${(before / 1024).toFixed(1)} KB → ${(after / 1024).toFixed(1)} KB  (-${pct}%)`);
  } else {
    console.log(`  ${path.relative(process.cwd(), filePath)} — already optimized (${(before / 1024).toFixed(1)} KB)`);
  }
}

async function main() {
  for (const dir of dirs) {
    const files = fs.readdirSync(dir)
      .filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f))
      .map((f) => path.join(dir, f));
    for (const f of files) {
      try {
        await processFile(f);
      } catch (err) {
        console.warn(`✗ Failed on ${f}:`, err.message);
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
