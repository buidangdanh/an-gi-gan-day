import { normalize } from './domain';

export type OccasionKind = 'date' | 'solo';
export type OccasionOverride = 'date' | 'solo' | 'none' | null;
export type OccasionTier = 'admin' | 'community' | 'auto';

export const COMMUNITY_CONFIRM_THRESHOLD = 3;

export type OccasionInfo = {
 kind: OccasionKind;
 tier: OccasionTier;
 badgeLabel: string;
 detailTitle: string;
 reason: string;
 dateVotes: number;
 soloVotes: number;
};

export const DATE_GROUPS_STRONG = [
 'ẩm thực Nhật',
 'pizza & mì Ý',
 'bánh ngọt',
 'ẩm thực Hàn',
 'bar & bia',
] as const;

export const DATE_GROUPS_COZY = [
 'nướng',
 'lẩu',
 'bò',
 'hải sản',
 'ẩm thực Trung Hoa',
 'chả cá lã vọng',
 'cà phê',
 'cà phê trứng',
] as const;

export const SOLO_GROUPS_MEAL = [
 'phở',
 'phở bò',
 'phở gà',
 'bún',
 'bún bò huế',
 'bún riêu cua',
 'bún chả',
 'bún thang',
 'bún ốc',
 'bánh đa cua',
 'cơm',
 'cơm tấm',
 'bánh mì',
 'bánh mì sốt vang',
 'mì & hủ tiếu',
 'hủ tiếu',
 'bánh canh',
 'mì quảng & cao lầu',
 'miến',
 'miến lươn',
 'cháo',
 'cháo sườn',
 'xôi',
 'xôi xéo',
 'bánh cuốn',
 'bánh cuốn nóng',
 'bánh giò',
 'burger & đồ ăn nhanh',
 'chay',
 'chè & tráng miệng',
 'kem',
 'kem tràng tiền',
] as const;

export const SOLO_GROUPS_DRINK = [
 'cà phê',
 'cà phê trứng',
 'trà & đồ uống',
 'trà sữa',
] as const;

const DATE_STRONG_SET = new Set<string>(DATE_GROUPS_STRONG);
const DATE_COZY_SET = new Set<string>(DATE_GROUPS_COZY);
const SOLO_MEAL_SET = new Set<string>(SOLO_GROUPS_MEAL);
const SOLO_DRINK_SET = new Set<string>(SOLO_GROUPS_DRINK);

const SPACE_HINTS: Array<{ re: RegExp; label: string }> = [
 { re: /\b(rooftop|skybar|sky bar|skyline)\b/, label: 'tên có Rooftop / Sky' },
 { re: /\b(bistro|wine|steak|steakhouse)\b/, label: 'phong cách Bistro / Steak' },
 { re: /\b(lounge|terrace)\b/, label: 'không gian Lounge / Terrace' },
 { re: /\b(garden|san vuong)\b/, label: 'không gian sân vườn' },
 { re: /\b(ho tay|ven ho|truc bach)\b/, label: 'khu vực ven hồ' },
 { re: /\b(view)\b/, label: 'tên quán có View' },
];

const SOLO_HINTS: Array<{ re: RegExp; label: string }> = [
 { re: /\b(book|books|sach|library|reading|study|work|workspace|coworking|roastery|specialty|acoustic)\b/, label: 'không gian đọc sách / ngồi làm việc' },
 { re: /\b(express|takeaway|take away|mang di|kiosk)\b/, label: 'phục vụ nhanh gọn' },
];

function detectSpaceHint(normText: string): string | null {
 for (const item of SPACE_HINTS) {
  if (item.re.test(normText)) return item.label;
 }
 return null;
}

function detectSoloHint(normText: string): string | null {
 for (const item of SOLO_HINTS) {
  if (item.re.test(normText)) return item.label;
 }
 return null;
}

function sqlStringArray(items: readonly string[]): string {
 return `ARRAY[${items.map((x) => `'${x.replace(/'/g, "''")}'`).join(',')}]::text[]`;
}

/**
 * Fast SQL filter predicate for `occasion = 'date' | 'solo'`.
 * Matches Admin-selected, Community-confirmed (>= 3 votes), and Auto-qualified restaurants.
 */
