export const labels = {
  clinic: ['Organization', 'អង្គការ ឬគ្លីនិក'],
  person: ['Professional', 'អ្នកជំនាញ'],
  pp: ['Phnom Penh', 'ភ្នំពេញ'],
  remote: ['By phone', 'តាមទូរសព្ទ'],
  therapy: ['Counselling', 'ការប្រឹក្សា'],
  psychiatry: ['Psychiatry', 'ចិត្តវេជ្ជសាស្ត្រ'],
  family: ['Family therapy', 'ការព្យាបាលជាលក្ខណៈគ្រួសារ'],
  assessment: ['Assessment', 'ការវាយតម្លៃ'],
  kh: ['Khmer', 'ខ្មែរ'],
  en: ['English', 'អង់គ្លេស'],
  es: ['Spanish', 'អេស្ប៉ាញ'],
  fr: ['French', 'បារាំង'],
};
const sombok = {
  type: 'person',
  phone: '077 566 110',
  email: 'info@sombokpsychology.com',
  languages: ['kh', 'en'],
  place: 'pp',
  checked: '2026-12-30',
  via: 'Sombok Psychology',
  icon: 'sombok.webp',
};
const bamboo = {
  place: 'pp',
  phone: '012 208 318',
  email: 'admin@thebamboocentre.com',
  url: 'https://www.thebamboocentre.com/our-team/',
  checked: '2027-01-02',
  icon: 'bamboo.png',
};

function sombokProfessional(name, slug, info, languages = ['kh', 'en'], services = ['therapy']) {
  return {
    ...sombok, name, info, languages, services, checked: '2027-01-02',
    url: 'https://www.sombokpsychology.com/our-team/' + slug,
  };
}

