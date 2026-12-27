import { describe, expect, it } from 'vitest';
import { sanitizeUrl } from '../src/core/sanitizer';

describe('sanitizeUrl', () => {
  it('elimina trackers de campañas de marketing (UTM y click IDs)', () => {
    const input =
      'https://example.com/articulo?utm_source=newsletter&utm_medium=email&fbclid=IwAR123&gclid=xyz&UTM_CAMPAIGN=launch';
    const result = sanitizeUrl(input);

    expect(result).toEqual({
      status: 'cleaned',
      originalUrl: input,
      cleanedUrl: 'https://example.com/articulo',
      removedParams: ['utm_source', 'utm_medium', 'fbclid', 'gclid', 'UTM_CAMPAIGN'],
    });
  });

  it('limpia YouTube preservando `v` y `t` (timestamp)', () => {
    const input = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123XYZ&t=42s&feature=shared';
    const result = sanitizeUrl(input);

    expect(result.status).toBe('cleaned');
    if (result.status === 'cleaned') {
      expect(result.cleanedUrl).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s');
      expect(result.removedParams).toEqual(['si', 'feature']);
    }
  });

  it('limpia enlaces cortos de youtu.be eliminando `si` y conservando `t`', () => {
    const input = 'https://youtu.be/dQw4w9WgXcQ?si=shareToken99&t=15';
    const result = sanitizeUrl(input);

    expect(result.status).toBe('cleaned');
    if (result.status === 'cleaned') {
      expect(result.cleanedUrl).toBe('https://youtu.be/dQw4w9WgXcQ?t=15');
      expect(result.removedParams).toEqual(['si']);
    }
  });

  it('elimina `s` y `t` en X/Twitter preservando búsqueda (`q`, `f`) y sin afectar `?s=` en otros sitios', () => {
    const xResult = sanitizeUrl('https://x.com/usuario/status/123456789?s=20&t=AbCdEfGh');
    expect(xResult.status).toBe('cleaned');
    if (xResult.status === 'cleaned') {
      expect(xResult.cleanedUrl).toBe('https://x.com/usuario/status/123456789');
      expect(xResult.removedParams).toEqual(['s', 't']);
    }

    const xSearch = sanitizeUrl('https://x.com/search?q=cleanlink&f=live&s=20&unknown_token=abc');
    expect(xSearch.status).toBe('cleaned');
    if (xSearch.status === 'cleaned') {
      expect(xSearch.cleanedUrl).toBe('https://x.com/search?q=cleanlink&f=live');
      expect(xSearch.removedParams).toEqual(['s', 'unknown_token']);
    }

    const wpResult = sanitizeUrl('https://mi-blog.example.com/?s=typescript&utm_source=x');
    expect(wpResult.status).toBe('cleaned');
    if (wpResult.status === 'cleaned') {
      expect(wpResult.cleanedUrl).toBe('https://mi-blog.example.com/?s=typescript');
      expect(wpResult.removedParams).toEqual(['utm_source']);
    }
  });

  it('limpia Instagram (`igsh` y trackers rotativos como `jplx` y `avpt`) preservando `img_index`', () => {
    const reelWeb = sanitizeUrl(
      'https://www.instagram.com/reel/DhS5v9POPtg/?utm_source=ig_web_copy_link&jplx=NTc4MTIwNjQ2YQ==',
    );
    expect(reelWeb).toEqual({
      status: 'cleaned',
      originalUrl:
        'https://www.instagram.com/reel/DhS5v9POPtg/?utm_source=ig_web_copy_link&jplx=NTc4MTIwNjQ2YQ==',
      cleanedUrl: 'https://www.instagram.com/reel/DhS5v9POPtg/',
      removedParams: ['utm_source', 'jplx'],
    });

    const reelIos = sanitizeUrl(
      'https://www.instagram.com/reel/Df6zcRfRBQ1/?avpt=cTN3N2N5ZHl2emM4',
    );
    expect(reelIos).toEqual({
      status: 'cleaned',
      originalUrl: 'https://www.instagram.com/reel/Df6zcRfRBQ1/?avpt=cTN3N2N5ZHl2emM4',
      cleanedUrl: 'https://www.instagram.com/reel/Df6zcRfRBQ1/',
      removedParams: ['avpt'],
    });

    const carousel = sanitizeUrl(
      'https://www.instagram.com/p/C123456/?igsh=MzRlODBiNWFlZA==&zxyq=randomToken&img_index=2',
    );
    expect(carousel.status).toBe('cleaned');
    if (carousel.status === 'cleaned') {
      expect(carousel.cleanedUrl).toBe('https://www.instagram.com/p/C123456/?img_index=2');
      expect(carousel.removedParams).toEqual(['igsh', 'zxyq']);
    }
  });

  it('limpia Spotify (`si` y rotativos preservando `t`), TikTok (allowlist) y LinkedIn', () => {
    const spotify = sanitizeUrl(
      'https://open.spotify.com/episode/4cOdK2wGLETKBW3PvgPWqT?si=9f8e7d6c&t=95&rand_id=xyz',
    );
    expect(spotify.status === 'cleaned' && spotify.cleanedUrl).toBe(
      'https://open.spotify.com/episode/4cOdK2wGLETKBW3PvgPWqT?t=95',
    );

    const tiktok = sanitizeUrl(
      'https://www.tiktok.com/@creator/video/7123456789?is_from_webapp=1&sender_device=pc&_r=1&_t=8pX123&u_code=d123abc&sec_uid=MS4wLjABAAAAxyz&user_id=68123456789&share_author_id=68123456789&web_id=723456&tt_from=copy',
    );
    expect(tiktok.status === 'cleaned' && tiktok.cleanedUrl).toBe(
      'https://www.tiktok.com/@creator/video/7123456789',
    );

    const tiktokMobileWeb = sanitizeUrl(
      'https://m.tiktok.com/v/7123456789.html?u_code=abc&sec_uid=MS4wLjAB&_r=1',
    );
    expect(tiktokMobileWeb.status === 'cleaned' && tiktokMobileWeb.cleanedUrl).toBe(
      'https://m.tiktok.com/v/7123456789.html',
    );

    const tiktokSearch = sanitizeUrl(
      'https://www.tiktok.com/search?q=cleanlink&t=1700000000&lang=es',
    );
    expect(tiktokSearch.status === 'cleaned' && tiktokSearch.cleanedUrl).toBe(
      'https://www.tiktok.com/search?q=cleanlink&lang=es',
    );

    const linkedin = sanitizeUrl(
      'https://www.linkedin.com/posts/alguien_post-123?utm_source=share&trkInfo=abc&lipi=urn%3Ali',
    );
    expect(linkedin.status === 'cleaned' && linkedin.cleanedUrl).toBe(
      'https://www.linkedin.com/posts/alguien_post-123',
    );
  });

  it('advierte sobre enlaces acortados de TikTok y Amazon donde el rastro vive en el servidor', () => {
    const vm = sanitizeUrl('https://vm.tiktok.com/ZMh1Ab2Cd/');
    expect(vm.status).toBe('shortened_tracker_link');
    if (vm.status === 'shortened_tracker_link') {
      expect(vm.platform).toBe('TikTok');
    }

    const vt = sanitizeUrl('https://vt.tiktok.com/ZSh1Ab2Cd/?utm_source=copy');
    expect(vt.status).toBe('shortened_tracker_link');

    const tiktokT = sanitizeUrl('https://www.tiktok.com/t/ZP8abc123/');
    expect(tiktokT.status).toBe('shortened_tracker_link');

    const amznShort = sanitizeUrl('https://amzn.eu/d/01AbCdEf');
    expect(amznShort.status).toBe('shortened_tracker_link');
    if (amznShort.status === 'shortened_tracker_link') {
      expect(amznShort.platform).toBe('Amazon');
    }
  });

  it('limpia Amazon en ruta (`/ref=...`) y query params preservando el fragmento `#hash`', () => {
    const amazon = sanitizeUrl(
      'https://www.amazon.es/Logitech-MX-Master-3S/dp/B09G9FPHY6/ref=sr_1_1?__mk_es_ES=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=2ABC&dib=eyJ123&dib_tag=se&keywords=raton&qid=1700000000&sprefix=raton&sr=8-1&tag=afiliado-21&pf_rd_p=999&linkCode=ll1&hvadid=123#customerReviews',
    );
    expect(amazon.status).toBe('cleaned');
    if (amazon.status === 'cleaned') {
      expect(amazon.cleanedUrl).toBe(
        'https://www.amazon.es/Logitech-MX-Master-3S/dp/B09G9FPHY6#customerReviews',
      );
      expect(amazon.removedParams).toContain('path:ref=sr_1_1');
    }

    const amazonSharePathOnly = sanitizeUrl(
      'https://www.amazon.com/dp/B09G9FPHY6/ref=cm_sw_r_cp_ud_dp_ABCDEFG',
    );
    expect(amazonSharePathOnly.status).toBe('cleaned');
    if (amazonSharePathOnly.status === 'cleaned') {
      expect(amazonSharePathOnly.cleanedUrl).toBe('https://www.amazon.com/dp/B09G9FPHY6');
      expect(amazonSharePathOnly.removedParams).toEqual(['path:ref=cm_sw_r_cp_ud_dp_ABCDEFG']);
    }

    const amazonSponsoredReal = sanitizeUrl(
      'https://www.amazon.es/Caf%C3%A9-Quind%C3%ADo-Colombiano-G%C3%A9nova-Grano/dp/B01MZGUY8B/ref=sr_1_3_sspa?__mk_es_ES=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=9Y6AQSNOWQF0&dib=eyJ2IjoiMSJ9.abc&dib_tag=se&keywords=cafe+quindio&qid=1798394453&sprefix=cafe+quindio%2Caps%2C116&sr=8-3-spons&aref=tk0GUO44pS&sp_csd=d2lkZ2V0TmFtZT1zcF9hdGY&psc=1',
    );
    expect(amazonSponsoredReal.status).toBe('cleaned');
    if (amazonSponsoredReal.status === 'cleaned') {
      expect(amazonSponsoredReal.cleanedUrl).toBe(
        'https://www.amazon.es/Caf%C3%A9-Quind%C3%ADo-Colombiano-G%C3%A9nova-Grano/dp/B01MZGUY8B',
      );
      expect(amazonSponsoredReal.removedParams).toEqual(
        expect.arrayContaining(['path:ref=sr_1_3_sspa', '__mk_es_ES', 'aref', 'sp_csd', 'psc']),
      );
    }

    const amazonSearch = sanitizeUrl(
      'https://www.amazon.es/s?k=cafe+quindio&__mk_es_ES=%C3%85M&crid=9Y6AQSNOWQF0&sprefix=cafe&ref=nb_sb_noss_1',
    );
    expect(amazonSearch.status).toBe('cleaned');
    if (amazonSearch.status === 'cleaned') {
      expect(amazonSearch.cleanedUrl).toBe('https://www.amazon.es/s?k=cafe+quindio');
    }
  });

  it('limpia Facebook con prefijo `__cft__` y `mibextid`', () => {
    const fb = sanitizeUrl(
      'https://www.facebook.com/share/p/12345/?mibextid=wwXIfr&rdid=abc&__cft__[0]=AZX123',
    );
    expect(fb.status).toBe('cleaned');
    if (fb.status === 'cleaned') {
      expect(fb.cleanedUrl).toBe('https://www.facebook.com/share/p/12345/');
    }
  });

  it('reporta `already_clean` si la URL no tiene trackers', () => {
    const input = '  https://docs.example.com/search?q=chrome+mv3&page=2  ';
    const result = sanitizeUrl(input);

    expect(result).toEqual({
      status: 'already_clean',
      originalUrl: 'https://docs.example.com/search?q=chrome+mv3&page=2',
      cleanedUrl: 'https://docs.example.com/search?q=chrome+mv3&page=2',
    });
  });

  it('maneja portapapeles vacío, texto plano y protocolos no permitidos', () => {
    expect(sanitizeUrl('   ')).toEqual({ status: 'empty' });
    expect(sanitizeUrl('hola esto no es un enlace').status).toBe('invalid_url');
    expect(sanitizeUrl('javascript:alert(1)').status).toBe('invalid_url');
    expect(sanitizeUrl('ftp://files.example.com/a.zip').status).toBe('invalid_url');
  });
});
