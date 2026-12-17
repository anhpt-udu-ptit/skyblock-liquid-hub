export const SKYBLOCK_EPOCH_MS = Date.UTC(2019, 5, 11, 17, 55, 0); // Jun 11, 2019 17:55:00 UTC
export const SB_DAY_MS = 20 * 60 * 1000; // 20 real minutes = 1 SkyBlock day
export const SB_MONTH_DAYS = 31;
export const SB_MONTHS_PER_YEAR = 12;
export const SB_YEAR_DAYS = SB_MONTH_DAYS * SB_MONTHS_PER_YEAR; // 372 days = 124 real hours (5d 4h)

export const SB_MONTH_NAMES = [
  'Early Spring',
  'Spring',
  'Late Spring',
  'Early Summer',
  'Summer',
  'Late Summer',
  'Early Autumn',
  'Autumn',
  'Late Autumn',
  'Early Winter',
  'Winter',
  'Late Winter',
] as const;

export interface SkyBlockDate {
  year: number;
  monthIndex: number; // 0..11
  monthName: string;
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  formattedTime: string;
  isNight: boolean;
}

export interface ScheduledEvent {
  id: string;
  name: string;
  shortDesc: string;
  status: 'active' | 'upcoming';
  startsInMs: number;
  endsInMs: number;
  wikiTitle: string;
  f2pTip: string;
}

export function getSkyBlockDate(nowMs: number = Date.now()): SkyBlockDate {
  const elapsed = Math.max(0, nowMs - SKYBLOCK_EPOCH_MS);
  const totalDays = Math.floor(elapsed / SB_DAY_MS);
  const dayFraction = (elapsed % SB_DAY_MS) / SB_DAY_MS;

  const year = Math.floor(totalDays / SB_YEAR_DAYS) + 1;
  const dayOfYear = totalDays % SB_YEAR_DAYS;
  const monthIndex = Math.floor(dayOfYear / SB_MONTH_DAYS);
  const day = (dayOfYear % SB_MONTH_DAYS) + 1;

  const totalMinutesInDay = Math.floor(dayFraction * 24 * 60);
  const hour = Math.floor(totalMinutesInDay / 60);
  const minute = totalMinutesInDay % 60;
  const paddedH = String(hour).padStart(2, '0');
  const paddedM = String(Math.floor(minute / 10) * 10).padStart(2, '0');

  return {
    year,
    monthIndex,
    monthName: SB_MONTH_NAMES[monthIndex],
    day,
    hour,
    minute,
    formattedTime: `${paddedH}:${paddedM}`,
    isNight: hour >= 19 || hour < 6,
  };
}

function getNextHourlyEvent(nowMs: number, targetMinute: number, durationMs: number) {
  const d = new Date(nowMs);
  const currentHourStart = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate(),
    d.getUTCHours(),
    0,
    0,
    0
  );
  let start = currentHourStart + targetMinute * 60 * 1000;
  if (nowMs >= start + durationMs) {
    start += 60 * 60 * 1000;
  }
  const active = nowMs >= start && nowMs < start + durationMs;
  return {
    active,
    startsInMs: active ? 0 : start - nowMs,
    endsInMs: active ? start + durationMs - nowMs : 0,
  };
}

function getYearRangeEvent(
  nowMs: number,
  startMonthIdx: number,
  startDay: number,
  endMonthIdx: number,
  endDay: number
) {
  const elapsed = Math.max(0, nowMs - SKYBLOCK_EPOCH_MS);
  const yearDurationMs = SB_YEAR_DAYS * SB_DAY_MS;
  const currentYearIdx = Math.floor(elapsed / yearDurationMs);

  const offsetStart = (startMonthIdx * SB_MONTH_DAYS + (startDay - 1)) * SB_DAY_MS;
  const offsetEnd = (endMonthIdx * SB_MONTH_DAYS + endDay) * SB_DAY_MS;

  let startMs = SKYBLOCK_EPOCH_MS + currentYearIdx * yearDurationMs + offsetStart;
  let endMs = SKYBLOCK_EPOCH_MS + currentYearIdx * yearDurationMs + offsetEnd;

  if (nowMs >= endMs) {
    startMs += yearDurationMs;
    endMs += yearDurationMs;
  }

  const active = nowMs >= startMs && nowMs < endMs;
  return {
    active,
    startsInMs: active ? 0 : startMs - nowMs,
    endsInMs: active ? endMs - nowMs : 0,
  };
}

