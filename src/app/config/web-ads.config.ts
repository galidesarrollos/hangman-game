// Copy data-ad-slot from AdSense Display units. Empty slots never request ads.
export const WEB_ADS_CONFIG = {
  // Re-enable only after reviewing the site's approval and suitable placements.
  enabled: false,
  client: 'ca-pub-6536506161156686',
  hosts: ['elahorcadojuego.com', 'www.elahorcadojuego.com'],
  slots: { home: '2821034524' }
};
export type WebAdPlacement = keyof typeof WEB_ADS_CONFIG.slots;
