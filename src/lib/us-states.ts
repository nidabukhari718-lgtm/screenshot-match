// Approximate effective property tax rates (% of home value per year). Estimates for
// calculator defaults only; visitors can always override the rate.
export interface UsState {
  code: string;
  name: string;
  taxRate: number;
}

const raw: [string, string, number][] = [
  ["AL", "Alabama", 0.39], ["AK", "Alaska", 1.04], ["AZ", "Arizona", 0.56], ["AR", "Arkansas", 0.57],
  ["CA", "California", 0.71], ["CO", "Colorado", 0.49], ["CT", "Connecticut", 1.79], ["DE", "Delaware", 0.53],
  ["DC", "District of Columbia", 0.57], ["FL", "Florida", 0.82], ["GA", "Georgia", 0.83], ["HI", "Hawaii", 0.27],
  ["ID", "Idaho", 0.56], ["IL", "Illinois", 2.08], ["IN", "Indiana", 0.77], ["IA", "Iowa", 1.43],
  ["KS", "Kansas", 1.3], ["KY", "Kentucky", 0.77], ["LA", "Louisiana", 0.55], ["ME", "Maine", 1.1],
  ["MD", "Maryland", 1.0], ["MA", "Massachusetts", 1.11], ["MI", "Michigan", 1.28], ["MN", "Minnesota", 1.02],
  ["MS", "Mississippi", 0.7], ["MO", "Missouri", 0.91], ["MT", "Montana", 0.74], ["NE", "Nebraska", 1.5],
  ["NV", "Nevada", 0.5], ["NH", "New Hampshire", 1.77], ["NJ", "New Jersey", 2.23], ["NM", "New Mexico", 0.72],
  ["NY", "New York", 1.54], ["NC", "North Carolina", 0.7], ["ND", "North Dakota", 0.98], ["OH", "Ohio", 1.36],
  ["OK", "Oklahoma", 0.82], ["OR", "Oregon", 0.83], ["PA", "Pennsylvania", 1.35], ["RI", "Rhode Island", 1.3],
  ["SC", "South Carolina", 0.51], ["SD", "South Dakota", 1.09], ["TN", "Tennessee", 0.55], ["TX", "Texas", 1.58],
  ["UT", "Utah", 0.53], ["VT", "Vermont", 1.71], ["VA", "Virginia", 0.76], ["WA", "Washington", 0.84],
  ["WV", "West Virginia", 0.54], ["WI", "Wisconsin", 1.51], ["WY", "Wyoming", 0.56],
];

export const US_STATES: UsState[] = raw.map(([code, name, taxRate]) => ({ code, name, taxRate }));
export const NATIONAL_TAX_RATE = 0.99;
export const TOP_STATES = ["CA", "TX", "FL", "NY", "PA", "IL", "OH", "GA", "NC", "MI"];

export function findState(code: string | undefined | null): UsState | undefined {
  if (!code) return undefined;
  return US_STATES.find((s) => s.code === code.toUpperCase());
}
