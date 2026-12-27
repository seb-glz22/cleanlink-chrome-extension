export type InvalidUrlReasonCode = 'MALFORMED_URL' | 'UNSUPPORTED_PROTOCOL';

export type ShortenedLinkPlatform = 'tiktok' | 'amazon' | 'google_ads';

export type ClipboardErrorCode = 'API_UNAVAILABLE' | 'READ_FAILED' | 'WRITE_FAILED';

export type PopupFeedbackKind = 'loading' | 'success' | 'info' | 'warning' | 'error';

export type UrlValidationResult =
  | { status: 'empty' }
  | { status: 'invalid_url'; code: InvalidUrlReasonCode; protocol?: string }
  | { status: 'shortened_tracker_link'; platform: ShortenedLinkPlatform; originalUrl: string }
  | {
      status: 'valid';
      originalUrl: string;
      parsedUrl: URL;
      unwrappedFrom: readonly string[];
    };

export type SanitizeResult =
  | {
      status: 'cleaned';
      originalUrl: string;
      cleanedUrl: string;
      removedParams: readonly string[];
    }
  | {
      status: 'already_clean';
      originalUrl: string;
      cleanedUrl: string;
    }
  | {
      status: 'shortened_tracker_link';
      platform: ShortenedLinkPlatform;
      originalUrl: string;
    }
  | { status: 'empty' }
  | { status: 'invalid_url'; code: InvalidUrlReasonCode; protocol?: string };

export interface GlobalTrackerCatalog {
  readonly exactParams: readonly string[];
  readonly prefixes: readonly string[];
}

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

export interface ShortenedTrackerRule {
  readonly platform: ShortenedLinkPlatform;
  readonly hostPatterns: readonly string[];
  readonly pathPattern: RegExp;
}

export interface RedirectWrapperRule {
  readonly id: string;
  readonly hostPatterns: readonly string[];
  readonly pathPattern: RegExp;
  readonly targetParams: readonly string[];
  readonly opaqueFallbackPlatform?: ShortenedLinkPlatform;
}
