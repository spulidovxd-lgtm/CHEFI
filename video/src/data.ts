// Sample data copied from ../src/app/logic.ts (sample jobs and restaurants) and ../src/app/photos.ts (photo per restaurant).
export type Job = {role: string; restaurant: string; pay: number; unit: 'month' | 'shift'; schedule: string; contract: string; photo: string};

const R: Record<string, [string, string]> = {
  'Fogón Central': ['Fogón Central', 'bandeja'],
  'Dulce Masa': ['Dulce Masa Pastelería', 'cake'],
  'La Brasa': ['La Brasa Andina', 'grill'],
  'Café Tinto': ['Café Tinto & Pan', 'cafe'],
  'Mar de Leva': ['Mar de Leva', 'ceviche2'],
  'Arepa Lab': ['Arepa Lab', 'arepa2'],
  'Hotel Caoba': ['Hotel Caoba', 'hotel'],
  'Ramen Nube': ['Ramen Nube', 'ramen'],
};

const j = (role: string, key: string, pay: number, unit: Job['unit'], schedule: string, contract: string): Job => ({
  role,
  restaurant: R[key][0],
  photo: `photos/${R[key][1]}.webp`,
  pay,
  unit,
  schedule: schedule.replace(/:00/g, ''),
  contract,
});

export const JOBS: Job[] = [
  j('Line cook', 'Fogón Central', 1_800_000, 'month', 'Mon–Fri · 7:00am–3:00pm', 'Full-time'),
  j('Ceviche cook', 'Mar de Leva', 2_000_000, 'month', 'Tue–Sun · 10:00am–6:00pm', 'Full-time'),
  j('Barista', 'Café Tinto', 1_800_000, 'month', 'Mon–Sat · 6:00am–2:00pm', 'Full-time'),
  j('Grill cook', 'La Brasa', 2_200_000, 'month', 'Wed–Sun · 12:00pm–10:00pm', 'Full-time'),
  j('Pastry assistant', 'Dulce Masa', 120_000, 'shift', 'Sat–Sun · events', 'Weekend / events'),
  j('Junior commis cook', 'Hotel Caoba', 1_800_000, 'month', 'Mon–Fri · 6:00am–2:00pm', 'Full-time'),
  j('Noodle cook', 'Ramen Nube', 1_900_000, 'month', 'Wed–Sun · 12:00pm–9:00pm', 'Full-time'),
  j('Arepa cook', 'Arepa Lab', 1_500_000, 'month', 'Thu–Mon · 5:00pm–12:00am', 'Part-time'),
  j('Waiter', 'La Brasa', 1_000_000, 'month', 'Fri–Sun · 5:00pm–11:00pm', 'Part-time'),
  j('Bartender', 'Mar de Leva', 140_000, 'shift', 'Fri–Sat · 6:00pm–2:00am', 'Weekend / events'),
  j('Pastry cook', 'Hotel Caoba', 2_100_000, 'month', 'Tue–Sat · 7:00am–3:00pm', 'Full-time'),
  j('Kitchen assistant', 'Fogón Central', 1_800_000, 'month', 'Tue–Sat · 2:00pm–10:00pm', 'Full-time'),
  j('Weekend baker', 'Café Tinto', 110_000, 'shift', 'Sat–Sun · 4:00am–11:00am', 'Weekend / events'),
];

// Sample worker profiles from logic.ts (name, role, years in kitchens).
export const CANDIDATES = [
  {name: 'Andrea M.', role: 'Line cook', years: 4},
  {name: 'Julián R.', role: 'Sous chef', years: 7},
  {name: 'Camilo T.', role: 'Waiter', years: 3},
];

export const cop = (n: number) => `COP ${n.toLocaleString('en-US')}`;
