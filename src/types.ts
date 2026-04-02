export type Gender = 'male' | 'female';

export interface Person {
  id: string;
  name: string;
  gender: Gender;
  photo?: string;
  fatherId?: string;
  motherId?: string;
  spouseId?: string;
  birthDate?: string;
  birthOrder?: string;
  bio?: string;
  isDeceased?: boolean;
}

export interface FamilyData {
  persons: Person[];
}
