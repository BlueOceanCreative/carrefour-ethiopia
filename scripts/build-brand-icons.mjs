import { writeFileSync } from "node:fs";
import sharp from "sharp";

const symbol = "public/brand/symbol.png";
const lockup = "public/brand/partnership-lockup.png";
const blueLogo = "public/brand/logo-on-blue.png";
const white = { r: 255, g: 255, b: 255, alpha: 1 };

async function squareIcon(size, paddingRatio) {
  const inner = Math.round(size * (1 - paddingRatio * 2));
  const trimmed = await sharp(symbol).trim().png().toBuffer();
  const resized = await sharp(trimmed)
    .resize(inner, inner, { fit: "contain", background: white })
    .png()
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: white } })
    .composite([{ input: resized, gravity: "centre" }])
    .png()
    .toBuffer();
}

function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.png)]);
}

const sizes = [16, 32, 48];
const icoImages = [];
for (const size of sizes) {
  const png = await squareIcon(size, 0.08);
  icoImages.push({ size, png });
}
writeFileSync("public/favicon.ico", buildIco(icoImages));
writeFileSync("public/favicon.png", icoImages[1].png);
writeFileSync("public/apple-touch-icon.png", await squareIcon(180, 0.16));
writeFileSync("public/icon-192.png", await squareIcon(192, 0.14));
writeFileSync("public/icon-512.png", await squareIcon(512, 0.14));

const blue = (await sharp(blueLogo).raw().ensureAlpha().toBuffer({ resolveWithObject: true })).data;
const brandBlue = { r: blue[0], g: blue[1], b: blue[2], alpha: 1 };
const lockupRaw = await sharp(lockup).flatten({ background: white }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < lockupRaw.data.length; i += 4) {
  if (lockupRaw.data[i] > 244 && lockupRaw.data[i + 1] > 244 && lockupRaw.data[i + 2] > 244) {
    lockupRaw.data[i] = 255;
    lockupRaw.data[i + 1] = 255;
    lockupRaw.data[i + 2] = 255;
  }
}
const lockupPng = await sharp(lockupRaw.data, { raw: lockupRaw.info })
  .trim({ threshold: 12 })
  .resize({ width: 920, height: 280, fit: "inside", background: white })
  .png()
  .toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: white } })
  .composite([
    { input: await sharp({ create: { width: 1200, height: 16, channels: 3, background: brandBlue } }).png().toBuffer(), top: 0, left: 0 },
    { input: lockupPng, gravity: "centre" },
  ])
  .jpeg({ quality: 86 })
  .toFile("public/og.jpg");

const meta = await sharp("public/og.jpg").metadata();
console.log(`og ${meta.width}x${meta.height}`);
console.log("icons written");