export function occasionWhereSql(occasion: OccasionKind, alias = 'r'): string {
 if (occasion === 'date') {
  return `(
   ${alias}.occasion_override IS DISTINCT FROM 'none'
   AND ${alias}.occasion_override IS DISTINCT FROM 'solo'
   AND (
    ${alias}.occasion_override = 'date'
    OR ${alias}.date_votes >= ${COMMUNITY_CONFIRM_THRESHOLD}
    OR ${alias}.primary_group = ANY(${sqlStringArray(DATE_GROUPS_STRONG)})
    OR (
     ${alias}.primary_group = ANY(${sqlStringArray(DATE_GROUPS_COZY)})
     AND (${alias}.image_url IS NOT NULL OR ${alias}.popularity_saves >= 1 OR ${alias}.date_votes >= 1)
    )
    OR ${alias}.name_norm ~ '\\m(rooftop|skybar|sky|lounge|bistro|wine|steak|steakhouse|terrace|garden|san vuong|ho tay|ven ho|view)\\M'
   )
  )`;
 }

 return `(
  ${alias}.occasion_override IS DISTINCT FROM 'none'
  AND ${alias}.occasion_override IS DISTINCT FROM 'date'
  AND (
   ${alias}.occasion_override = 'solo'
   OR ${alias}.solo_votes >= ${COMMUNITY_CONFIRM_THRESHOLD}
   OR ${alias}.primary_group = ANY(${sqlStringArray(SOLO_GROUPS_MEAL)})
   OR (
    ${alias}.primary_group = ANY(${sqlStringArray(SOLO_GROUPS_DRINK)})
    AND NOT (${alias}.name_norm ~ '\\m(rooftop|skybar|lounge|wine|steak|steakhouse)\\M')
   )
   OR ${alias}.name_norm ~ '\\m(book|books|sach|library|reading|study|work|workspace|coworking|roastery|specialty|express|takeaway|kiosk)\\M'
  )
 )`;
}

export function occasionTierRank(
 row: { occasion_override?: string | null; date_votes?: number | null; solo_votes?: number | null },
 target: OccasionKind,
): 0 | 1 | 2 {
 if (row.occasion_override === target) return 0;
 const votes = Number(target === 'date' ? row.date_votes || 0 : row.solo_votes || 0);
 if (votes >= COMMUNITY_CONFIRM_THRESHOLD) return 1;
 return 2;
}

/**
 * Compute grounded occasion badge + honest 1-line reason strictly from real signals on the restaurant row.
 */