// Offline fallback for installations without Supabase.
export const providers = [
  {
    name: 'TPO Treatment Center',
    icon: 'tpo.jpg',
    type: 'clinic',
    phone: '016 222 597',
    url: 'https://tpocambodia.org/contact-us/',
    checked: '2026-12-30',
    place: 'pp',
    services: ['therapy', 'psychiatry', 'family'],
    languages: [],
    phoneService: 'therapy',
    info: [
      'Individual and group therapy, trauma support and psychiatric care. Phone counselling is also available. Daily 8 am–noon and 1–4 pm.',
      'ការប្រឹក្សាបុគ្គល និងក្រុម ការគាំទ្រផ្លូវចិត្ត និងសេវាចិត្តវេជ្ជសាស្ត្រ។ មានការប្រឹក្សាតាមទូរសព្ទ។ រាល់ថ្ងៃ ម៉ោង ៨–១២ និង ១–៤ រសៀល។',
    ],
  },
  {
    name: 'Optimistic Counselling',
    icon: 'optimistic.webp',
    type: 'clinic',
    phone: '096 204 4227',
    email: 'optimisticcounselling@gmail.com',
    checked: '2026-12-30',
    url: 'https://www.optimisticcounselling.com/contact',
    place: 'pp',
    services: ['therapy', 'assessment', 'family'],
    languages: ['kh', 'en', 'fr'],
    info: [
      'Individual counselling, in-home family therapy and assessments for learning difficulties.',
      'ការប្រឹក្សាបុគ្គល ការព្យាបាលគ្រួសារនៅផ្ទះ និងការវាយតម្លៃការលំបាកក្នុងការសិក្សា។',
    ],
  },
  {
    ...sombok,
    name: 'Rada Chhorn',
    services: ['therapy', 'family'],
    url: 'https://www.sombokpsychology.com/our-team/rada',
    info: [
      'Senior psychologist working with children, adults, couples and families.',
      'អ្នកចិត្តវិទ្យាជាន់ខ្ពស់ដែលធ្វើការជាមួយកុមារ មនុស្សពេញវ័យ គូស្វាមីភរិយា និងគ្រួសារ។',
    ],
  },
  {
    ...sombok,
    name: 'Sinath Oeur',
    services: ['therapy'],
    url: 'https://www.sombokpsychology.com/our-team/sinath',
    info: [
      'Psychologist with experience supporting teenagers, young adults and women.',
      'អ្នកចិត្តវិទ្យាដែលមានបទពិសោធន៍ជួយយុវវ័យ យុវជន និងស្ត្រី។',
    ],
  },
  {
    ...bamboo,
    type: 'clinic',
    name: 'The Bamboo Centre',
    services: ['therapy', 'family', 'assessment'],
    languages: ['kh', 'en'],
    info: [
      'Counselling for children, teens and adults, including couples and family therapy. Assessments are also available.',
      'ការប្រឹក្សាសម្រាប់កុមារ យុវវ័យ និងមនុស្សពេញវ័យ រួមទាំងការព្យាបាលគូស្វាមីភរិយា និងគ្រួសារ។ មានសេវាវាយតម្លៃផងដែរ។',
    ],
  },
  {
    ...bamboo,
    type: 'person',
    name: 'Dr. Derek Mitchell',
    via: 'The Bamboo Centre',
    services: ['therapy'],
    languages: [],
    info: [
      'Clinical psychologist supporting adults and adolescents with anxiety, depression, grief and the effects of trauma.',
      'អ្នកចិត្តវិទ្យាគ្លីនិកដែលជួយមនុស្សពេញវ័យ និងយុវវ័យដែលមានការថប់បារម្ភ ជំងឺធ្លាក់ទឹកចិត្ត ទុក្ខសោក និងផលប៉ះពាល់ពីរបួសផ្លូវចិត្ត។',
    ],
  },
  {
    ...bamboo,
    type: 'person',
    name: 'Serey Samchet',
    via: 'The Bamboo Centre',
    services: ['therapy'],
    languages: [],
    info: [
      'Clinical psychologist with experience in arts therapy and trauma support for children and adults.',
      'អ្នកចិត្តវិទ្យាគ្លីនិកដែលមានបទពិសោធន៍ព្យាបាលតាមរយៈសិល្បៈ និងជួយកុមារ និងមនុស្សពេញវ័យដែលមានរបួសផ្លូវចិត្ត។',
    ],
  },
  {
    type: 'clinic',
    name: 'Sunrise Mental Clinic',
    phone: '012 545 565',
    place: 'pp',
    checked: '2027-01-02',
    url: 'https://cambodia.embassy.gov.au/penh/MedicalServiceProviders.html',
    services: ['therapy'],
    languages: [],
    info: [
      'Outpatient psychological care and counselling in Tuol Tompong 2, Phnom Penh.',
      'សេវាព្យាបាលផ្លូវចិត្ត និងការប្រឹក្សាសម្រាប់អ្នកជំងឺក្រៅ នៅទួលទំពូងទី២ ភ្នំពេញ។',
    ],
  },
  {
    ...sombokProfessional('Chendamony Sokun', 'chenda', [
      'Counselling for adults, children and couples using a trauma-informed approach.',
      'ការប្រឹក្សាសម្រាប់មនុស្សពេញវ័យ កុមារ និងគូស្វាមីភរិយា ដោយគិតគូរពីរបួសផ្លូវចិត្ត។',
    ]),
    profile: {
      bio: 'Chendamony Sokun is a Senior Psychologist who describes her approach as collaborative, integrative, emotionally focused and trauma-informed. She works alongside clients to identify concerns and create a safe, non-judgmental space.',
      qualifications: [
        'Master of Arts in Clinical Mental Health Counseling, Liberty University, United States',
        'Bachelor of Science in Developmental Psychology (Honors), Liberty University, United States',
        'Certified Prepare & Enrich Program Facilitator',
        'Member of the International Honor Society in Psychology',
        'Licensed Resident in Counseling, Virginia, United States',
      ],
      interests: ['Trauma and abuse', 'Relationships', 'Premarital and marital counselling', 'Parenting', 'Life changes', 'Self-esteem', 'Stress and anxiety', 'Grief'],
    },
  },
  sombokProfessional('Channan Nou', 'channan', [
    'Psychologist offering counselling to children, teenagers and adults in Khmer and English.',
    'អ្នកចិត្តវិទ្យាផ្តល់ការប្រឹក្សាដល់កុមារ យុវវ័យ និងមនុស្សពេញវ័យ ជាភាសាខ្មែរ និងអង់គ្លេស។',
  ]),
  sombokProfessional('Mariana Ramírez Zavala', 'mariana', [
    'Psychoeducational assessments to understand learning differences and disabilities.',
    'ការវាយតម្លៃផ្នែកចិត្តវិទ្យាអប់រំ ដើម្បីយល់ពីភាពខុសគ្នា និងពិការភាពក្នុងការសិក្សា។',
  ], ['es', 'en'], ['assessment']),
  sombokProfessional('Ruth Rossi', 'ruth', [
    'Psychotherapist using narrative therapy to help clients explore their experiences and relationships.',
    'អ្នកព្យាបាលផ្លូវចិត្តដែលប្រើការនិទានរឿង ដើម្បីជួយស្វែងយល់ពីបទពិសោធន៍ និងទំនាក់ទំនងរបស់ខ្លួន។',
  ], ['en']),
  sombokProfessional('Matthew Stock', 'matthew', [
    'Counselling for individuals, couples and families, with experience in trauma support.',
    'ការប្រឹក្សាសម្រាប់បុគ្គល គូស្វាមីភរិយា និងគ្រួសារ ដោយមានបទពិសោធន៍ជួយអ្នកមានរបួសផ្លូវចិត្ត។',
  ], ['en'], ['therapy', 'family']),
];
const normalize = (s) => s.normalize().toLowerCase().replaceAll('\u200b', '').trim();
export function matches(p, { query = '', type, service, place, language }, now) {
  const age = now - Date.parse(p.checked + 'T00:00:00+07:00');
  if (!(age >= 0 && age < 90 * 86400000)) return false;
  if ((type && type !== p.type) || (language && !p.languages.includes(language))) return false;
  if (place === 'remote' && (!p.phoneService || (service && service !== p.phoneService)))
    return false;
  if (place && place !== 'remote' && place !== p.place) return false;
  if (service && !p.services.includes(service)) return false;
  const terms = [p.place, ...p.services, ...p.languages, p.type];
  if (p.phoneService) terms.push('remote');
  const content = normalize(
    [p.name, p.via, ...p.info, ...terms.flatMap((k) => labels[k])].join(' '),
  );
  return normalize(query)
    .split(/\s+/)
    .every((word) => content.includes(word));
}

// Portraits published at https://www.sombokpsychology.com/our-team.
// Match both the practitioner and the profile link before displaying a photo.
const portraits = new Map([
  ['Rada Chhorn', 'rada'],
  ['Sinath Oeur', 'sinath'],
  ['Chendamony Sokun', 'chenda'],
  ['Channan Nou', 'channan'],
  ['Mariana Ramírez Zavala', 'mariana'],
  ['Ruth Rossi', 'ruth'],
  ['Matthew Stock', 'matthew'],
]);

export function providerImage(provider) {
  if (provider.type !== 'person') return provider.icon;
  const slug = portraits.get(provider.name);
  if (slug && provider.url === 'https://www.sombokpsychology.com/our-team/' + slug) {
    return slug + '.webp';
  }
  return null;
}

export function providerSlug(provider) {
  return provider.slug || provider.name
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
