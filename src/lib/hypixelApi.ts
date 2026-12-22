export interface BazaarProduct {
  id: string;
  buyPrice: number;
  sellPrice: number;
  buyVolume: number;
  sellVolume: number;
  buyOrders: number;
  sellOrders: number;
  margin: number;
  topSellOffer: number;
  topBuyOrder: number;
  buyMovingWeek: number;
  sellMovingWeek: number;
  buySummaryCount: number;
  sellSummaryCount: number;
  topBuyWallQty?: number;
  topSellWallQty?: number;
  secondBuyOrder?: number;
  secondSellOffer?: number;
  top5BuyDepth?: number;
  top5SellDepth?: number;
  lastUpdated: number;
}

export interface ItemRequirement {
  type: string;
  skill?: string;
  level?: number;
  tier?: number;
  slayer_boss_type?: string;
  dungeon_type?: string;
  requirements?: ItemRequirement[];
}

export interface LiveItemMeta {
  id: string;
  name: string;
  tier?: string;
  soulbound?: string | null;
  unobtainable?: boolean;
  npcSellPrice?: number | null;
  requirements?: ItemRequirement[];
}

export interface ElectionData {
  year: number;
  mayorName: string;
  mayorKey: string;
  mayorPerks: Array<{ name: string; description: string }>;
  ministerName?: string;
  ministerPerk?: { name: string; description: string };
}

export interface AuctionItem {
  uuid: string;
  itemName: string;
  tier: string;
  startingBid: number;
  category: string;
  end: number;
}

export interface WikiParsedTable {
  headers: string[];
  rows: string[][];
}

export interface WikiParsedBlock {
  heading?: string;
  paragraphs: string[];
  bullets: string[];
  tables: WikiParsedTable[];
}

export interface WikiSummary {
  title: string;
  extract: string;
  thumbnail?: string;
  url: string;
  officialWikiUrl: string;
  obtaining: WikiParsedBlock[];
  usage: WikiParsedBlock[];
}

export function stripMcFormatting(text: string = ''): string {
  return text.replace(/§[0-9a-fk-or]/gi, '').replace(/[\uE000-\uF8FF]/g, '').trim();
}

export function formatCoins(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '—';
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return Math.round(value).toLocaleString('en-US');
}

let bazaarCache: { data: Record<string, BazaarProduct>; ts: number } | null = null;
let liveItemsCache: { data: Map<string, LiveItemMeta>; ts: number } | null = null;
let electionCache: { data: ElectionData; ts: number } | null = null;

export async function fetchBazaar(force = false): Promise<Record<string, BazaarProduct>> {
  if (!force && bazaarCache && Date.now() - bazaarCache.ts < 15_000) {
    return bazaarCache.data;
  }

  const res = await fetch('https://api.hypixel.net/v2/skyblock/bazaar');
  if (!res.ok) throw new Error(`Hypixel Bazaar API lỗi HTTP ${res.status}`);
  const json = await res.json();
  if (!json?.success || !json.products) throw new Error('Dữ liệu Bazaar không hợp lệ');

  const lastUpdated = Number(json.lastUpdated || Date.now());
  const mapped: Record<string, BazaarProduct> = {};
  for (const [id, prod] of Object.entries<any>(json.products)) {
    const qs = prod.quick_status;
    if (!qs) continue;
    const buySummary = Array.isArray(prod.buy_summary) ? prod.buy_summary : [];
    const sellSummary = Array.isArray(prod.sell_summary) ? prod.sell_summary : [];
    const buyPrice = Number(qs.buyPrice || 0);
    const sellPrice = Number(qs.sellPrice || 0);
    mapped[id] = {
      id,
      buyPrice,
      sellPrice,
      buyVolume: Number(qs.buyVolume || 0),
      sellVolume: Number(qs.sellVolume || 0),
      buyOrders: Number(qs.buyOrders || 0),
      sellOrders: Number(qs.sellOrders || 0),
      margin: buyPrice - sellPrice,
      topSellOffer: buySummary.length > 0 ? Number(buySummary[0].pricePerUnit || 0) : buyPrice,
      topBuyOrder: sellSummary.length > 0 ? Number(sellSummary[0].pricePerUnit || 0) : sellPrice,
      buyMovingWeek: Number(qs.buyMovingWeek || 0),
      sellMovingWeek: Number(qs.sellMovingWeek || 0),
      buySummaryCount: buySummary.length,
      sellSummaryCount: sellSummary.length,
      topBuyWallQty: sellSummary.length > 0 ? Number(sellSummary[0].amount || 0) : undefined,
      topSellWallQty: buySummary.length > 0 ? Number(buySummary[0].amount || 0) : undefined,
      secondBuyOrder: sellSummary.length > 1 ? Number(sellSummary[1].pricePerUnit || 0) : undefined,
      secondSellOffer: buySummary.length > 1 ? Number(buySummary[1].pricePerUnit || 0) : undefined,
      top5BuyDepth: sellSummary.slice(0, 5).reduce((s: number, x: any) => s + Number(x?.amount || 0), 0),
      top5SellDepth: buySummary.slice(0, 5).reduce((s: number, x: any) => s + Number(x?.amount || 0), 0),
      lastUpdated,
    };
  }

  bazaarCache = { data: mapped, ts: Date.now() };
  return mapped;
}

