import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');
const CORE_ASSETS_DIR = path.resolve(__dirname, '../public/assets/core');
const WIKI_API = 'https://hypixelskyblock.minecraft.wiki/api.php';

const CORE_TITLES = [
  // Islands
  'Private Island', 'The Garden', 'Hub Island', 'The Barn', 'Mushroom Desert',
  'The Park', 'Galatea', 'Gold Mine', 'Deep Caverns', 'Dwarven Mines',
  'Crystal Hollows', "Spider's Den", 'The End', 'Crimson Isle',
  'Dungeon Hub', 'Backwater Bayou', 'Rift Dimension', "Jerry's Workshop",
  // Key NPCs
  'Jerry', 'Sam', 'Elizabeth', 'Brigette', 'Maxwell', 'Maddox the Slayer',
  'Bazaar', 'Auction Master', 'Jacob', 'Kat', 'Baker', 'Sirius', 'Rusty',
  'Wizard', 'Farmhand', 'Trevor the Trapper', 'Tony', 'Jake', 'Melody',
  'Master Tactician Funk', 'Agatha', 'Lazy Miner', 'Lift Operator', 'Rhys',
  'Bubu', 'King', 'Fetchur', 'Puzzler', 'Gwendolyn', 'Odawa', 'Professor Robot',
  'King Yolkar', 'Grandma Wolf', 'Shaggy', 'Lone Adventurer', 'Pearl Dealer',
  'Guber', 'Elle', 'Mort', 'Malik', 'Ophelia', 'Croesus', 'Barry', 'Frosty', 'Gulliver',
  // Core Mobs & Bosses
  'Lapis Zombie', 'Crypt Ghoul', 'Glacite Walker', 'Zealot', 'Zealot Bruiser',
  'Arachne', 'Treasure Hoarder', 'Ghost', 'Bal', 'Riftstalker Bloodfiend',
  'Ender Dragon', 'Kuudra',
  // Core Items, Recipes & Ingredients
  'Booster Cookie', 'Summoning Eye', 'Recombobulator 3000', 'God Potion',
  'Kismet Feather', 'Grappling Hook', 'Aspect of the End', 'Aspect of the Void',
  'Super Compactor 3000', 'Personal Compactor 4000', 'Enchanted Lava Bucket',
  'Treecapitator', 'Wand of Mending', 'Mana Flux Power Orb', 'Juju Shortbow',
  'Voidedge Katana', 'Refined Mithril', 'Refined Titanium', 'Mithril Drill SX-R226',
  'Gemstone Gauntlet', 'Void Sword', 'Ender Armor', 'Lapis Armor', 'Glacite Armor',
  'Enchanted String', 'Enchanted Eye of Ender', 'Enchanted Diamond',
  'Enchanted Cobblestone', 'Enchanted Redstone Block', 'Enchanted Redstone',
  'Enchanted Coal Block', 'Enchanted Iron', 'Enchanted Obsidian',
  'Revenant Viscera', 'Golden Tooth', 'Enchanted Lapis Block',
  'Enchanted Quartz Block', 'Null Ovoid', 'Null Sphere', 'Enchanted Mithril',
  'Enchanted Titanium', 'Flawless Ruby Gemstone', 'Enchanted Gold Block',
  'Luxurious Spool', 'Furball', 'Ender Monocle', 'Beating Heart',
  // Events
  "Jacob's Farming Contest", 'Dark Auction', 'Spooky Festival',
  'Season of Jerry', 'Traveling Zoo', 'New Year Celebration', "Hoppity's Hunt",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function normKey(title) {
  return String(title)
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(title) {
  return String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function fetchPageImagesBatch(titles) {
  const params = new URLSearchParams({
    action: 'query',
    titles: titles.join('|'),
    prop: 'pageimages',
    piprop: 'thumbnail',
    pithumbsize: '128',
    redirects: '1',
    format: 'json',
  });

  const res = await fetch(`${WIKI_API}?${params.toString()}`, {
    headers: { 'User-Agent': 'SkyBlockLiquidHubBot/1.0' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();

  const normalizedMap = new Map();
  for (const n of json?.query?.normalized ?? []) {
    normalizedMap.set(n.to, n.from);
  }
  const redirectMap = new Map();
  for (const r of json?.query?.redirects ?? []) {
    redirectMap.set(r.to, r.from);
  }

  const out = {};
  for (const page of Object.values(json?.query?.pages ?? {})) {
    const thumb = page?.thumbnail?.source;
    if (!thumb) continue;
    const title = page.title;
    out[normKey(title)] = thumb;
    if (redirectMap.has(title)) out[normKey(redirectMap.get(title))] = thumb;
    if (normalizedMap.has(title)) out[normKey(normalizedMap.get(title))] = thumb;
  }
  return out;
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'SkyBlockLiquidHubBot/1.0' },
  });
  if (!res.ok) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(destPath, buf);
  return true;
}

async function main() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(CORE_ASSETS_DIR, { recursive: true });

  const wikiIndexRaw = await fs.readFile(path.join(DATA_DIR, 'wiki-index.json'), 'utf8');
  const wikiIndex = JSON.parse(wikiIndexRaw);

  const allTitleSet = new Set(CORE_TITLES);
  for (const entry of wikiIndex) {
    if (entry?.title) allTitleSet.add(entry.title);
  }
  const allTitles = Array.from(allTitleSet);
  console.log(`🔄 Đang quét ảnh Wiki cho ${allTitles.length} trang (50 trang/batch)...`);

  const batches = [];
  for (let i = 0; i < allTitles.length; i += 50) {
    batches.push(allTitles.slice(i, i + 50));
  }

  const assetMap = {};
  const CONCURRENCY = 5;
  for (let i = 0; i < batches.length; i += CONCURRENCY) {
    const chunk = batches.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(chunk.map((b) => fetchPageImagesBatch(b)));
    for (const r of results) {
      if (r.status === 'fulfilled') {
        Object.assign(assetMap, r.value);
      }
    }
    if ((i / CONCURRENCY) % 5 === 0) {
      console.log(`  ...đã xử lý ${Math.min(i + CONCURRENCY, batches.length)}/${batches.length} batches (${Object.keys(assetMap).length} ảnh)`);
    }
    await sleep(80);
  }

  console.log(`🖼️ Đang tải local assetpack cho ${CORE_TITLES.length} tài nguyên cốt lõi...`);
  let downloaded = 0;
  for (let i = 0; i < CORE_TITLES.length; i += 6) {
    const slice = CORE_TITLES.slice(i, i + 6);
    await Promise.all(
      slice.map(async (title) => {
        const key = normKey(title);
        const remoteUrl = assetMap[key];
        if (!remoteUrl) return;
        const ext = remoteUrl.includes('.gif') ? 'gif' : remoteUrl.includes('.jpg') || remoteUrl.includes('.jpeg') ? 'jpg' : 'png';
        const fileName = `${slugify(title)}.${ext}`;
        const dest = path.join(CORE_ASSETS_DIR, fileName);
        try {
          const ok = await downloadFile(remoteUrl, dest);
          if (ok) {
            assetMap[key] = `/assets/core/${fileName}`;
            downloaded += 1;
          }
        } catch {
          // keep remoteUrl on transient failure
        }
      })
    );
    await sleep(60);
  }

  const meta = {
    syncedAt: new Date().toISOString(),
    totalMappedAssets: Object.keys(assetMap).length,
    localCoreAssets: downloaded,
  };

  await Promise.all([
    fs.writeFile(path.join(DATA_DIR, 'wiki-assets.json'), JSON.stringify(assetMap)),
    fs.writeFile(path.join(DATA_DIR, 'assets-meta.json'), JSON.stringify(meta, null, 2)),
  ]);

  console.log(`✅ Hoàn tất Asset Pack! ${downloaded} ảnh tải local + ${Object.keys(assetMap).length} ảnh Wiki đã map.`);
}

main().catch((err) => {
  console.error('❌ Lỗi cào Asset Pack:', err);
  process.exit(1);
});
