export const site = {
  name: 'Lex Mundus & Cencla',
  legalName: 'Lex Mundus & Cencla PRUC',
  shortName: 'LexMu',
  tagline: 'Attorneys at Law and Security Consultants',
  description:
    "An international legal practice in Accra, Ghana, advising governments, investors and institutions on cyber security, dispute resolution and cross-border trade.",
  url: 'https://lexmunduslaw.com',
  email: 'info@lexmunduslaw.com',
  phones: [
    { label: '0241 022 964', href: 'tel:+233241022964' },
    { label: '0288 210 482', href: 'tel:+233288210482' },
    { label: '0542 888 261', href: 'tel:+233542888261' },
  ],
  address: {
    lines: ['Cencla House, 4 Mellon Street', 'Dr. J.B. Danquah Square', 'Haatso-Mabey, Accra', 'Ghana'],
    display: 'Cencla House, 4 Mellon Street, Dr. J.B. Danquah Square, Haatso-Mabey, Accra',
  },
  hours: [
    { day: 'Monday', time: '8:30 AM – 5:30 PM' },
    { day: 'Tuesday', time: '8:30 AM – 5:30 PM' },
    { day: 'Wednesday', time: '8:30 AM – 5:30 PM' },
    { day: 'Thursday', time: '8:30 AM – 5:30 PM' },
    { day: 'Friday', time: '8:30 AM – 5:30 PM' },
  ],
  brochure: '/lex-mundus-cencla-brochure.pdf',
};

export const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Our Firm', href: '/firm' },
  { label: 'People', href: '/people', panel: 'people' },
  { label: 'Expertise', href: '/expertise', panel: 'expertise' },
  { label: 'Insights', href: '/insights', panel: 'insights' },
  { label: 'Events', href: '/events' },
  { label: 'Contact', href: '/contact' },
];

export const expertiseGroups = [
  {
    title: 'Trade & Security',
    description: 'Cross-border commerce, cyber security, maritime law and international policy.',
    items: [
      { label: 'International Trade, Cyber Security & Maritime Law', href: '/expertise/international-trade-cyber-security-maritime' },
      { label: 'Criminal Law, National Security & Counselling', href: '/expertise/criminal-national-security' },
    ],
  },
  {
    title: 'Disputes & Risk',
    description: 'Litigation, arbitration, recovery and financial crime.',
    items: [
      { label: 'Litigation, Mediation & Arbitration', href: '/expertise/litigation-mediation-arbitration' },
      { label: 'Debt Recovery, Financial Crime & Capital Markets', href: '/expertise/debt-recovery-financial-crime' },
    ],
  },
  {
    title: 'Business & Property',
    description: 'Corporate transactions, employment, property and natural resources.',
    items: [
      { label: 'Corporate, Employment & Commercial Agreements', href: '/expertise/corporate-employment-commercial' },
      { label: 'Property, Natural Resources & Construction Law', href: '/expertise/property-natural-resources-construction' },
    ],
  },
  {
    title: 'People & Society',
    description: 'Family, medical law, education and professional training.',
    items: [
      { label: 'Surrogacy, Medical & Family Law', href: '/expertise/surrogacy-medical-family' },
      { label: 'Legal Education, Training & Publication', href: '/expertise/legal-education-training-publication' },
    ],
  },
];

export const relatedInsightsByExpertise: Record<string, string[]> = {
  'litigation-mediation-arbitration': [
    'understanding-international-arbitration-a-lex-mundus-cencla-overview',
    'arbitration-and-commercial-procedure-in-ghana-moving-disputes-from-litigation-to-institutional-resolution',
    'what-is-international-mediation',
    'how-to-shift-from-litigation-to-arbitration-under-the-accra-rules',
  ],
  'international-trade-cyber-security-maritime': [
    'bridging-legal-frameworks-with-digital-solutions-implementing-odr-under-the-africa-continental-free-trade-agreement-afcfta',
    'the-tortoise-speed-approach-why-online-dispute-resolution-odr-matters-in-adr',
  ],
  'debt-recovery-financial-crime': [
    'consulting-training-and-enforcement-services-by-lexmu-in-capital-markets',
  ],
  'surrogacy-medical-family': [
    'surrogacy-under-ghanaian-law-legal-procedures-under-act-1027-and-future-developments',
    'providers-of-seamless-international-surrogacy-and-adoption-solutions',
    'lexmu-assists-with-in-an-international-surrogacy-and-adoption-case',
  ],
  'legal-education-training-publication': [
    'how-to-build-a-virtual-law-firm-that-beats-traditional-firms-by-1-5x',
  ],
};

export const memberships = [  { name: 'London Court of International Arbitration', short: 'LCIA', place: 'London' },
  { name: 'New York State Dispute Resolution Association', short: 'NYSDRA', place: 'New York' },
  { name: 'Center for International Mediators and Arbitrators', short: 'CIMA', place: 'London · Accra · Dubai' },
  { name: 'Ghana Association of Certified Mediators and Arbitrators', short: 'GHACMA', place: 'Accra' },
];

export const testimonials = [
  {
    quote: 'Lex Mundus & Cencla provides high quality legal services.',
    name: 'Percy Anokye-Boafo',
    title: 'Human Resource Manager, Bank of Ghana',
  },
  {
    quote: 'They manage very complex transactions in ways that add value to our business in Africa.',
    name: 'Francis Okoh',
    title: 'Commercial Director / West Africa, Dolphin Telecom, Nigeria',
  },
  {
    quote:
      'Dickson is respected as a lawyer not only for his fearless advocacy, but his understanding of commercial law and government, business. He is the go-to-lawyer when it comes to complicated transactional issues.',
    name: 'Hon. Mark Dompreh',
    title: 'Municipal Chief Executive, Nsawam-Adoagyiri Municipal Assembly, Ghana',
  },
];

export const clientList = [
  'Newmont (Ghana) Limited',
  'ETG Integrated Services Limited',
  'The Brazilian Embassy',
  'Andrayx Mining',
  'Tullow Oil Plc',
  'Coca-Cola Bottling Company of Ghana',
  'UNHCR',
  'The World Bank',
  'Nestlé Ghana Limited',
  'MW Company Ltd.',
  'Accra Metropolitan Assembly',
  'Nsawam-Adoagyiri Municipal Assembly',
  'FES Ghana Limited',
  'Cencla International',
  'Anderson Homes LLC',
  'Farm Yoghurt Limited',
  'PAC Financial Services Limited',
];

export const firmFacts = [
  { value: 'Accra', label: 'Head office' },
  { value: '4', label: 'International ADR memberships' },
  { value: '15', label: 'Lawyers & specialists' },
  { value: '8', label: 'Areas of practice' },
];

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date + 'T00:00:00') : date;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
