// All website copy lives here. Edit text in this file; components only read from it.
// Every number must match the sources list at the bottom.

export const meta = {
  tagline: 'Moving Gastronomy',
  spanishLine: 'Talento gastronómico',
}

export const nav = {
  links: [
    { label: 'Problem', href: '#problem' },
    { label: 'How it works', href: '#how' },
    { label: 'Spatula Rating', href: '#rating' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Progress', href: '#progress' },
  ],
  hire: 'I’m hiring',
  hireShort: 'Hire',
  work: 'I’m looking for work',
  workShort: 'Find work',
}

export const hero = {
  title: 'Every kitchen deserves the right team.',
  sub: 'Chefi connects Colombian restaurants with chefs, cooks and waiters, with real salaries, real schedules and real reviews from the people who worked there.',
  floating: ['Line cook · COP 1.8M/mo · Mon–Fri', '4.6 spatulas', 'Applied in 1 tap'],
  previewNote: 'Prototype preview · sample listings',
  feed: [
    {
      initials: 'FC',
      place: 'Fogón Central',
      role: 'Line cook',
      pay: 'COP 1.8M/mo',
      schedule: 'Mon–Fri · 7am–3pm',
      contract: 'Full-time',
      rating: 4.6,
    },
    {
      initials: 'DM',
      place: 'Dulce Masa Pastelería',
      role: 'Pastry assistant',
      pay: 'COP 120K/shift',
      schedule: 'Sat–Sun · events',
      contract: 'Weekend shifts',
      rating: 4.8,
    },
  ],
  filters: ['Full-time', 'Weekend shifts', 'COP 1.5M+', '4+ spatulas'],
}

export const problem = {
  title: 'A cook quits on Tuesday. Now what?',
  sub: 'Most owners fall back on word of mouth and WhatsApp groups. The rushed hire doesn’t fit, leaves, and the cycle starts again.',
  beats: [
    { title: 'Scramble', text: 'The owner posts in WhatsApp groups and asks friends of friends.' },
    { title: 'Rushed hire', text: 'Someone starts tomorrow. Nobody knew the real pay, hours or role.' },
    { title: 'They leave', text: 'The fit was wrong. The post goes back up. Repeat.' },
  ],
  stats: [
    { prefix: '35–', value: 37, suffix: '%', label: 'of a restaurant’s costs now go to payroll, up from 25–35% before the pandemic', source: 'Portafolio, Nov 4 2026' },
    { prefix: '', value: 6500, suffix: '+', label: 'formal restaurants projected to close in Colombia in 2026', source: 'Acoga, via Portafolio, Nov 4 2026' },
    { prefix: '', value: 50, suffix: '%', label: 'of former restaurant employees rated their work environment as deficient', source: 'Universidad del Valle, 2020' },
    { prefix: '', value: 39, suffix: '%', label: 'did not consider their salary fair for the work they did', source: 'Universidad del Valle, 2020' },
  ],
  context: 'The sector supports 700,000+ formal jobs (Infobae, Jul 25 2026), and formal employment fell about 28% this year (Acoga, via Portafolio, 2026).',
}

export const twoSides = {
  title: 'Two sides, one fix.',
  sub: 'Restaurants and kitchen pros sign up as who they are. Flip the switch to see each side.',
  restaurantLabel: 'I run a restaurant',
  workerLabel: 'I work in kitchens',
  restaurant: {
    steps: [
      { title: 'Publish a vacancy in minutes', text: 'Role, salary, schedule and contract type. All four, every time.' },
      { title: 'Filter real talent', text: 'Search by skills, experience and certifications.' },
      { title: 'Contact directly on WhatsApp', text: 'No middleman, no markup on wages.' },
    ],
  },
  worker: {
    steps: [
      { title: 'Create a free profile', text: 'Free for professionals. Always.' },
      { title: 'Filter what matters to you', text: 'Salary, location, contract, spatula rating, and event or weekend shifts.' },
      { title: 'Apply in one tap', text: 'Know the pay and hours before you say yes.' },
    ],
  },
}

export const rating = {
  title: 'Stars are for food. Spatulas are for workplaces.',
  sub: 'Current and former employees rate each restaurant from 1 to 5 spatulas, so you see the real kitchen before you apply.',
  demoPlace: 'Fogón Central',
  demoNote: 'Sample restaurant, try rating it',
  reactions: ['', 'Yikes.', 'Rough shifts.', 'Decent shift.', 'Solid crew!', 'Kitchen of dreams!'],
  verifiedTitle: 'Only verified hires can rate.',
  verifiedText: 'Visitors at our marketing fair asked how we stop fake reviews. This is the answer: a rating unlocks only after all three checks.',
  checks: ['Matched through Chefi', 'Officially hired', 'Worked at least 15 days'],
}

export const transparency = {
  title: 'No mystery salaries.',
  sub: 'Every Chefi post must show the official pay, working hours and job function. Hover or scroll to reveal.',
  stamp: 'Required on every Chefi post',
  fields: [
    { label: 'Salary', value: 'COP 1,800,000 / month', stat: '39%', why: 'did not consider their salary fair' },
    { label: 'Schedule', value: 'Mon–Fri · 7:00am–3:00pm', stat: '25%', why: 'said working hours needed improvement' },
    { label: 'Role and function', value: 'Line cook · grill and prep station', stat: '', why: '' },
    { label: 'Workplace rating', value: '4.6 spatulas from verified hires', stat: '50%', why: 'rated their work environment as deficient' },
  ],
  source: 'Stats: Universidad del Valle, 2020. Sample post.',
}

export const talent = {
  title: 'Your kitchen résumé, built in seconds.',
  sub: 'A professional profile made for cooks, not for office careers. Pick your role and skills and watch it build.',
  roles: ['Line cook', 'Sous chef', 'Pastry chef', 'Waiter', 'Barista', 'Culinary student'],
  skills: ['Grill', 'Pastry', 'Food safety', 'Knife skills', 'Sauces', 'Bakery', 'Barista', 'Mixology', 'Wine service', 'Customer service'],
  verifyNote: 'We’re pursuing partnerships with training institutions such as SENA to verify certifications and show skill badges.',
  profileHint: 'Your Chefi profile',
}

export const compare = {
  title: 'Built for kitchens. Priced for neighborhood restaurants.',
  sub: 'General job boards were built for office careers. Staffing apps charge a markup on every wage.',
  columns: ['Chefi', 'LinkedIn', 'Computrabajo', 'Instawork / Upshift'],
  rows: [
    { label: 'Built for kitchens', cells: ['Only gastronomy', 'General platform', 'General platform', 'Hospitality, US-focused'] },
    { label: 'Real salary and schedule', cells: ['Required on every post', 'Not required', 'Not required', 'Shift pay shown'] },
    { label: 'Workplace ratings from staff', cells: ['Spatula Rating, verified hires', 'Not shown', 'Not shown', '—'] },
    { label: 'Price for a small Colombian restaurant', cells: ['COP 50,000/mo flat', 'Free basic, paid premium', 'Free basic, paid services', '25–40% markup on wages; up to USD 2,500 per full-time hire'] },
    { label: 'Free for workers', cells: ['Always', 'Basic is free', 'Basic is free', '—'] },
  ],
  legend: '— means it was not part of our research. Sources: company websites (instawork.com, upshift.work/for-business/pricing), checked in 2026.',
  chartTitle: 'Hiring markup on top of wages',
  bars: [
    { label: 'Staffing apps and agencies, high', value: 40 },
    { label: 'Staffing apps and agencies, low', value: 20 },
    { label: 'Chefi, flat membership', value: 0 },
  ],
}

export const progress = {
  title: 'Progress, not promises.',
  sub: 'What we have done, and the measurable steps next.',
  done: [
    'Analyzed 4 competitors across product, price, place, promotion and service.',
    'Interviewed food-service operators, who confirmed turnover is a major, recurring problem.',
    'Built a working prototype: both account types, search filters and the Spatula Rating.',
    'Presented it at a marketing fair. Feedback led to the Verified Hire rule and the event and weekend-shift filter.',
  ],
  next: [
    'Survey 20+ restaurant owners. Target: 60% accept the price.',
    '30-day pilot. Target: 15% of targeted owners who visit the site register, and 30% of them post a vacancy within 14 days.',
    'Partnerships we’re pursuing: culinary schools, SENA, gastronomy associations and congresses.',
  ],
  roadmap: ['One city', 'Colombia’s main cities', 'Latin America'],
}

export const pricing = {
  title: 'Simple, flat pricing.',
  sub: 'Free for professionals. A flat membership for restaurants, no markup on wages.',
  trial: '30-day free trial · up to 2 vacancies · no card needed',
  monthly: 'Monthly',
  annual: 'Annual',
  annualNote: 'Save with annual billing',
  plans: [
    {
      name: 'Professionals',
      price: 'Free',
      unit: 'forever',
      usd: '',
      for: 'Chefs, cooks, waiters and culinary students, 18+',
      features: ['Free profile', 'Filter by salary, location, contract, rating and shifts', 'Apply in one tap', 'Rate workplaces after a verified hire'],
      cta: 'I’m looking for work',
    },
    {
      name: 'Basic',
      price: 'COP 50,000',
      unit: '/ month',
      usd: 'about USD 12',
      for: 'Small restaurants',
      features: ['Publish vacancies with pay, hours and role', 'Search candidates by skills, experience and certifications', 'Contact candidates directly on WhatsApp'],
      cta: 'Start free trial',
    },
    {
      name: 'Pro',
      price: 'COP 100,000',
      unit: '/ month',
      usd: 'about USD 25',
      for: 'Larger restaurants or several locations',
      features: ['Everything in Basic', 'Made for larger teams', 'Made for several locations'],
      cta: 'Start free trial',
    },
  ],
  footnote: 'One bad hire costs more than a year of Chefi.',
  payments: ['Nequi', 'Daviplata', 'Bancolombia'],
}

export const model = {
  title: 'How Chefi makes money.',
  sub: 'A two-sided marketplace where the free side builds the value the paid side buys.',
  cards: [
    { title: 'Two-sided freemium', text: 'Professionals join free and build the talent pool. Restaurants pay a membership.' },
    { title: 'Penetration pricing', text: 'A low flat price small Colombian restaurants can pay, to win the market early.' },
    { title: 'Projection: COP 450M / year', text: '500 paying restaurants × COP 75,000 average / month ≈ COP 450M a year (about USD 110K). An illustrative target, not revenue.' },
    { title: 'Main costs', text: 'App development and hosting, profile verification, and digital advertising.' },
  ],
}

export const team = {
  line: 'Built by a team of high school students in Colombia, with mentors from the local restaurant community.',
}

export const finalCta = {
  title: 'Find your kitchen. Find your crew.',
  sub: '¡Escanea y regístrate! Join the first restaurants and cooks on Chefi.',
  whatsapp: 'Chat with us on WhatsApp',
}

export const sources = [
  { text: 'Portafolio (2026, Nov 4). Más de 6.500 restaurantes cerrarían en Colombia en 2026, alerta Acoga.', href: '' },
  { text: 'Infobae (2026, Jul 25). Sector de los restaurantes en Colombia enfrenta presión por inseguridad y altos costos.', href: '' },
  { text: 'Universidad del Valle (2020). Análisis de las principales razones de rotación de personal.', href: 'https://bibliotecadigital.univalle.edu.co/server/api/core/bitstreams/c809e97a-9c7b-45ba-b322-ff41c11069ad/content' },
  { text: 'Instawork, instawork.com', href: 'https://www.instawork.com/' },
  { text: 'Upshift, pricing for business', href: 'https://upshift.work/for-business/pricing/' },
  { text: 'WhatsApp penetration by country, phone-verif.com', href: 'https://phone-verif.com/articles/whatsapp-penetration-rate-by-country' },
]