export async function fetchLiveItemRegistry(force = false): Promise<Map<string, LiveItemMeta>> {
  if (!force && liveItemsCache && Date.now() - liveItemsCache.ts < 900_000) {
    return liveItemsCache.data;
  }

  const res = await fetch('https://api.hypixel.net/v2/resources/skyblock/items');
  if (!res.ok) throw new Error(`Hypixel Items API lỗi HTTP ${res.status}`);
  const json = await res.json();
  if (!json?.success || !Array.isArray(json.items)) {
    throw new Error('Dữ liệu danh mục vật phẩm Hypixel không hợp lệ');
  }

  const map = new Map<string, LiveItemMeta>();
  for (const item of json.items) {
    if (!item?.id) continue;
    map.set(item.id, {
      id: item.id,
      name: stripMcFormatting(item.name || item.id),
      tier: item.tier || undefined,
      soulbound: item.soulbound ?? null,
      unobtainable: Boolean(item.unobtainable),
      npcSellPrice: typeof item.npc_sell_price === 'number' ? item.npc_sell_price : null,
      requirements: Array.isArray(item.requirements) ? item.requirements : undefined,
    });
  }

  liveItemsCache = { data: map, ts: Date.now() };
  return map;
}

export async function fetchElection(force = false): Promise<ElectionData> {
  if (!force && electionCache && Date.now() - electionCache.ts < 300_000) {
    return electionCache.data;
  }

  const res = await fetch('https://api.hypixel.net/v2/resources/skyblock/election');
  if (!res.ok) throw new Error(`Hypixel Election API lỗi HTTP ${res.status}`);
  const json = await res.json();
  if (!json?.success || !json.mayor) throw new Error('Dữ liệu Election không hợp lệ');

  const data: ElectionData = {
    year: Number(json.mayor?.election?.year || 0),
    mayorName: json.mayor.name,
    mayorKey: json.mayor.key,
    mayorPerks: (json.mayor.perks || []).map((p: any) => ({
      name: stripMcFormatting(p.name),
      description: stripMcFormatting(p.description),
    })),
    ministerName: json.mayor.minister?.name,
    ministerPerk: json.mayor.minister?.perk
      ? {
          name: stripMcFormatting(json.mayor.minister.perk.name),
          description: stripMcFormatting(json.mayor.minister.perk.description),
        }
      : undefined,
  };

  electionCache = { data, ts: Date.now() };
  return data;
}

export async function fetchLiveBinAuctions(pagesToScan = 4): Promise<{
  items: AuctionItem[];
  totalAuctions: number;
}> {
  const pageIndices = Array.from({ length: pagesToScan }, (_, i) => i);
  const responses = await Promise.all(
    pageIndices.map((p) => fetch(`https://api.hypixel.net/v2/skyblock/auctions?page=${p}`))
  );

  let totalAuctions = 0;
  const binItems: AuctionItem[] = [];

  for (const res of responses) {
    if (!res.ok) continue;
    const json = await res.json();
    if (!json?.success) continue;
    totalAuctions = Number(json.totalAuctions || totalAuctions);

    for (const a of json.auctions || []) {
      if (!a.bin) continue;
      binItems.push({
        uuid: a.uuid,
        itemName: stripMcFormatting(a.item_name),
        tier: a.tier || 'COMMON',
        startingBid: Number(a.starting_bid || 0),
        category: a.category || 'misc',
        end: Number(a.end || 0),
      });
    }
  }

  return { items: binItems, totalAuctions };
}

