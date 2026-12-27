import { ALLOWED_PROTOCOLS } from '../shared/constants';
import type { ShortenedLinkPlatform, UrlValidationResult } from '../shared/types';
import {
  REDIRECT_WRAPPER_RULES,
  SHORTENED_TRACKER_RULES,
  matchesHostPattern,
} from './rules/platform-rules';

const MAX_UNWRAP_DEPTH = 3;

function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, '');
}

function tryParseAllowedHttpUrl(candidate: string): URL | null {
  const trimmed = candidate.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    return ALLOWED_PROTOCOLS.has(parsed.protocol) ? parsed : null;
  } catch {
    return null;
  }
}

export function detectShortenedTrackerPlatform(parsedUrl: URL): ShortenedLinkPlatform | null {
  const host = normalizeHost(parsedUrl.hostname);
  const path = parsedUrl.pathname;

  for (const rule of SHORTENED_TRACKER_RULES) {
    const matchesHost = rule.hostPatterns.some((pattern) => host === pattern.toLowerCase());
    if (matchesHost && rule.pathPattern.test(path)) {
      return rule.platform;
    }
  }

  return null;
}

function unwrapRedirectWrappers(
  initialUrl: URL,
):
  | { kind: 'resolved'; url: URL; unwrappedFrom: string[] }
  | { kind: 'opaque'; platform: ShortenedLinkPlatform } {
  let currentUrl = initialUrl;
  const unwrappedFrom: string[] = [];

  for (let depth = 0; depth < MAX_UNWRAP_DEPTH; depth += 1) {
    const matchedRule = REDIRECT_WRAPPER_RULES.find(
      (rule) =>
        rule.hostPatterns.some((pattern) => matchesHostPattern(currentUrl.hostname, pattern)) &&
        rule.pathPattern.test(currentUrl.pathname),
    );

    if (!matchedRule) {
      break;
    }

    let extractedUrl: URL | null = null;
    for (const paramName of matchedRule.targetParams) {
      const value = currentUrl.searchParams.get(paramName);
      if (value) {
        extractedUrl = tryParseAllowedHttpUrl(value);
        if (extractedUrl) {
          break;
        }
      }
    }

    if (extractedUrl) {
      unwrappedFrom.push(`redirect:${matchedRule.id}`);
      currentUrl = extractedUrl;
      continue;
    }

    if (matchedRule.opaqueFallbackPlatform) {
      return { kind: 'opaque', platform: matchedRule.opaqueFallbackPlatform };
    }

    break;
  }

  return { kind: 'resolved', url: currentUrl, unwrappedFrom };
}

export function validateAndInspectUrl(rawInput: string): UrlValidationResult {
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
      code: 'MALFORMED_URL',
    };
  }

  if (!ALLOWED_PROTOCOLS.has(parsedUrl.protocol)) {
    return {
      status: 'invalid_url',
      code: 'UNSUPPORTED_PROTOCOL',
      protocol: parsedUrl.protocol,
    };
  }

  const unwrapResult = unwrapRedirectWrappers(parsedUrl);
  if (unwrapResult.kind === 'opaque') {
    return {
      status: 'shortened_tracker_link',
      platform: unwrapResult.platform,
      originalUrl: trimmed,
    };
  }

  const targetUrl = unwrapResult.url;
  const shortenedPlatform = detectShortenedTrackerPlatform(targetUrl);
  if (shortenedPlatform) {
    return {
      status: 'shortened_tracker_link',
      platform: shortenedPlatform,
      originalUrl: trimmed,
    };
  }

  return {
    status: 'valid',
    originalUrl: trimmed,
    parsedUrl: targetUrl,
    unwrappedFrom: unwrapResult.unwrappedFrom,
  };
}