export function computeOccasionInfo(row: {
 name?: string | null;
 address?: string | null;
 name_norm?: string | null;
 primary_group?: string | null;
 image_url?: string | null;
 popularity_saves?: number | null;
 occasion_override?: string | null;
 date_votes?: number | null;
 solo_votes?: number | null;
}): OccasionInfo | null {
 const override = (row.occasion_override || null) as OccasionOverride;
 const dateVotes = Math.max(0, Math.floor(Number(row.date_votes || 0)));
 const soloVotes = Math.max(0, Math.floor(Number(row.solo_votes || 0)));

 if (override === 'none') {
  return null;
 }

 const group = (row.primary_group || '').trim();
 const hasValidGroup = Boolean(group && group !== 'chưa phân nhóm');
 const saves = Math.max(0, Math.floor(Number(row.popularity_saves || 0)));
 const hasPhoto = Boolean(row.image_url);
 const normSource = row.name_norm
  ? `${row.name_norm} ${row.address ? normalize(row.address) : ''}`
  : normalize(`${row.name || ''} ${row.address || ''}`);

 const spaceHint = detectSpaceHint(normSource);
 const soloHint = detectSoloHint(normSource);
 const savesPart = saves >= 1 ? `${saves.toLocaleString('vi-VN')} ❤️` : null;

 // 1. Admin manual curation always wins
 if (override === 'date' || override === 'solo') {
  const parts = [
   'Quản trị viên tuyển chọn',
   hasValidGroup ? `nhóm ${group}` : null,
   override === 'date' ? spaceHint : soloHint,
   savesPart,
  ].filter(Boolean);

  return {
   kind: override,
   tier: 'admin',
   badgeLabel: override === 'date' ? '✓ Hợp hẹn hò' : '✓ Hợp đi 1 mình',
   detailTitle: override === 'date' ? '✓ Tuyển chọn hợp hẹn hò' : '✓ Tuyển chọn hợp đi một mình',
   reason: parts.join(' · '),
   dateVotes,
   soloVotes,
  };
 }

 // 2. Community confirmation (>= 3 votes)
 if (dateVotes >= COMMUNITY_CONFIRM_THRESHOLD || soloVotes >= COMMUNITY_CONFIRM_THRESHOLD) {
  const kind: OccasionKind = dateVotes >= soloVotes ? 'date' : 'solo';
  const count = kind === 'date' ? dateVotes : soloVotes;
  const parts = [
   `${count.toLocaleString('vi-VN')} thực khách xác nhận ${kind === 'date' ? 'hợp hẹn hò' : 'hợp đi một mình'}`,
   hasValidGroup ? `nhóm ${group}` : null,
   kind === 'date' ? spaceHint : soloHint,
   savesPart,
  ].filter(Boolean);

  return {
   kind,
   tier: 'community',
   badgeLabel: kind === 'date' ? '✓ Hợp hẹn hò' : '✓ Hợp đi 1 mình',
   detailTitle: kind === 'date' ? '✓ Được xác nhận hợp hẹn hò' : '✓ Được xác nhận hợp đi một mình',
   reason: parts.join(' · '),
   dateVotes,
   soloVotes,
  };
 }

 // 3. Rule-based auto suggestion (strictly grounded in real attributes, threshold >= 3)
 let dateScore = 0;
 if (DATE_STRONG_SET.has(group)) dateScore += 3;
 else if (DATE_COZY_SET.has(group)) dateScore += 2;
 if (spaceHint) dateScore += 3;
 if (hasPhoto && (DATE_STRONG_SET.has(group) || DATE_COZY_SET.has(group) || spaceHint)) dateScore += 1;
 if (saves >= 10) dateScore += 2;
 else if (saves >= 1) dateScore += 1;
 dateScore += dateVotes * 2;

 let soloScore = 0;
 if (SOLO_MEAL_SET.has(group)) soloScore += 3;
 else if (SOLO_DRINK_SET.has(group) && !spaceHint) soloScore += 2;
 if (soloHint) soloScore += 3;
 if (saves >= 5 && (SOLO_MEAL_SET.has(group) || SOLO_DRINK_SET.has(group))) soloScore += 1;
 soloScore += soloVotes * 2;

 if (dateScore < 3 && soloScore < 3) {
  return null;
 }

 if (dateScore >= soloScore) {
  const parts: string[] = [];
  if (hasValidGroup) parts.push(`Nhóm ${group}`);
  if (spaceHint) parts.push(spaceHint);
  else if (hasPhoto) parts.push('có ảnh quán');
  if (savesPart) parts.push(savesPart);
  if (dateVotes > 0) parts.push(`${dateVotes} lượt đồng tình`);

  return {
   kind: 'date',
   tier: 'auto',
   badgeLabel: 'Gợi ý hẹn hò',
   detailTitle: 'Gợi ý phù hợp hẹn hò',
   reason: parts.join(' · ') || 'Nhóm món phù hợp đi hai người',
   dateVotes,
   soloVotes,
  };
 }

 const soloParts: string[] = [];
 if (SOLO_MEAL_SET.has(group)) {
  soloParts.push(`Nhóm ${group} — suất ăn gọn cho 1 người`);
 } else if (hasValidGroup) {
  soloParts.push(`Nhóm ${group}`);
 }
 if (soloHint) soloParts.push(soloHint);
 if (savesPart) soloParts.push(savesPart);
 if (soloVotes > 0) soloParts.push(`${soloVotes} lượt đồng tình`);

 return {
  kind: 'solo',
  tier: 'auto',
  badgeLabel: 'Gợi ý đi 1 mình',
  detailTitle: 'Gợi ý phù hợp đi một mình',
  reason: soloParts.join(' · ') || 'Phục vụ gọn, thoải mái đi một mình',
  dateVotes,
  soloVotes,
 };
}
