export type PlatformTrackerRule =
  | {
      readonly id: string;
      readonly mode: 'blocklist';
      readonly hostPatterns: readonly string[];
      readonly pathPattern?: RegExp;
      readonly params: readonly string[];
      readonly prefixes?: readonly string[];
    }
  | {
      readonly id: string;
      readonly mode: 'allowlist';
      readonly hostPatterns: readonly string[];
      readonly pathPattern?: RegExp;
      readonly allowParams: readonly string[];
    };

/**
 * Parámetros de rastreo globales (campañas de marketing, analítica y share IDs comunes).
 * Todos en minúsculas para comparación insensible a mayúsculas/minúsculas.
 */
export const GLOBAL_TRACKER_PARAMS: ReadonlySet<string> = new Set([
  // Campañas de marketing y click IDs
  'fbclid',
  'gclid',
  'dclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'yclid',
  'ttclid',
  'twclid',
  'li_fat_id',
  'irclickid',
  'rb_clickid',
  'click_id',
  'gad_source',
  'gad_campaignid',
  's_kwcid',
  'ef_id',
  'epik',
  // Email marketing y CRM
  'mc_cid',
  'mc_eid',
  '_hsenc',
  '_hsmi',
  'hsctatracking',
  'mkt_tok',
  'oly_enc_id',
  'oly_anon_id',
  'vero_id',
  'wickedid',
  'zanpid',
  '_openstat',
  '_bta_tid',
  '_bta_c',
  'dm_i',
  // Atribución y afiliados genéricos
  'wt_mc',
  'cmpid',
  'icid',
  'ncid',
  'ocid',
  'scid',
  's_cid',
  'src_cmp',
  'aff_id',
  'aff_sub',
  'spm',
  'scm',
  // Identificadores comunes de compartición/perfil seguros a nivel global
  'igsh',
  'igshid',
  'si',
  'share_id',
  'ref_src',
  'ref_url',
  'tracking_id',
]);

/**
 * Prefijos de parámetros de rastreo de alta confianza.
 */
export const GLOBAL_TRACKER_PREFIXES: readonly string[] = [
  'utm_',
  'hsa_',
  'mtm_',
  'pk_',
  'pf_rd_',
  'pd_rd_',
  'itm_',
  'vero_',
  'oly_',
  'mc_',
  'matt_',
  'cq_',
  'reco_',
];

/**
 * Reglas específicas por plataforma:
 * - `allowlist`: conserva SOLO los parámetros funcionales conocidos y elimina todo lo demás
 *   (derrota trackers rotativos/ofuscados como `jplx` o `avpt` en Instagram).
 * - `blocklist`: elimina parámetros de rastreo específicos sin romper sitios con queries complejas.
 */
export const PLATFORM_RULES: readonly PlatformTrackerRule[] = [
  {
    id: 'instagram',
    mode: 'allowlist',
    hostPatterns: ['instagram.com'],
    // Conserva carrusel (`img_index`), idioma (`hl`) y redirección de login (`next`).
    // Elimina `igsh`, `igshid`, `utm_*` y cualquier tracker rotativo (`jplx`, `avpt`, etc.).
    allowParams: ['img_index', 'hl', 'next'],
  },
  {
    id: 'tiktok',
    mode: 'allowlist',
    hostPatterns: ['tiktok.com'],
    // Conserva solo búsqueda (`q`) e idioma (`lang`).
    // Elimina `sec_uid`, `u_code`, `user_id`, `share_author_id`, `web_id`, `_t`, `_r`, etc.
    allowParams: ['q', 'lang'],
  },
  {
    id: 'spotify',
    mode: 'allowlist',
    hostPatterns: ['spotify.com'],
    // Conserva timestamp (`t`) en episodios/pistas y elimina `si`, `pt`, `context`, etc.
    allowParams: ['t'],
  },
  {
    id: 'x',
    mode: 'allowlist',
    hostPatterns: ['x.com', 'twitter.com'],
    // Conserva parámetros de búsqueda (`q`, `f`, `lang`, `max_id`) y elimina `s`, `t`, `ref_src`, etc.
    allowParams: ['q', 'f', 'lang', 'max_id'],
  },
  {
    id: 'youtube',
    mode: 'blocklist',
    hostPatterns: ['youtube.com', 'youtu.be'],
    // Preserva `v`, `t`, `list`, `index`, `search_query`, `lc`, etc.
    params: ['si', 'pp', 'feature', 'ab_channel', 'kw', 'attr_tag'],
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
    id: 'facebook',
    mode: 'blocklist',
    hostPatterns: ['facebook.com'],
    params: ['fbclid', 'mibextid', 'rdid', 'share_url', '__tn__', 'ref', 'fref', 'hc_ref', 'refsrc'],
    prefixes: ['__cft__'],
  },
  {
    id: 'amazon-product',
    mode: 'allowlist',
    hostPatterns: ['amazon.'],
    // En páginas de producto (/dp/ASIN o /gp/product/ASIN), el ASIN ya identifica
    // el producto y ningún query param de rastreo/patrocinado es necesario.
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
    id: 'reddit',
    mode: 'blocklist',
    hostPatterns: ['reddit.com'],
    // Preserva `context` en hilos de comentarios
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
    params: ['tracking_id', 'polycard_client', 'sid', 'wid', 'searchvariation', 'position', 'search_layout'],
  },
];
