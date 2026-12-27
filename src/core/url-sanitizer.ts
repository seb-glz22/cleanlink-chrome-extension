import { AMAZON_HOST_PATTERN, AMAZON_PATH_REF_REGEX } from '../shared/constants';
import type { GlobalTrackerCatalog, PlatformTrackerRule, SanitizeResult } from '../shared/types';
import defaultTrackersData from './rules/default-trackers.json';
import { PLATFORM_RULES, matchesHostPattern } from './rules/platform-rules';
import { validateAndInspectUrl } from './url-validator';

const defaultTrackers: GlobalTrackerCatalog = defaultTrackersData;
const GLOBAL_EXACT_SET: ReadonlySet<string> = new Set(
  defaultTrackers.exactParams.map((param) => param.toLowerCase()),
);
const GLOBAL_PREFIXES: readonly string[] = defaultTrackers.prefixes.map((prefix) =>
  prefix.toLowerCase(),
);

function getPlatformRulesForUrl(hostname: string, pathname: string): PlatformTrackerRule[] {
  return PLATFORM_RULES.filter(
    (rule) =>
      rule.hostPatterns.some((pattern) => matchesHostPattern(hostname, pattern)) &&
      (!rule.pathPattern || rule.pathPattern.test(pathname)),
  );
}

function cleanAmazonPathRef(parsedUrl: URL): string[] {
  if (!matchesHostPattern(parsedUrl.hostname, AMAZON_HOST_PATTERN)) {
    return [];
  }

  const removedSegments: string[] = [];
  const updatedPath = parsedUrl.pathname.replace(
    AMAZON_PATH_REF_REGEX,
    (_match, segment: string) => {
      removedSegments.push(`path:${segment}`);
      return '';
    },
  );

  if (removedSegments.length > 0) {
    parsedUrl.pathname = updatedPath || '/';
  }

  return removedSegments;
}

export function isTrackerParam(paramName: string, hostname: string, pathname = ''): boolean {
  const key = paramName.toLowerCase();
  const matchedRules = getPlatformRulesForUrl(hostname, pathname);

  for (const rule of matchedRules) {
    if (rule.mode === 'allowlist') {
      return !rule.allowParams.includes(key);
    }
  }

  if (GLOBAL_EXACT_SET.has(key)) {
    return true;
  }

  if (GLOBAL_PREFIXES.some((prefix) => key.startsWith(prefix))) {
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
  const validation = validateAndInspectUrl(rawInput);

  if (validation.status !== 'valid') {
    return validation;
  }

  const { originalUrl, parsedUrl, unwrappedFrom } = validation;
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

  const removedParams = [...unwrappedFrom, ...removedPathSegments, ...keysToDelete];

  if (removedParams.length === 0) {
    return {
      status: 'already_clean',
      originalUrl,
      cleanedUrl: originalUrl,
    };
  }

  for (const key of keysToDelete) {
    parsedUrl.searchParams.delete(key);
  }

  return {
    status: 'cleaned',
    originalUrl,
    cleanedUrl: parsedUrl.toString(),
    removedParams,
  };
}