const wikiSummaryCache = new Map<string, { data: WikiSummary; ts: number }>();

const OBTAINING_HEADINGS = new Set([
  'obtaining',
  'location',
  'locations',
  'drops',
  'acquisition',
  'shop',
]);

const USAGE_HEADINGS = new Set([
  'usage',
  'ability',
  'upgrading',
  'stats',
  'perks',
  'services',
]);

function cleanWikiText(raw: string | null | undefined): string {
  return (raw || '')
    .replace(/[\uE000-\uF8FF]/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseWikiTable(tableEl: Element): WikiParsedTable | null {
  const trs = Array.from(tableEl.querySelectorAll(':scope > thead > tr, :scope > tbody > tr, :scope > tr'));
  if (trs.length === 0) return null;

  let headers: string[] = [];
  const rows: string[][] = [];

  for (const tr of trs) {
    const ths = Array.from(tr.querySelectorAll(':scope > th'));
    const tds = Array.from(tr.querySelectorAll(':scope > td'));

    if (ths.length > 0 && tds.length === 0) {
      if (headers.length === 0) {
        headers = ths.map((th) => cleanWikiText(th.textContent));
      }
      continue;
    }

    if (tds.length > 0) {
      const cells = tds.map((td) => cleanWikiText(td.textContent));
      if (cells.some(Boolean)) {
        rows.push(cells);
      }
      if (rows.length >= 10) break;
    }
  }

  if (rows.length === 0) return null;

  // Lọc bỏ cột rỗng hoàn toàn (ví dụ cột ảnh crafting lưới thuần)
  const colCount = Math.max(headers.length, ...rows.map((r) => r.length));
  const keepCols: number[] = [];
  for (let c = 0; c < colCount; c++) {
    const hasHeader = Boolean(headers[c]);
    const hasData = rows.some((r) => Boolean(r[c]));
    if (hasData || (hasHeader && rows.some((r) => r.length > c))) {
      keepCols.push(c);
    }
  }

  if (keepCols.length === 0) return null;
  const filteredHeaders = keepCols.map((c) => headers[c] || '');
  const filteredRows = rows.map((r) => keepCols.map((c) => r[c] || ''));
  return { headers: filteredHeaders, rows: filteredRows };
}

function collectSectionBlocks(root: Element, targetSection: 'obtaining' | 'usage'): WikiParsedBlock[] {
  const h2s = Array.from(root.querySelectorAll('h2'));
  const targetSet = targetSection === 'obtaining' ? OBTAINING_HEADINGS : USAGE_HEADINGS;

  let startH2: Element | null = null;
  for (const h2 of h2s) {
    const label = cleanWikiText(h2.textContent).toLowerCase();
    if (targetSet.has(label)) {
      startH2 = h2;
      break;
    }
  }
  if (!startH2) return [];

  // MediaWiki bọc heading trong div.mw-heading2 hoặc để trực tiếp h2 trong .mw-parser-output
  const startNode: Element =
    startH2.parentElement?.classList.contains('mw-heading') ? startH2.parentElement : startH2;

  const blocks: WikiParsedBlock[] = [];
  let current: WikiParsedBlock = { paragraphs: [], bullets: [], tables: [] };

  const pushCurrent = () => {
    if (
      current.paragraphs.length > 0 ||
      current.bullets.length > 0 ||
      current.tables.length > 0
    ) {
      blocks.push(current);
    }
  };

  let el = startNode.nextElementSibling;
  while (el) {
    const isH2 =
      el.tagName === 'H2' ||
      (el.classList.contains('mw-heading') && Boolean(el.querySelector('h2')));
    if (isH2) break;

    const subHeading =
      el.tagName === 'H3' || el.tagName === 'H4'
        ? el
        : el.classList.contains('mw-heading')
        ? el.querySelector('h3, h4')
        : null;

    if (subHeading) {
      pushCurrent();
      current = {
        heading: cleanWikiText(subHeading.textContent),
        paragraphs: [],
        bullets: [],
        tables: [],
      };
      el = el.nextElementSibling;
      continue;
    }

    if (el.tagName === 'P') {
      const text = cleanWikiText(el.textContent);
      if (text && current.paragraphs.length < 4) current.paragraphs.push(text);
    } else if (el.tagName === 'UL' || el.tagName === 'OL') {
      const lis = Array.from(el.querySelectorAll(':scope > li'));
      for (const li of lis) {
        const text = cleanWikiText(li.textContent);
        if (text && current.bullets.length < 8) current.bullets.push(text);
      }
    } else if (el.tagName === 'TABLE') {
      const parsed = parseWikiTable(el);
      if (parsed && current.tables.length < 3) current.tables.push(parsed);
    } else {
      const innerTables = Array.from(el.querySelectorAll('table'));
      for (const tbl of innerTables) {
        const parsed = parseWikiTable(tbl);
        if (parsed && current.tables.length < 3) current.tables.push(parsed);
      }
    }

    el = el.nextElementSibling;
  }

  pushCurrent();
  return blocks;
}

export function parseWikiHtmlSections(html: string): {
  obtaining: WikiParsedBlock[];
  usage: WikiParsedBlock[];
} {
  if (!html || typeof DOMParser === 'undefined') {
    return { obtaining: [], usage: [] };
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');
  for (const noise of doc.querySelectorAll('.mw-editsection, style, script, .navbox, .reference')) {
    noise.remove();
  }

  const root = doc.querySelector('.mw-parser-output') || doc.body;
  return {
    obtaining: collectSectionBlocks(root, 'obtaining'),
    usage: collectSectionBlocks(root, 'usage'),
  };
}

export async function fetchWikiSummary(title: string): Promise<WikiSummary> {
  const cacheKey = title.trim().toLowerCase();
  const cached = wikiSummaryCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 300_000) {
    return cached.data;
  }

  const cleanTitle = title.replace(/ /g, '_');
  const queryParams = new URLSearchParams({
    action: 'query',
    titles: title,
    prop: 'extracts|pageimages',
    exintro: '1',
    explaintext: '1',
    pithumbsize: '320',
    redirects: '1',
    format: 'json',
    origin: '*',
  });

  const parseParams = new URLSearchParams({
    action: 'parse',
    page: title,
    prop: 'text',
    redirects: '1',
    format: 'json',
    origin: '*',
  });

  const [queryRes, parseRes] = await Promise.all([
    fetch(`https://hypixelskyblock.minecraft.wiki/api.php?${queryParams.toString()}`),
    fetch(`https://hypixelskyblock.minecraft.wiki/api.php?${parseParams.toString()}`).catch(() => null),
  ]);

  if (!queryRes.ok) throw new Error(`Wiki API HTTP ${queryRes.status}`);
  const json = await queryRes.json();
  const pages = json?.query?.pages || {};
  const firstPage = Object.values<any>(pages)[0];

  let obtaining: WikiParsedBlock[] = [];
  let usage: WikiParsedBlock[] = [];
  if (parseRes && parseRes.ok) {
    try {
      const parseJson = await parseRes.json();
      const html = parseJson?.parse?.text?.['*'];
      if (typeof html === 'string') {
        const sections = parseWikiHtmlSections(html);
        obtaining = sections.obtaining;
        usage = sections.usage;
      }
    } catch {
      // fallback giữ intro nếu parse HTML lỗi
    }
  }

  const rawThumb = firstPage?.thumbnail?.source;
  const thumbnail =
    typeof rawThumb === 'string' && rawThumb.startsWith('https://') ? rawThumb : undefined;

  const resolvedTitle = firstPage?.title || title;
  const resolvedSlug = encodeURIComponent(resolvedTitle.replace(/ /g, '_'));

  const result: WikiSummary = {
    title: resolvedTitle,
    extract: firstPage?.extract || 'Chưa có tóm tắt trực tiếp. Hãy bấm nút mở trang Wiki gốc để xem toàn bộ bảng thông số.',
    thumbnail,
    url: `https://hypixelskyblock.minecraft.wiki/w/${resolvedSlug}`,
    officialWikiUrl: `https://wiki.hypixel.net/${encodeURIComponent(cleanTitle)}`,
    obtaining,
    usage,
  };

  wikiSummaryCache.set(cacheKey, { data: result, ts: Date.now() });
  return result;
}
