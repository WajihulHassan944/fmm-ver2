import { dateOnlyToLocalDate, getDateOnlyKey } from '@/Utils/dateOnly';

export const FMM_ASSET_BASE = '/images/fmm-experience';
export const AFFILIATE_AVATAR_FALLBACK = `${FMM_ASSET_BASE}/avatar-placeholder.svg`;

const GENERIC_FIGHTER_FALLBACKS = {
  A: 'fighter-action-blue.webp',
  B: 'fighter-action-red.webp',
};

export const safeArray = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);

export const getFallbackFighterImage = (side = 'A') => {
  const key = String(side).toUpperCase() === 'A' ? 'A' : 'B';
  return `${FMM_ASSET_BASE}/${GENERIC_FIGHTER_FALLBACKS[key]}`;
};

export const getFightId = (match) => match?._id || match?.id || match?.matchId || '';

export const getFightCategory = (match) => {
  const value = match?.matchCategoryTwo
    || match?.matchCategory
    || match?.effectiveCategory
    || match?.displayCategory
    || match?.categoryLabel
    || match?.sport
    || match?.category
    || 'MMA';
  return String(value || 'MMA').trim() || 'MMA';
};


export const getFighterName = (match, side = 'A') => {
  const isA = String(side).toUpperCase() === 'A';
  const ref = isA ? match?.fighterAId : match?.fighterBId;
  const fighter = isA ? match?.fighterA : match?.fighterB;
  const candidates = isA
    ? [fighter?.displayName, fighter?.name, ref?.displayName, ref?.name, match?.fighterAName, match?.fighterOneName, match?.matchFighterA]
    : [fighter?.displayName, fighter?.name, ref?.displayName, ref?.name, match?.fighterBName, match?.fighterTwoName, match?.matchFighterB];
  const direct = candidates.find((value) => typeof value === 'string' && value.trim() && value.trim().toLowerCase() !== 'null');
  if (direct) return direct;
  const nameParts = String(match?.matchName || '').split(/\s+vs\.?\s+/i);
  const fromMatchName = isA ? nameParts[0] : nameParts[1];
  if (fromMatchName && fromMatchName.trim()) return fromMatchName.trim();
  return isA ? 'Fighter A' : 'Fighter B';
};

export const getFightName = (match) => {
  if (match?.matchName) return match.matchName;
  return `${getFighterName(match, 'A')} vs ${getFighterName(match, 'B')}`;
};

const pickRenderableImage = (...values) => values.find((value) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text && !['null', 'undefined', 'none', 'n/a'].includes(text.toLowerCase());
});

// Cloudinary fight art is often stored at poster resolution. Request a
// responsive delivery variant for cards instead of downloading the original
// multi-megabyte flyer. Non-Cloudinary and local assets stay untouched.
export const optimizeFightImageUrl = (value, width = 960) => {
  const raw = String(value || '').trim();
  if (!raw || !/res\.cloudinary\.com/i.test(raw) || !raw.includes('/upload/')) return raw;
  if (/\/upload\/(?:[^/]*,)?(?:f_auto|q_auto|w_\d+)/i.test(raw)) return raw;
  const safeWidth = Math.max(160, Math.min(1600, Number(width) || 720));
  return raw.replace('/upload/', `/upload/f_auto,q_auto:good,c_limit,w_${safeWidth},dpr_auto/`);
};

export const useImageFallback = (event, fallback = AFFILIATE_AVATAR_FALLBACK) => {
  const image = event?.currentTarget;
  if (!image || image.dataset.fallbackApplied === 'true') return;
  image.dataset.fallbackApplied = 'true';
  image.src = fallback;
};

const getNestedImageValue = (value) => {
  if (!value || typeof value === 'string') return '';
  return pickRenderableImage(
    value.primaryImage,
    value.resolvedImage,
    value.imageUrl,
    value.profileImage,
    value.fighterImage,
    value.avatar,
    value.image,
    value.imageHealth?.url,
    value.imageHealth?.secure_url,
    value.imageHealth?.primaryImage,
  ) || '';
};

export const getFighterImage = (match, side = 'A', index = 0) => {
  const isA = String(side).toUpperCase() === 'A';
  const override = isA ? match?.fighterAImageOverride : match?.fighterBImageOverride;
  const ownImage = isA ? match?.fighterAImage : match?.fighterBImage;
  if (override === true && pickRenderableImage(ownImage)) return optimizeFightImageUrl(ownImage);
  const candidates = isA
    ? [
        // Highest priority: normalized fighter-library/database image fields.
        match?.fighterAPrimaryImage,
        match?.fighterAResolvedImage,
        match?.fighterAImageResolved,
        match?.resolvedFighterAImage,
        match?.featuredFightFighterAImage,
        getNestedImageValue(match?.fighterA),
        getNestedImageValue(match?.fighterAId),
        getNestedImageValue(match?.fighterOne),
        getNestedImageValue(match?.fighterOneId),
        // Fallback only: legacy fight-side images kept for old records.
        match?.fighterAImage,
        match?.fighterAImageUrl,
        match?.fighterAImageURL,
        match?.matchFighterAImage,
        match?.fighterOneImage,
        match?.fighterOneImageUrl,
        match?.imageA,
      ]
    : [
        match?.fighterBPrimaryImage,
        match?.fighterBResolvedImage,
        match?.fighterBImageResolved,
        match?.resolvedFighterBImage,
        match?.featuredFightFighterBImage,
        getNestedImageValue(match?.fighterB),
        getNestedImageValue(match?.fighterBId),
        getNestedImageValue(match?.fighterTwo),
        getNestedImageValue(match?.fighterTwoId),
        match?.fighterBImage,
        match?.fighterBImageUrl,
        match?.fighterBImageURL,
        match?.matchFighterBImage,
        match?.fighterTwoImage,
        match?.fighterTwoImageUrl,
        match?.imageB,
      ];
  const direct = pickRenderableImage(...candidates);
  if (direct) return optimizeFightImageUrl(direct);
  return getFallbackFighterImage(side, index);
};

