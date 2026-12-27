/**
 * Service Worker mínimo conforme a Manifest V3 (RF-10).
 * Sin peticiones de red, sin interceptación de navegación ni estado persistente.
 */
chrome.runtime.onInstalled.addListener(() => {
  // Ciclo de vida inicial de instalación/actualización reservado sin efectos secundarios.
});
