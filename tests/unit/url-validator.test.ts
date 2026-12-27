import { describe, expect, it } from 'vitest';
import {
  detectShortenedTrackerPlatform,
  validateAndInspectUrl,
} from '../../src/core/url-validator';
import fixtures from '../fixtures/sample-urls.json';

describe('url-validator', () => {
  it('retorna `empty` para cadenas vacías o solo espacios', () => {
    expect(validateAndInspectUrl('')).toEqual({ status: 'empty' });
    expect(validateAndInspectUrl('   \n\t  ')).toEqual({ status: 'empty' });
  });

  it('retorna `MALFORMED_URL` para texto plano que no es URL', () => {
    expect(validateAndInspectUrl('hola mundo sin esquema')).toEqual({
      status: 'invalid_url',
      code: 'MALFORMED_URL',
    });
  });

  it('rechaza protocolos distintos a http y https', () => {
    expect(validateAndInspectUrl('javascript:alert(1)')).toEqual({
      status: 'invalid_url',
      code: 'UNSUPPORTED_PROTOCOL',
      protocol: 'javascript:',
    });

    expect(validateAndInspectUrl('ftp://files.example.com/archive.zip')).toEqual({
      status: 'invalid_url',
      code: 'UNSUPPORTED_PROTOCOL',
      protocol: 'ftp:',
    });

    expect(validateAndInspectUrl('chrome://extensions/')).toEqual({
      status: 'invalid_url',
      code: 'UNSUPPORTED_PROTOCOL',
      protocol: 'chrome:',
    });
  });

  it('detecta todos los acortadores de TikTok y Amazon de fixtures', () => {
    for (const testCase of fixtures.shortenedCases) {
      const result = validateAndInspectUrl(testCase.input);
      expect(result).toEqual({
        status: 'shortened_tracker_link',
        platform: testCase.platform,
        originalUrl: testCase.input,
      });
    }
  });

  it('no marca la portada de vm.tiktok.com sin código como acortador', () => {
    expect(detectShortenedTrackerPlatform(new URL('https://vm.tiktok.com/'))).toBeNull();
  });

  it('acepta URLs válidas http y https haciendo trim previo', () => {
    const result = validateAndInspectUrl('  https://example.com/path?a=1  ');
    expect(result.status).toBe('valid');
    if (result.status === 'valid') {
      expect(result.originalUrl).toBe('https://example.com/path?a=1');
      expect(result.parsedUrl.hostname).toBe('example.com');
      expect(result.unwrappedFrom).toEqual([]);
    }
  });

  it('desenvuelve wrappers de redirección y detecta acortadores dentro del destino desenvuelto', () => {
    const wrappedShort = validateAndInspectUrl(
      'https://www.google.com/url?q=https%3A%2F%2Fvm.tiktok.com%2FZMh1Ab2Cd%2F&sa=U',
    );
    expect(wrappedShort).toEqual({
      status: 'shortened_tracker_link',
      platform: 'tiktok',
      originalUrl: 'https://www.google.com/url?q=https%3A%2F%2Fvm.tiktok.com%2FZMh1Ab2Cd%2F&sa=U',
    });

    const malformedTarget = validateAndInspectUrl('https://www.google.com/url?q=no-es-url&sa=U');
    expect(malformedTarget.status).toBe('valid');
    if (malformedTarget.status === 'valid') {
      expect(malformedTarget.unwrappedFrom).toEqual([]);
    }

    const emptyParamTarget = validateAndInspectUrl('https://www.google.com/url?q=%20%20&sa=U');
    expect(emptyParamTarget.status).toBe('valid');
  });
});
