import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MAPS_DIR = path.resolve(__dirname, '../public/assets/maps');
const DATA_DIR = path.resolve(__dirname, '../public/data');
const WIKI_API = 'https://hypixelskyblock.minecraft.wiki/api.php';

const MAP_TARGETS = [
  { id: 'public-islands', queries: ['Public Islands (0.14) (Top View)', 'Public Islands Top View'] },
  { id: 'hub', queries: ['Hub Island (0.28) (Top View)', 'Hub Island Top View'] },
  { id: 'private-island', queries: ['"Your" Island (0.24.1) (Top View)', 'Private Island Top View'] },
  { id: 'garden', queries: ['The Garden Top View', 'Garden Top View'] },
  { id: 'barn', queries: ['The Barn (0.26.1) (Top View)', 'The Barn Top View'] },
  { id: 'mushroom-desert', queries: ['Mushroom Desert (0.26.1) (Top View)', 'Mushroom Desert Top View'] },
  { id: 'park', queries: ['The Park (0.24.1) (Top View)', 'The Park Top View'] },
  { id: 'galatea', queries: ['Galatea Top View', 'Moonglade Marsh Top View'] },
  { id: 'gold-mine', queries: ['Gold Mine (0.1) (Top View)', 'Gold Mine Top View'] },
  { id: 'deep-caverns', queries: ['Deep Caverns (0.1) (Top View)', 'Deep Caverns Top View'] },
  { id: 'dwarven-mines', queries: ['Dwarven Mines Top View', 'Dwarven Village Top View'] },
  { id: 'crystal-hollows', queries: ['Crystal Hollows Top View', 'Crystal Nucleus Top View'] },
  { id: 'spiders-den', queries: ["Spider's Den (0.24.2) (Top View)", "Spider's Den Top View"] },
  { id: 'end', queries: ['The End Top View', 'End Island Top View'] },
  { id: 'crimson-isle', queries: ['Crimson Isle (0.25) (Top View)', 'Crimson Isle Top View'] },
  { id: 'dungeon-hub', queries: ['Dungeon Hub Top View'] },
  { id: 'backwater-bayou', queries: ['Backwater Bayou Top View'] },
  { id: 'rift', queries: ['Rift Dimension (0.19) (Top View)', 'Rift Dimension Top View'] },
  { id: 'jerrys-workshop', queries: ['Winter Island (0.17) (Top View)', "Jerry's Workshop Top View"] },
];

async function searchTopViewFile(query) {
  const params = new URLSearchParams({
    action: 'query',
    list: 'search',
    srnamespace: '6',
    srsearch: query,
    srlimit: '10',
    format: 'json',
  });
  const res = await fetch(`${WIKI_API}?${params.toString()}`, {
    headers: { 'User-Agent': 'SkyBlockLiquidHubBot/1.0' },
  });
  if (!res.ok) return null;
  const json = await res.json();
  const hits = json?.query?.search ?? [];
  const topView = hits.find((h) => h.title.toLowerCase().includes('top view'));
  return (topView || hits[0])?.title ?? null;
}

async function fetchImageInfo(fileTitle) {
  const params = new URLSearchParams({
    action: 'query',
    titles: fileTitle,
    prop: 'imageinfo',
    iiprop: 'url|size',
    iiurlwidth: '1400',
    format: 'json',
  });
  const res = await fetch(`${WIKI_API}?${params.toString()}`, {
    headers: { 'User-Agent': 'SkyBlockLiquidHubBot/1.0' },
  });
  if (!res.ok) return null;
  const json = await res.json();
  const page = Object.values(json?.query?.pages ?? {})[0];
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  return {
    url: info.thumburl || info.url,
    width: info.thumbwidth || info.width,
    height: info.thumbheight || info.height,
  };
}

async function main() {
  await fs.mkdir(MAPS_DIR, { recursive: true });
  await fs.mkdir(DATA_DIR, { recursive: true });

  const manifest = {};
  console.log('🗺️ Đang tìm và tải bản đồ Top-Down thực tế từ Hypixel SkyBlock Wiki...');

  for (const target of MAP_TARGETS) {
    let fileTitle = null;
    for (const q of target.queries) {
      fileTitle = await searchTopViewFile(q);
      if (fileTitle) break;
    }
    if (!fileTitle) {
      console.log(`  ⚠ Không tìm thấy map cho ${target.id}`);
      continue;
    }

    const info = await fetchImageInfo(fileTitle);
    if (!info?.url) {
      console.log(`  ⚠ Không lấy được URL cho ${fileTitle}`);
      continue;
    }

    const res = await fetch(info.url, {
      headers: { 'User-Agent': 'SkyBlockLiquidHubBot/1.0' },
    });
    if (!res.ok) {
      console.log(`  ⚠ Tải thất bại ${target.id}: HTTP ${res.status}`);
      continue;
    }

    const buf = Buffer.from(await res.arrayBuffer());
    const fileName = `${target.id}.png`;
    await fs.writeFile(path.join(MAPS_DIR, fileName), buf);
    manifest[target.id] = {
      url: `/assets/maps/${fileName}`,
      fileTitle,
      width: info.width,
      height: info.height,
    };
    console.log(`  ✓ ${target.id} ← ${fileTitle} (${info.width}×${info.height})`);
  }

  await fs.writeFile(path.join(DATA_DIR, 'island-maps.json'), JSON.stringify(manifest, null, 2));
  console.log(`✅ Đã tải ${Object.keys(manifest).length} bản đồ thực tế vào public/assets/maps/`);
}

main().catch((err) => {
  console.error('❌ Lỗi tải bản đồ:', err);
  process.exit(1);
});
