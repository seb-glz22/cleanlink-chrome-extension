import type {
  PlatformTrackerRule,
  RedirectWrapperRule,
  ShortenedTrackerRule,
} from '../../shared/types';

export function matchesHostPattern(hostname: string, pattern: string): boolean {
  const normalizedHost = hostname.toLowerCase().replace(/^www\./, '');
  const normalizedPattern = pattern.toLowerCase();

  if (normalizedPattern.endsWith('.')) {
    return (
      normalizedHost.startsWith(normalizedPattern) ||
      normalizedHost.includes(`.${normalizedPattern}`)
    );
  }

  return normalizedHost === normalizedPattern || normalizedHost.endsWith(`.${normalizedPattern}`);
}

/**
 * Reglas específicas por plataforma y ruta:
 * - `allowlist`: conserva únicamente los parámetros funcionales conocidos y elimina
 *   el resto (neutraliza trackers rotativos/ofuscados como `jplx` o `avpt`).
 * - `blocklist`: elimina trackers conocidos preservando consultas complejas.
 */
export const PLATFORM_RULES: readonly PlatformTrackerRule[] = [
  {
    id: 'instagram',
    mode: 'allowlist',
    hostPatterns: ['instagram.com'],
    allowParams: ['img_index', 'hl', 'next'],
  },
  {
    id: 'tiktok',
    mode: 'allowlist',
    hostPatterns: ['tiktok.com'],
    allowParams: ['q', 'lang'],
  },
  {
    id: 'spotify',
    mode: 'allowlist',
    hostPatterns: ['spotify.com'],
    allowParams: ['t'],
  },
  {
    id: 'x',
    mode: 'allowlist',
    hostPatterns: ['x.com', 'twitter.com'],
    allowParams: ['q', 'f', 'lang', 'max_id'],
  },
  {
    id: 'amazon-product',
    mode: 'allowlist',
    hostPatterns: ['amazon.'],
    pathPattern: /\/(?:dp|gp\/product)\/[A-Z0-9]{10}(?:\/|$)/i,
    allowParams: [],
  },
  {
    id: 'amazon',
    mode: 'blocklist',
    hostPatterns: ['amazon.'],
    params: [
      'ref',
      'ref_',
      'aref',
      'tag',
      'qid',
      'sr',
      'keywords',
      'dib',
      'dib_tag',
      'sprefix',
      'crid',
      'dchild',
      'linkcode',
      'camp',
      'creative',
      'creativeasin',
      'ascsubtag',
      'social_share',
      'content-id',
      'starsleft',
      'skiptwisterog',
      'ufe',
      'mcid',
      'sbo',
      'nsdoptoutparam',
      'hydadcr',
      'rnid',
      'xpid',
      'psc',
    ],
    prefixes: ['cm_sw_r', '__mk_', 'hv', 'sp_'],
  },
  {
    id: 'youtube',
    mode: 'blocklist',
    hostPatterns: ['youtube.com', 'youtu.be'],
    params: ['si', 'pp', 'feature', 'ab_channel', 'kw', 'attr_tag'],
  },
  {
    id: 'facebook',
    mode: 'blocklist',
    hostPatterns: ['facebook.com'],
    params: [
      'fbclid',
      'mibextid',
      'rdid',
      'share_url',
      '__tn__',
      'ref',
      'fref',
      'hc_ref',
      'refsrc',
    ],
    prefixes: ['__cft__'],
  },
  {
    id: 'linkedin',
    mode: 'blocklist',
    hostPatterns: ['linkedin.com'],
    params: [
      'trk',
      'trkinfo',
      'lipi',
      'licu',
      'originalsubdomain',
      'refid',
      'trackingid',
      'ebp',
      'midtoken',
      'midsig',
      'otptoken',
      'rcm',
    ],
  },
  {
    id: 'reddit',
    mode: 'blocklist',
    hostPatterns: ['reddit.com'],
    params: ['rdt', 'share_id', 'ref', 'ref_source', 'ref_campaign'],
  },
  {
    id: 'aliexpress',
    mode: 'blocklist',
    hostPatterns: ['aliexpress.'],
    params: [
      'aff_fcid',
      'aff_fsk',
      'aff_platform',
      'aff_trace_key',
      'terminal_id',
      'afsmartredirect',
      'spm',
      'algo_pvid',
      'algo_exp_id',
      'pdp_npi',
      'curpageloguid',
      'utparam-url',
    ],
  },
  {
    id: 'mercadolibre',
    mode: 'blocklist',
    hostPatterns: ['mercadolibre.', 'mercadolivre.'],
    params: [
      'tracking_id',
      'polycard_client',
      'sid',
      'wid',
      'searchvariation',
      'position',
      'search_layout',
    ],
  },
];

/**
 * Acortadores que almacenan la atribución del usuario/afiliado en el servidor
 * antes de redirigir y no pueden limpiarse sin peticiones HTTP externas (ADR-006).
 */
export const SHORTENED_TRACKER_RULES: readonly ShortenedTrackerRule[] = [
  {
    platform: 'tiktok',
    hostPatterns: ['vm.tiktok.com', 'vt.tiktok.com'],
    pathPattern: /^\/[^/]+/,
  },
  {
    platform: 'tiktok',
    hostPatterns: ['tiktok.com', 'm.tiktok.com'],
    pathPattern: /^\/t\/[^/]+/i,
  },
  {
    platform: 'amazon',
    hostPatterns: ['a.co', 'amzn.eu', 'amzn.asia'],
    pathPattern: /^\/d\/[^/]+/i,
  },
  {
    platform: 'amazon',
    hostPatterns: ['amzn.to'],
    pathPattern: /^\/[^/]+/,
  },
];

/**
 * Envoltorios de redirección que suelen incrustar la URL real de destino en un parámetro
 * (`adurl`, `q`, `url`, `u`). Si el parámetro existe se desenvuelve 100 % en local;
 * si viene vacío en enlaces patrocinados opacos (ej. `google.com/aclk?...&adurl=`),
 * se reporta como `opaqueFallbackPlatform` para no corromper el enlace ni dar falso éxito.
 */
export const REDIRECT_WRAPPER_RULES: readonly RedirectWrapperRule[] = [
  {
    id: 'google-ads',
    hostPatterns: ['google.', 'googleadservices.com'],
    pathPattern: /^\/(?:pagead\/)?aclk(?:\/|$)/i,
    targetParams: ['adurl', 'q', 'url'],
    opaqueFallbackPlatform: 'google_ads',
  },
  {
    id: 'google-url',
    hostPatterns: ['google.'],
    pathPattern: /^\/url(?:\/|$)/i,
    targetParams: ['q', 'url'],
  },
  {
    id: 'meta-outbound',
    hostPatterns: ['l.facebook.com', 'lm.facebook.com', 'l.instagram.com'],
    pathPattern: /^\/(?:l\.php)?$/i,
    targetParams: ['u'],
  },
  {
    id: 'youtube-redirect',
    hostPatterns: ['youtube.com'],
    pathPattern: /^\/redirect(?:\/|$)/i,
    targetParams: ['q'],
  },
];
