import {
  GLOBAL_TRACKER_PARAMS,
  GLOBAL_TRACKER_PREFIXES,
  PLATFORM_RULES,
  type PlatformTrackerRule,
} from './trackers';

export type SanitizeResult =
  | {
      status: 'cleaned';
      originalUrl: string;
      cleanedUrl: string;
      removedParams: string[];
    }
  | {
      status: 'already_clean';
      originalUrl: string;
      cleanedUrl: string;
    }
  | {
      status: 'shortened_tracker_link';
      platform: string;
      originalUrl: string;
      reason: string;
    }
  | {
      status: 'empty';
    }
  | {
      status: 'invalid_url';
      reason: string;
    };

function matchesHostPattern(hostname: string, pattern: string): boolean {
  const normalizedHost = hostname.toLowerCase().replace(/^www\./, '');
  const normalizedPattern = pattern.toLowerCase();

  if (normalizedPattern.endsWith('.')) {
    return (
      normalizedHost.startsWith(normalizedPattern) ||
      normalizedHost.includes(`.${normalizedPattern}`)
    );
  }

  return (
    normalizedHost === normalizedPattern ||
    normalizedHost.endsWith(`.${normalizedPattern}`)
  );
}

function getPlatformRulesForUrl(hostname: string, pathname: string): PlatformTrackerRule[] {
  return PLATFORM_RULES.filter(
    (rule) =>
      rule.hostPatterns.some((pattern) => matchesHostPattern(hostname, pattern)) &&
      (!rule.pathPattern || rule.pathPattern.test(pathname)),
  );
}

function detectShortenedTrackerLink(
  parsedUrl: URL,
): { platform: string; reason: string } | null {
  const host = parsedUrl.hostname.toLowerCase().replace(/^www\./, '');
  const path = parsedUrl.pathname;

  const isTikTokShortHost = (host === 'vm.tiktok.com' || host === 'vt.tiktok.com') && path.length > 1;
  const isTikTokShortPath =
    (host === 'tiktok.com' || host === 'm.tiktok.com') && /^\/t\/[^/]+/i.test(path);

  if (isTikTokShortHost || isTikTokShortPath) {
    return {
      platform: 'TikTok',
      reason:
        'Enlace acortado de TikTok: el rastro del usuario está oculto en la redirección del servidor (no en "?"). Ábrelo primero en una pestaña (idealmente en incógnito), copia la URL completa (tiktok.com/@.../video/...) y vuelve a pulsar el botón.',
    };
  }

  const isAmazonShortLink =
    ((host === 'a.co' || host === 'amzn.eu' || host === 'amzn.asia') && /^\/d\/[^/]+/i.test(path)) ||
    (host === 'amzn.to' && path.length > 1);

  if (isAmazonShortLink) {
    return {
      platform: 'Amazon',
      reason:
        'Enlace acortado de Amazon: puede ocultar un código de referencia (ref) o afiliado (tag) en la redirección. Ábrelo primero, copia la URL completa del producto y vuelve a limpiarlo.',
    };
  }

  return null;
}

function cleanAmazonPathRef(parsedUrl: URL): string[] {
  if (!matchesHostPattern(parsedUrl.hostname, 'amazon.')) {
    return [];
  }

  const removedSegments: string[] = [];
  const updatedPath = parsedUrl.pathname.replace(/\/(ref=[^/]+)(?=\/|$)/gi, (_match, segment: string) => {
    removedSegments.push(`path:${segment}`);
    return '';
  });

  if (removedSegments.length > 0) {
    parsedUrl.pathname = updatedPath || '/';
  }

  return removedSegments;
}

export function isTrackerParam(paramName: string, hostname: string, pathname = ''): boolean {
  const key = paramName.toLowerCase();
  const matchedRules = getPlatformRulesForUrl(hostname, pathname);

  // En plataformas con lista blanca (allowlist), se conserva únicamente lo permitido
  // y cualquier otro parámetro (incluidos trackers rotativos/ofuscados) se elimina.
  for (const rule of matchedRules) {
    if (rule.mode === 'allowlist') {
      return !rule.allowParams.includes(key);
    }
  }

  if (GLOBAL_TRACKER_PARAMS.has(key)) {
    return true;
  }

  if (GLOBAL_TRACKER_PREFIXES.some((prefix) => key.startsWith(prefix))) {
    return true;
  }

  for (const rule of matchedRules) {
    if (rule.mode === 'blocklist') {
      if (rule.params.includes(key)) {
        return true;
      }
      if (rule.prefixes?.some((prefix) => key.startsWith(prefix))) {
        return true;
      }
    }
  }

  return false;
}

export function sanitizeUrl(rawInput: string): SanitizeResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return { status: 'empty' };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    return {
      status: 'invalid_url',
      reason: 'El contenido del portapapeles no es una URL válida.',
    };
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return {
      status: 'invalid_url',
      reason: `Protocolo no soportado (${parsedUrl.protocol}). Solo se admiten enlaces http:// o https://.`,
    };
  }

  const shortenedWarning = detectShortenedTrackerLink(parsedUrl);
  if (shortenedWarning) {
    return {
      status: 'shortened_tracker_link',
      platform: shortenedWarning.platform,
      originalUrl: trimmed,
      reason: shortenedWarning.reason,
    };
  }

  const removedPathSegments = cleanAmazonPathRef(parsedUrl);
  const keysToDelete: string[] = [];
  const seenKeys = new Set<string>();

  for (const key of parsedUrl.searchParams.keys()) {
    if (seenKeys.has(key)) {
      continue;
    }
    seenKeys.add(key);

    if (isTrackerParam(key, parsedUrl.hostname, parsedUrl.pathname)) {
      keysToDelete.push(key);
    }
  }

  const removedParams = [...removedPathSegments, ...keysToDelete];

  if (removedParams.length === 0) {
    return {
      status: 'already_clean',
      originalUrl: trimmed,
      cleanedUrl: trimmed,
    };
  }

  for (const key of keysToDelete) {
    parsedUrl.searchParams.delete(key);
  }

  return {
    status: 'cleaned',
    originalUrl: trimmed,
    cleanedUrl: parsedUrl.toString(),
    removedParams,
  };
}