const normalizeTime = (value) => {
  const matchedTime = String(value || '').trim().match(/^(\d{1,2}):(\d{2})/);
  if (!matchedTime) return '00:00';
  return `${String(matchedTime[1]).padStart(2, '0')}:${matchedTime[2]}`;
};

export const parseFightDate = (match) => {
  const raw = match?.matchDateKey || match?.eventDateKey || match?.matchDate || match?.date || match?.scheduledAt || match?.startDate;
  if (!raw) return null;
  const dateOnly = getDateOnlyKey(raw);
  const time = normalizeTime(match?.matchTime || match?.time || (String(raw).includes('T') ? String(raw).split('T')[1] : ''));
  const parsed = dateOnlyToLocalDate(dateOnly, time);
  if (parsed && !Number.isNaN(parsed.getTime())) return parsed;
  const fallback = new Date(raw);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
};

export const getFightStatus = (match, now = new Date()) => {
  const source = `${match?.matchStatus || ''} ${match?.matchShadowStatus || ''} ${match?.matchShadowOpenStatus || ''} ${match?.timelineBucket || ''}`.toLowerCase();
  const type = `${match?.matchType || ''} ${match?.sourceType || ''} ${match?.__source || ''} ${match?.collection || ''}`.toLowerCase();
  const date = parseFightDate(match);
  const isFuture = date && date.getTime() >= now.getTime();

  if (source.includes('past')) return 'past';

  // Shadow templates are past/template records unless an affiliate gives
  // them a future promotion date, then they become upcoming.
  if (type.includes('shadow')) return isFuture ? 'upcoming' : 'past';

  if (/(finished|completed|closed|past|result|final)/.test(source)) return 'past';
  if (date && date.getTime() < now.getTime()) return 'past';
  if (source.includes('upcoming')) return 'upcoming';
  if (/\blive now\b|\bscoring\b/.test(source)) return 'live';
  if (type.includes('live') || source.includes('live fight')) return 'upcoming';
  return 'upcoming';
};

export const getFightStatusLabel = (match) => {
  const status = getFightStatus(match);
  if (status === 'live') return 'Live now';
  if (status === 'past') return 'Final result';
  return 'Entry open';
};