export function getUpcomingEvents(nowMs: number = Date.now()): ScheduledEvent[] {
  const events: ScheduledEvent[] = [];

  // 1. Jacob's Farming Contest (Every 1h at :15, lasts 20m)
  const jacob = getNextHourlyEvent(nowMs, 15, 20 * 60 * 1000);
  events.push({
    id: 'jacob-contest',
    name: "Jacob's Farming Contest",
    shortDesc: '3 loại cây ngẫu nhiên • 20 phút • Đổi Ticket & Medal',
    status: jacob.active ? 'active' : 'upcoming',
    startsInMs: jacob.startsInMs,
    endsInMs: jacob.endsInMs,
    wikiTitle: "Jacob's Farming Contest",
    f2pTip: 'F2P chỉ cần Farming X + thu 100 nông sản để nhận Jacob Ticket bán lấy coin.',
  });

  // 2. Dark Auction (Every 1h at :55, lasts ~5m)
  const darkAuction = getNextHourlyEvent(nowMs, 55, 5 * 60 * 1000);
  events.push({
    id: 'dark-auction',
    name: 'Dark Auction (Sirius)',
    shortDesc: 'Đấu giá vật phẩm hiếm • Yêu cầu mang tiền mặt',
    status: darkAuction.active ? 'active' : 'upcoming',
    startsInMs: darkAuction.startsInMs,
    endsInMs: darkAuction.endsInMs,
    wikiTitle: 'Dark Auction',
    f2pTip: 'Cần ít nhất 400k–5M+ coins trong Purse mới nên vào đấu giá Flower Minion/Talisman.',
  });

  // 3. Spooky Festival (Autumn 29-31 -> month index 7)
  const spooky = getYearRangeEvent(nowMs, 7, 29, 7, 31);
  events.push({
    id: 'spooky-festival',
    name: 'Spooky Festival',
    shortDesc: 'Autumn 29–31 • Săn Green/Purple Candy',
    status: spooky.active ? 'active' : 'upcoming',
    startsInMs: spooky.startsInMs,
    endsInMs: spooky.endsInMs,
    wikiTitle: 'Spooky Festival',
    f2pTip: 'Dùng Bat Person Armor giá rẻ + farm Enderman ở The End để gom Candy hiệu quả.',
  });

  // 4. Season of Jerry (Late Winter 24-26 -> month index 11)
  const jerry = getYearRangeEvent(nowMs, 11, 24, 11, 26);
  events.push({
    id: 'season-of-jerry',
    name: 'Season of Jerry',
    shortDesc: 'Late Winter 24–26 • Bảo vệ Jerry’s Workshop lấy Gifts',
    status: jerry.active ? 'active' : 'upcoming',
    startsInMs: jerry.startsInMs,
    endsInMs: jerry.endsInMs,
    wikiTitle: 'Season of Jerry',
    f2pTip: 'Ai cũng dùng Snow Cannon miễn phí từ Frosty, F2P kiếm 500k–1.5M/đợt cực dễ.',
  });

  // 5. Traveling Zoo (Early Summer 1-3 -> idx 3, Early Winter 1-3 -> idx 9)
  const zooSummer = getYearRangeEvent(nowMs, 3, 1, 3, 3);
  const zooWinter = getYearRangeEvent(nowMs, 9, 1, 9, 3);
  const zoo = zooSummer.active || zooSummer.startsInMs <= zooWinter.startsInMs ? zooSummer : zooWinter;
  events.push({
    id: 'traveling-zoo',
    name: 'Traveling Zoo (Oringo)',
    shortDesc: 'Early Summer/Winter 1–3 • Mua Pet hiếm tại Hub',
    status: zoo.active ? 'active' : 'upcoming',
    startsInMs: zoo.startsInMs,
    endsInMs: zoo.endsInMs,
    wikiTitle: 'Traveling Zoo',
    f2pTip: 'Kiểm tra Elephant/Lion/Tiger pet giá gốc từ Oringo để tăng Pet Score.',
  });

  // 6. New Year Celebration (Late Winter 29-31 -> idx 11)
  const newYear = getYearRangeEvent(nowMs, 11, 29, 11, 31);
  events.push({
    id: 'new-year-celebration',
    name: 'New Year Celebration',
    shortDesc: 'Late Winter 29–31 • Nhận New Year Cake miễn phí từ Baker',
    status: newYear.active ? 'active' : 'upcoming',
    startsInMs: newYear.startsInMs,
    endsInMs: newYear.endsInMs,
    wikiTitle: 'New Year Celebration',
    f2pTip: 'Miễn phí 100%! Nhớ nhận bánh ở Hub để bỏ vào New Year Cake Bag tăng HP.',
  });

  // 7. Hoppity's Hunt (Entire Spring: Early Spring 1 - Late Spring 31 -> idx 0..2)
  const hoppity = getYearRangeEvent(nowMs, 0, 1, 2, 31);
  events.push({
    id: 'hoppity-hunt',
    name: "Hoppity's Hunt",
    shortDesc: 'Cả mùa Spring • Săn Chocolate Eggs & Rabbit Pets',
    status: hoppity.active ? 'active' : 'upcoming',
    startsInMs: hoppity.startsInMs,
    endsInMs: hoppity.endsInMs,
    wikiTitle: "Hoppity's Hunt",
    f2pTip: 'Mở `/cf` (Chocolate Factory) sớm để tăng hệ số sản xuất Chocolate miễn phí.',
  });

  return events.sort((a, b) => {
    if (a.status === 'active' && b.status !== 'active') return -1;
    if (a.status !== 'active' && b.status === 'active') return 1;
    return a.startsInMs - b.startsInMs;
  });
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return 'Đang diễn ra';
  const totalSec = Math.floor(ms / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;

  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}
