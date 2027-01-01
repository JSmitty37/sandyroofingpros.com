import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sandyroofingpros.com',
  output: 'static',
  // City pages merged into /service-area/ (Dec 2026). Old URLs forward to the matching section.
  redirects: {
    '/areas/south-jordan': '/service-area/#south-jordan',
    '/areas/west-jordan': '/service-area/#west-jordan',
    '/areas/riverton': '/service-area/#riverton',
    // Claim guide merged into the insurance claims page (Jan 2027).
    '/blog/roof-insurance-claim-utah': '/insurance-claims/',
    // Storm-spotting guide merged into the hail guide (Jan 2027).
    '/blog/how-to-spot-storm-damage': '/blog/hail-damage-roof-repair-salt-lake-city/',
  },
});
