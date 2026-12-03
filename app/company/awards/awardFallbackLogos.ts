export interface AwardFallbackEntry {
  category: 'environmental' | 'quality' | 'technological' | 'other';
  year: string;
  title: string;
  path: string;
}

const AWARD_FALLBACK_ENTRIES: AwardFallbackEntry[] = [
  // Environmental Achievement
  {
    category: 'environmental',
    year: '2025',
    title: 'Outstanding ESG Sustainable Enterprise Award',
    path: '/images/awards/2025_2025ESGValueRankings.jpg',
  },
  {
    category: 'environmental',
    year: '2023',
    title: 'Environmental Protection Enterprise Award',
    path: '/images/awards/2024_green_asia_pacific_2023.png',
  },
  {
    category: 'environmental',
    year: '2013-14',
    title: 'Green Office Award',
    path: '/images/awards/wgo_goals_logo.jpg',
  },
  {
    category: 'environmental',
    year: '2013',
    title: 'United Nations Millennium Development Goals (UNMDG) - Better World Company',
    path: '/images/awards/better_world_co_logo.png',
  },
  {
    category: 'environmental',
    year: '2013',
    title: 'Eco Award (also received in 2005, 2009)',
    path: '/images/awards/batibouw.jpg',
  },
  {
    category: 'environmental',
    year: '2012',
    title: 'Green New Product Award',
    path: '/images/awards/archidex_green_new_product_award_2012.png',
  },
  {
    category: 'environmental',
    year: '2010',
    title: 'Capital Outstanding Green Excellence Award',
    path: '/images/awards/capital_outstanding_green.jpg',
  },
  {
    category: 'environmental',
    year: '2010',
    title: 'Hong Kong Green Awards (Bronze)',
    path: '/images/awards/hk_green.jpg',
  },
  {
    category: 'environmental',
    year: '2009',
    title: 'U Green Award - Electrical Appliances',
    path: '/images/awards/u_green.jpg',
  },
  {
    category: 'environmental',
    year: '2009',
    title: 'The Best for Home - The Green Brand Award',
    path: '/images/awards/best_for_home_02.jpg',
  },
  {
    category: 'environmental',
    year: '2008',
    title: 'Sustainable Building Services Award - Green Product of the Year',
    path: '/images/awards/sustainable-awards-2008.jpg',
  },
  {
    category: 'environmental',
    year: '2007',
    title: 'Eco-products Award',
    path: '/images/awards/ec-products-award07.gif',
  },
  {
    category: 'environmental',
    year: '2005/07',
    title: 'Eco-Products Gold Award and Silver Award',
    path: '/images/awards/goldaward-hk.gif',
  },
  {
    category: 'environmental',
    year: 'SGLS',
    title: 'Singapore Green Labelling Scheme Certification',
    path: '/images/awards/greenlabel.gif',
  },
  {
    category: 'environmental',
    year: '2007',
    title: 'Prime Award for Eco-Business - Prime Eco-Corporate Award',
    path: '/images/awards/prime-awards-2007.gif',
  },
  {
    category: 'environmental',
    year: '2005',
    title: 'Hong Kong Awards for Industries - Environmental Performance Grand Award',
    path: '/images/awards/hongkong-award-2005.gif',
  },

  // Quality Recognition
  {
    category: 'quality',
    year: '2017-19',
    title: 'Golden Palace Award Top 10',
    path: '/images/awards/2019_golden_place_award_binlb_cn_2018-190.jpg',
  },
  {
    category: 'quality',
    year: '2018',
    title: 'Technical Lighting Award',
    path: '/images/awards/event_2018_10_26_CILD_logo.jpg',
  },
  {
    category: 'quality',
    year: '2017',
    title: 'Golden Design Award & Best Lighting Brand Award',
    path: '/images/awards/2017_golden_design_award_2017.jpg',
  },
  {
    category: 'quality',
    year: '2016-17',
    title: 'Alighting Award',
    path: '/images/awards/2017_alighting-award2017.jpg',
  },
  {
    category: 'quality',
    year: '2013/16',
    title: '「Best Buy」 Product Endorsement',
    path: '/images/awards/2016_which_best_buy_201606.png',
  },
  {
    category: 'quality',
    year: '2015',
    title: 'LED Classic Bulb Rated “Five-Star”',
    path: '/images/awards/2016_consumer_council_hk.png',
  },
  {
    category: 'quality',
    year: '2012-13',
    title: 'ARCHIDEX New Product Award',
    path: '/images/awards/archidex_new_product_award_2012.jpg',
  },
  {
    category: 'quality',
    year: '2002-13',
    title: 'Stiftung Warentest regular tested “Good” CFL & LED ratings',
    path: '/images/awards/gut.gif',
  },
  {
    category: 'quality',
    year: '2013',
    title: 'Rated “The BEST Dimmable LED Classic”',
    path: '/images/awards/2016_dutch_consumer_test.png',
  },
  {
    category: 'quality',
    year: '2013',
    title: '“Best Value for Money” Product',
    path: '/images/awards/lux_magazine_best_value_for_money.png',
  },
  {
    category: 'quality',
    year: '2012',
    title: 'Hong Kong International Lighting Products Award - Best of the Fair Award for “Light Source”',
    path: '/images/awards/hk_intl_lighting_products_award_2012_light_source.png',
  },
  {
    category: 'quality',
    year: '2012',
    title: 'HOMEDEC Quality Award',
    path: '/images/awards/homedec_quality_award_2012.png',
  },
  {
    category: 'quality',
    year: '2010',
    title: 'Test Winner in Choice Magazine “CFL Testing”',
    path: '/images/awards/choice.jpg',
  },
  {
    category: 'quality',
    year: '2009',
    title: 'Rated “Very Good” ÖKO Test for CFL Durability',
    path: '/images/awards/oko_test.jpg',
  },
  {
    category: 'quality',
    year: '2008',
    title: "Test Winner in Guter Rat Magazine 'Energy Saving Lamp Testing'",
    path: '/images/awards/guter_rate_2007-08.png',
  },
  {
    category: 'quality',
    year: '2004',
    title: 'VDE Test Report - Brightest Light & Best Price-Performance Ratio',
    path: '/images/awards/technik.jpg',
  },
  {
    category: 'quality',
    year: '2003',
    title: 'Hong Kong Awards for Industry - Quality Award',
    path: '/images/awards/hongkong-award-2005.gif',
  },

  // Technological Accomplishment
  {
    category: 'technological',
    year: '2019',
    title: 'LUX AWARDS Finalist - DBT Technology (Dual Beam)',
    path: '/images/awards/2019_lux_uk_2019.jpg',
  },
  {
    category: 'technological',
    year: '2015',
    title: '“Top Innovation of the Year” in diy Magazine',
    path: '/images/awards/diyonline_de.png',
  },
  {
    category: 'technological',
    year: '2014',
    title: 'HOMEDEC Good Design Award',
    path: '/images/awards/homedec_good_design_award_2014_my.png',
  },
  {
    category: 'technological',
    year: '2009-13',
    title: 'ETOP Innovation Silver Award',
    path: '/images/awards/etop_innovation_awards_silver_2013.jpg',
  },
  {
    category: 'technological',
    year: '2008',
    title: 'designEX New Product Award',
    path: '/images/awards/designex_2008_newprod.png',
  },
  {
    category: 'technological',
    year: '2007',
    title: 'LivinLuce and EnerMotive - Innovation & Design Award Finalist',
    path: '/images/awards/premio-intel-2007.gif',
  },
  {
    category: 'technological',
    year: '2005',
    title: 'Intel Design Awards - Innovative Award',
    path: '/images/awards/premio-intel-2005.gif',
  },
  {
    category: 'technological',
    year: '2005',
    title: 'Lighting Design Awards - Winner in Innovations: Light Sources & Electronics Gear',
    path: '/images/awards/lighting-design-2005.gif',
  },
  {
    category: 'technological',
    year: '2005/09',
    title: 'Batibouw Innovation Award',
    path: '/images/awards/batibouw.jpg',
  },
  {
    category: 'technological',
    year: '2004',
    title: 'Hong Kong Awards for Industry - Technological Achievement Award',
    path: '/images/awards/hongkong-award-2005.gif',
  },

  // Other Awards
  {
    category: 'other',
    year: '2018',
    title: 'Advanced Member Association Award',
    path: '/images/awards/2018_shgbc_association_image.png',
  },
  {
    category: 'other',
    year: '2016',
    title: 'Excellent Entrepreneur Award',
    path: '/images/awards/2017_excellent_entrepreneur.jpg',
  },
  {
    category: 'other',
    year: '2015',
    title: 'Top 100 LED Companies in China',
    path: '/images/awards/corp_2015_12_28_1_CBDA.png',
  },
  {
    category: 'other',
    year: '2013',
    title: 'Asia Excellence Award',
    path: '/images/awards/asia_excellence_award_2013.jpg',
  },
  {
    category: 'other',
    year: '2013-17',
    title: 'Caring Company Logo Recognition',
    path: '/images/awards/caring-company_2013-17.jpg',
  },
  {
    category: 'other',
    year: '2008-16',
    title: 'Caring Company Logo Recognition',
    path: '/images/awards/caring-company.jpg',
  },
  {
    category: 'other',
    year: '2005/09',
    title: 'Batibouw Communication Award',
    path: '/images/awards/batibouw.jpg',
  },
  {
    category: 'other',
    year: '2008',
    title: 'Excellence in Action Awards - Innovation',
    path: '/images/awards/excellence-awards-2008.jpg',
  },
  {
    category: 'other',
    year: '2008',
    title: 'HKIM Brand-with-a-Conscience Certificate with Merit',
    path: '/images/awards/hkim-award.jpg',
  },
  {
    category: 'other',
    year: '2005/06',
    title: 'Superbrands Hong Kong Status',
    path: '/images/awards/superbrands.gif',
  },
  {
    category: 'other',
    year: '2004',
    title: 'Marketing Excellence Awards - Outstanding Energy-Saving Performance',
    path: '/images/awards/philippines.gif',
  },
];

function normalizeValue(value?: string): string {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function getAwardFallbackLogo(award: {
  category?: string;
  year?: string;
  title?: string;
}): string {
  const cat = normalizeValue(award.category);
  const year = normalizeValue(award.year);
  const title = normalizeValue(award.title);
  if (!title) return '';

  const exact = AWARD_FALLBACK_ENTRIES.find(
    (entry) =>
      normalizeValue(entry.category) === cat &&
      normalizeValue(entry.year) === year &&
      normalizeValue(entry.title) === title,
  );
  if (exact) return exact.path;

  const yearTitle = AWARD_FALLBACK_ENTRIES.find(
    (entry) => normalizeValue(entry.year) === year && normalizeValue(entry.title) === title,
  );
  if (yearTitle) return yearTitle.path;

  const titleOnly = AWARD_FALLBACK_ENTRIES.find((entry) => normalizeValue(entry.title) === title);
  return titleOnly ? titleOnly.path : '';
}
