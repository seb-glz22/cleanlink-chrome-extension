import { describe, expect, it } from 'vitest';
import { isTrackerParam, sanitizeUrl } from '../../src/core/url-sanitizer';
import fixtures from '../fixtures/sample-urls.json';

describe('url-sanitizer', () => {
  it.each(fixtures.cleanedCases)(
    'limpia correctamente: $name',
    ({ input, expected, expectedRemoved }) => {
      const result = sanitizeUrl(input);

      expect(result).toEqual({
        status: 'cleaned',
        originalUrl: input.trim(),
        cleanedUrl: expected,
        removedParams: expectedRemoved,
      });
    },
  );

  it.each(fixtures.alreadyCleanCases)('reporta already_clean para: %s', (input) => {
    const trimmed = input.trim();
    expect(sanitizeUrl(input)).toEqual({
      status: 'already_clean',
      originalUrl: trimmed,
      cleanedUrl: trimmed,
    });
  });

  it.each(fixtures.shortenedCases)(
    'reporta shortened_tracker_link para: $input',
    ({ input, platform }) => {
      expect(sanitizeUrl(input)).toEqual({
        status: 'shortened_tracker_link',
        platform,
        originalUrl: input,
      });
    },
  );

  it('limpia /ref=... en portada de Amazon dejando `/` válido', () => {
    const result = sanitizeUrl('https://www.amazon.es/ref=nav_logo');
    expect(result).toEqual({
      status: 'cleaned',
      originalUrl: 'https://www.amazon.es/ref=nav_logo',
      cleanedUrl: 'https://www.amazon.es/',
      removedParams: ['path:ref=nav_logo'],
    });
  });

  it('limpia AliExpress y MercadoLibre preservando otros parámetros', () => {
    const ali = sanitizeUrl(
      'https://es.aliexpress.com/item/100500.html?spm=a2g0o&aff_fcid=123&sku_id=999',
    );
    expect(ali.status === 'cleaned' && ali.cleanedUrl).toBe(
      'https://es.aliexpress.com/item/100500.html?sku_id=999',
    );

    const ml = sanitizeUrl(
      'https://articulo.mercadolibre.com.mx/MLM-123?matt_tool=123&tracking_id=abc&reco_id=456',
    );
    expect(ml.status === 'cleaned' && ml.cleanedUrl).toBe(
      'https://articulo.mercadolibre.com.mx/MLM-123',
    );
  });

  it('propaga estados empty e invalid_url directamente desde el validador', () => {
    expect(sanitizeUrl('   ')).toEqual({ status: 'empty' });
    expect(sanitizeUrl('texto cualquiera')).toEqual({
      status: 'invalid_url',
      code: 'MALFORMED_URL',
    });
  });

  it('expone isTrackerParam respetando contexto de host y ruta', () => {
    expect(isTrackerParam('jplx', 'www.instagram.com', '/reel/123/')).toBe(true);
    expect(isTrackerParam('img_index', 'www.instagram.com', '/p/123/')).toBe(false);
    expect(isTrackerParam('s', 'x.com', '/user/status/1')).toBe(true);
    expect(isTrackerParam('s', 'blog.example.com', '/')).toBe(false);
    expect(isTrackerParam('k', 'www.amazon.es', '/s')).toBe(false);
    expect(isTrackerParam('psc', 'www.amazon.es', '/dp/B01MZGUY8B')).toBe(true);
  });
});
