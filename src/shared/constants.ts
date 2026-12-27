export const ALLOWED_PROTOCOLS: ReadonlySet<string> = new Set(['http:', 'https:']);

export const AMAZON_HOST_PATTERN = 'amazon.';

export const AMAZON_PATH_REF_REGEX = /\/(ref=[^/]+)(?=\/|$)/gi;

export const POPUP_ELEMENT_IDS = {
  cleanButton: 'clean-btn',
  cleanButtonText: 'clean-btn-text',
  subtitle: 'popup-subtitle',
  privacyBadge: 'privacy-badge',
  feedbackCard: 'feedback-card',
  feedbackTitle: 'feedback-title',
  feedbackMessage: 'feedback-message',
  removedSection: 'removed-section',
  removedLabel: 'removed-label',
  removedList: 'removed-list',
  urlSection: 'url-section',
  urlLabel: 'url-label',
  urlValue: 'url-value',
} as const;
