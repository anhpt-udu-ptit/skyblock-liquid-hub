import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/data');

const WIKI_API = 'https://hypixelskyblock.minecraft.wiki/api.php';
const HYPIXEL_ITEMS_API = 'https://api.hypixel.net/v2/resources/skyblock/items';

const CATEGORIES = [
  { key: 'Mobs', cmtitle: 'Category:Mobs', kind: 'mob' },
  { key: 'Bosses', cmtitle: 'Category:Bosses', kind: 'mob' },
  { key: 'Items', cmtitle: 'Category:Items', kind: 'item' },
  { key: 'Weapons', cmtitle: 'Category:Weapons', kind: 'item' },
  { key: 'Armor', cmtitle: 'Category:Armor', kind: 'item' },
  { key: 'Accessories', cmtitle: 'Category:Accessories', kind: 'item' },
  { key: 'Minions', cmtitle: 'Category:Minions', kind: 'minion' },
  { key: 'Locations', cmtitle: 'Category:Locations', kind: 'location' },
  { key: 'Events', cmtitle: 'Category:Events', kind: 'event' },
  { key: 'NPCs', cmtitle: 'Category:Non-player characters', kind: 'npc' },
  { key: 'Merchants', cmtitle: 'Category:Merchants', kind: 'npc' },
  { key: 'Collections', cmtitle: 'Category:Collections', kind: 'collection' },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stripMcColors(str = '') {
  return String(str).replace(/§[0-9a-fk-or]/gi, '').trim();
}

async function fetchWikiCategory(cmtitle, kind, maxPages = 25) {
  const results = [];
  let cmcontinue = '';
  let pageCount = 0;

  while (pageCount < maxPages) {
    const params = new URLSearchParams({
      action: 'query',
      list: 'categorymembers',
      cmtitle,
      cmnamespace: '0',
      cmlimit: '500',
      format: 'json',
    });
    if (cmcontinue) params.set('cmcontinue', cmcontinue);

    const res = await fetch(`${WIKI_API}?${params.toString()}`, {
      headers: { 'User-Agent': 'SkyBlockLiquidHubBot/1.0 (https://hypixelskyblock.minecraft.wiki/)' },
    });

    if (!res.ok) {
      throw new Error(`Wiki API HTTP ${res.status} for ${cmtitle}`);
    }

    const json = await res.json();
    const members = json?.query?.categorymembers ?? [];
    for (const m of members) {
      results.push({
        pageid: m.pageid,
        title: m.title,
        kind,
        category: cmtitle.replace('Category:', ''),
      });
    }

    pageCount += 1;
    cmcontinue = json?.continue?.cmcontinue ?? '';
    if (!cmcontinue) break;
    await sleep(100);
  }

  return results;
}

async function fetchHypixelItems() {
  const res = await fetch(HYPIXEL_ITEMS_API);
  if (!res.ok) {
    throw new Error(`Hypixel Items API HTTP ${res.status}`);
  }
  const json = await res.json();
  if (!json?.success || !Array.isArray(json.items)) {
    throw new Error('Invalid Hypixel items response');
  }

  return json.items.map((item) => ({
    id: item.id,
    name: stripMcColors(item.name),
    tier: item.tier || 'COMMON',
    category: item.category || 'MISC',
    material: item.material || '',
    npc_sell_price: item.npc_sell_price ?? null,
    soulbound: item.soulbound || null,
    museum: Boolean(item.museum_data),
    stats: item.stats || null,
    requirements: item.requirements || null,
  }));
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log('🔄 Đang cào danh mục từ Hypixel SkyBlock Wiki...');

  const pageMap = new Map();
  const categoryStats = {};

  for (const cat of CATEGORIES) {
    try {
      const members = await fetchWikiCategory(cat.cmtitle, cat.kind, 25);
      categoryStats[cat.key] = members.length;
      for (const m of members) {
        const existing = pageMap.get(m.title);
        if (existing) {
          if (!existing.categories.includes(m.category)) {
            existing.categories.push(m.category);
          }
        } else {
          pageMap.set(m.title, {
            id: m.pageid,
            title: m.title,
            kind: m.kind,
            categories: [m.category],
          });
        }
      }
      console.log(`  ✓ ${cat.cmtitle}: ${members.length} trang`);
    } catch (err) {
      console.warn(`  ⚠ Lỗi ${cat.cmtitle}: ${err.message}`);
    }
    await sleep(120);
  }

  const wikiIndex = Array.from(pageMap.values()).sort((a, b) => a.title.localeCompare(b.title));

  console.log('🔄 Đang tải toàn bộ vật phẩm từ Hypixel Public API v2...');
  const hypixelItems = await fetchHypixelItems();
  console.log(`  ✓ Hypixel Items: ${hypixelItems.length} vật phẩm`);

  const meta = {
    syncedAt: new Date().toISOString(),
    wikiPagesCount: wikiIndex.length,
    hypixelItemsCount: hypixelItems.length,
    categoryStats,
  };

  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, 'wiki-index.json'), JSON.stringify(wikiIndex)),
    fs.writeFile(path.join(OUT_DIR, 'hypixel-items.json'), JSON.stringify(hypixelItems)),
    fs.writeFile(path.join(OUT_DIR, 'sync-meta.json'), JSON.stringify(meta, null, 2)),
  ]);

  console.log(`✅ Hoàn tất! Đã lưu ${wikiIndex.length} trang Wiki & ${hypixelItems.length} Hypixel Items vào public/data/`);
}

main().catch((err) => {
  console.error('❌ Sync thất bại:', err);
  process.exit(1);
});
