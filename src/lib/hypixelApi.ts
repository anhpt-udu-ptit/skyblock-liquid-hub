export interface BazaarProduct {
  id: string;
  buyPrice: number;
  sellPrice: number;
  buyVolume: number;
  sellVolume: number;
  buyOrders: number;
  sellOrders: number;
  margin: number;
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

export interface WikiSummary {
  title: string;
  extract: string;
  thumbnail?: string;
  url: string;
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
let electionCache: { data: ElectionData; ts: number } | null = null;

export async function fetchBazaar(force = false): Promise<Record<string, BazaarProduct>> {
  if (!force && bazaarCache && Date.now() - bazaarCache.ts < 60_000) {
    return bazaarCache.data;
  }

  const res = await fetch('https://api.hypixel.net/v2/skyblock/bazaar');
  if (!res.ok) throw new Error(`Hypixel Bazaar API lỗi HTTP ${res.status}`);
  const json = await res.json();
  if (!json?.success || !json.products) throw new Error('Dữ liệu Bazaar không hợp lệ');

  const mapped: Record<string, BazaarProduct> = {};
  for (const [id, prod] of Object.entries<any>(json.products)) {
    const qs = prod.quick_status;
    if (!qs) continue;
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
    };
  }

  bazaarCache = { data: mapped, ts: Date.now() };
  return mapped;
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

export async function fetchWikiSummary(title: string): Promise<WikiSummary> {
  const cleanTitle = title.replace(/ /g, '_');
  const params = new URLSearchParams({
    action: 'query',
    titles: title,
    prop: 'extracts|pageimages',
    exintro: '1',
    explaintext: '1',
    pithumbsize: '320',
    format: 'json',
    origin: '*',
  });

  const res = await fetch(`https://hypixelskyblock.minecraft.wiki/api.php?${params.toString()}`);
  if (!res.ok) throw new Error(`Wiki API HTTP ${res.status}`);
  const json = await res.json();
  const pages = json?.query?.pages || {};
  const firstPage = Object.values<any>(pages)[0];

  const rawThumb = firstPage?.thumbnail?.source;
  const thumbnail =
    typeof rawThumb === 'string' && rawThumb.startsWith('https://') ? rawThumb : undefined;

  return {
    title: firstPage?.title || title,
    extract: firstPage?.extract || 'Chưa có tóm tắt trực tiếp. Hãy bấm nút mở trang Wiki gốc để xem toàn bộ bảng thông số.',
    thumbnail,
    url: `https://hypixelskyblock.minecraft.wiki/w/${encodeURIComponent(cleanTitle)}`,
  };
}
