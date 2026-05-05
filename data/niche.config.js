// Active niche controls which config drives the UI labels, example queries, and prompts.
export const ACTIVE_NICHE = 'b2b_services';

export const NICHES = {
  b2b_services: {
    name: 'B2B Services',
    product_type: 'service provider',
    entity_label: 'Agency / Consultant / Freelancer',
    attribute_label: 'Specialisations',
    attributes: [
      'SaaS', 'Startups', 'E-commerce', 'B2B',
      'Enterprise', 'Remote teams', 'Series A',
      'D2C brands', 'Fintech', 'Healthcare',
    ],
    categories: {
      Marketing: {
        SEO: [
          'best SEO agency for B2B SaaS',
          'top SEO consultant for startups',
          'affordable SEO agency for small business',
        ],
        'Content Marketing': [
          'best content marketing agency for SaaS',
          'top content writer for tech companies',
          'B2B content strategy consultant',
        ],
        'Performance Marketing': [
          'best PPC agency for e-commerce',
          'Google Ads consultant for startups',
          'performance marketing agency B2B',
        ],
        'Social Media': [
          'best social media agency for D2C brands',
          'LinkedIn marketing consultant B2B',
          'social media manager for tech startup',
        ],
      },
      Design: {
        Branding: [
          'best brand design agency for startup',
          'brand identity designer for SaaS',
          'rebranding agency for Series A startup',
        ],
        'UI/UX': [
          'best UI UX design agency for SaaS',
          'product designer for mobile app',
          'UX consultant for B2B software',
        ],
        'Web Design': [
          'best web design agency for startups',
          'Webflow designer for SaaS landing page',
          'conversion focused web designer',
        ],
      },
      Development: {
        'Web Development': [
          'best web development agency for startups',
          'React developer for hire SaaS',
          'full stack developer consultant',
        ],
        'Mobile Apps': [
          'best mobile app development agency India',
          'iOS Android developer for startup',
          'MVP development agency for founders',
        ],
        'No-code / AI': [
          'best no code developer for MVP',
          'AI integration consultant for business',
          'automation consultant for small business',
        ],
      },
      'Strategy & Consulting': {
        Growth: [
          'best growth consultant for SaaS startup',
          'fractional CMO for early stage startup',
          'growth hacker for B2B company',
        ],
        Finance: [
          'fractional CFO for Series A startup',
          'financial consultant for startup founders',
          'fundraising advisor early stage',
        ],
        'HR & Operations': [
          'HR consultant for remote team',
          'people operations consultant startup',
          'fractional COO for growing startup',
        ],
      },
    },
    gap_focus: 'niche specialisation, proof points, trust signals, platform presence, and client type clarity',
    example_query: 'best SEO agency for B2B SaaS startups',
    example_service: 'Growthline — SEO for SaaS companies',
    example_description:
      'We help B2B SaaS companies grow organic traffic through technical SEO, content strategy, and link building. Worked with 30+ SaaS startups. Google Partner certified.',
  },

  // ── Legacy product niches — add back as needed ─────────────────────────────
  // skincare: { ... },
  // supplements: { ... },
};

// Convenience getter — always returns a valid niche object.
export function getActiveNiche() {
  return NICHES[ACTIVE_NICHE] ?? NICHES.b2b_services;
}
