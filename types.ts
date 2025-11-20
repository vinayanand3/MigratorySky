export interface Coordinate {
  lat: number;
  lng: number;
}

export interface POI {
  lat: number;
  lng: number;
  label: string;
  type: 'breeding' | 'wintering' | 'stopover';
}

export interface EnvFactor {
  lat: number;
  lng: number;
  label: string;
  type: 'weather' | 'food' | 'geography';
  description: string;
}

export interface TimelineEvent {
  month: string;
  title: string;
  description: string;
  effort: 'High' | 'Moderate' | 'Low' | 'Stationary';
}

export interface Bird {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  funFact: string;
  diet: string;
  habitat: string;
  conservationStatus: string;
  breedingHabits: string;
  imageDescription: string;
  totalDistanceKm: number;
  avgDailyDistanceKm: number;
  path: Coordinate[];
  color: string;
  pointsOfInterest: POI[];
  environmentalFactors: EnvFactor[];
  timeline: TimelineEvent[];
}

export type BirdLite = Omit<Bird, 'path'>;