export const formatFightDate = (match, options = {}) => {
  const date = parseFightDate(match);
  if (!date) return 'Date & time TBA';
  const base = options.short
    ? { month: 'short', day: 'numeric', year: 'numeric' }
    : { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
  const datePart = date.toLocaleDateString('en-US', base);
  if (options.dateOnly) return datePart;
  const rawTime = String(match?.matchTime || match?.time || '').trim();
  const timeIsTba = match?.timeTba === true || !rawTime || /^00:00(?::00)?$/.test(rawTime) || /^12:00\s*AM$/i.test(rawTime);
  if (timeIsTba) return `${datePart} · TIME TBA`;
  const timePart = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${datePart} · ${timePart}`;
};

export const getFightDayParts = (match) => {
  const date = parseFightDate(match);
  if (!date) return { day: 'TBA', month: '' };
  return {
    day: date.toLocaleDateString('en-US', { day: '2-digit' }),
    month: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
  };
};

export const getFightPlayerCount = (match) => {
  const predictions = safeArray(match?.userPredictions);
  const raw = match?.playerCount ?? match?.players ?? match?.entryCount ?? match?.entries ?? match?.participantCount ?? predictions.length ?? 0;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : 0;
};

export const getFightPrize = (match) => {
  const raw = match?.pot ?? match?.currentPot ?? match?.prizePool ?? match?.prize ?? match?.rewardAmount ?? match?.entryPrize ?? 0;
  const amount = Number(String(raw || '').replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(amount) || amount <= 0) return 'OPEN FM COINS';
  return `${amount.toLocaleString()} FM COINS`;
};

export const getFightRounds = (match) => {
  const rounds = match?.maxRounds || match?.rounds || match?.numberOfRounds;
  return rounds ? `${rounds} rounds` : 'Prediction card';
};

export const getFightSearchText = (match) => [
  match?.matchName,
  getFighterName(match, 'A'),
  getFighterName(match, 'B'),
  getFightCategory(match),
  match?.location,
  match?.venue,
].filter(Boolean).join(' ').toLowerCase();


const normalizeFightKeyPart = (value = '') => String(value || '')
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const hasRenderableImage = (value) => typeof value === 'string' && value.trim() && value.trim().toLowerCase() !== 'null';

const getFightQualityScore = (match = {}) => {
  const status = getFightStatus(match);
  const statusScore = status === 'live' ? 9000 : status === 'upcoming' ? 7000 : 5000;
  const typeScore = String(match?.matchType || '').toUpperCase() === 'LIVE' ? 400 : 0;
  const imageScore = [
    match?.fighterAPrimaryImage,
    match?.fighterBPrimaryImage,
    match?.resolvedFighterAImage,
    match?.resolvedFighterBImage,
    match?.fighterAResolvedImage,
    match?.fighterBResolvedImage,
    getNestedImageValue(match?.fighterA),
    getNestedImageValue(match?.fighterB),
    getNestedImageValue(match?.fighterAId),
    getNestedImageValue(match?.fighterBId),
    match?.fighterAImage,
    match?.fighterBImage,
    match?.promotionBackground,
  ].filter(hasRenderableImage).length * 40;
  const statScore = safeArray(match?.BoxingMatch?.fighterOneStats).length || safeArray(match?.MMAMatch?.fighterOneStats).length ? 80 : 0;
  const videoScore = hasRenderableImage(match?.matchVideoUrl) ? 25 : 0;
  const dateScore = parseFightDate(match)?.getTime() || 0;
  return statusScore + typeScore + imageScore + statScore + videoScore + Math.min(dateScore / 100000000000, 50);
};

export const getPublicFightDuplicateKey = (match = {}) => {
  // Fighter names occasionally arrive with spacing differences (for example
  // "Hadribeaj" vs "Hadri beaj"). Treat those as one public card.
  const fighterA = normalizeFightKeyPart(getFighterName(match, 'A')).replace(/\s+/g, '');
  const fighterB = normalizeFightKeyPart(getFighterName(match, 'B')).replace(/\s+/g, '');
  if (!fighterA || !fighterB || fighterA === 'fighter a' || fighterB === 'fighter b') {
    return normalizeFightKeyPart(getFightId(match)) || normalizeFightKeyPart(match?.matchName);
  }
  const orderedPair = [fighterA, fighterB].sort().join('::');
  const rawDate = getDateOnlyKey(match?.matchDateKey || match?.eventDateKey || match?.matchDate || match?.date || match?.scheduledAt || '');
  const datePart = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '';
  return [
    orderedPair,
    normalizeFightKeyPart(getFightCategory(match)),
    String(match?.maxRounds || match?.rounds || ''),
    datePart,
  ].filter(Boolean).join('|');
};

export const dedupePublicFights = (matches = []) => {
  const selected = [];
  const aliasToIndex = new Map();

  safeArray(matches).forEach((match) => {
    const idKey = normalizeFightKeyPart(getFightId(match));
    const duplicateKey = getPublicFightDuplicateKey(match);
    const aliases = [idKey ? `id:${idKey}` : '', duplicateKey ? `fight:${duplicateKey}` : ''].filter(Boolean);
    if (!aliases.length) return;

    const existingIndex = aliases.map((alias) => aliasToIndex.get(alias)).find((index) => index !== undefined);
    if (existingIndex === undefined) {
      const nextIndex = selected.length;
      selected.push(match);
      aliases.forEach((alias) => aliasToIndex.set(alias, nextIndex));
      return;
    }

    const current = selected[existingIndex];
    if (!current || getFightQualityScore(match) > getFightQualityScore(current)) selected[existingIndex] = match;
    const chosen = selected[existingIndex] || match;
    const chosenId = normalizeFightKeyPart(getFightId(chosen));
    const chosenDuplicate = getPublicFightDuplicateKey(chosen);
    [...aliases, chosenId ? `id:${chosenId}` : '', chosenDuplicate ? `fight:${chosenDuplicate}` : '']
      .filter(Boolean)
      .forEach((alias) => aliasToIndex.set(alias, existingIndex));
  });

  return selected.filter(Boolean);
};

export const sortFights = (matches, direction = 'asc') => [...safeArray(matches)].sort((a, b) => {
  const aDate = parseFightDate(a)?.getTime() ?? Number.MAX_SAFE_INTEGER;
  const bDate = parseFightDate(b)?.getTime() ?? Number.MAX_SAFE_INTEGER;
  return direction === 'desc' ? bDate - aDate : aDate - bDate;
});

export const splitFightsByStatus = (matches) => {
  const groups = { upcoming: [], live: [], past: [] };
  safeArray(matches).forEach((match) => groups[getFightStatus(match)].push(match));
  groups.upcoming = sortFights(groups.upcoming, 'asc');
  groups.live = sortFights(groups.live, 'asc');
  groups.past = sortFights(groups.past, 'desc');
  return groups;
};
