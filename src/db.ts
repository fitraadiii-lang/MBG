import Dexie, { type EntityTable } from 'dexie';
import { UserProfile, FoodEntry, DrinkEntry, ActivityEntry } from './types';

class MBGDatabase extends Dexie {
  profile!: EntityTable<UserProfile, 'name'>;
  foods!: EntityTable<FoodEntry, 'id'>;
  drinks!: EntityTable<DrinkEntry, 'id'>;
  activities!: EntityTable<ActivityEntry, 'id'>;

  constructor() {
    super('MBGDatabase');
    this.version(1).stores({
      profile: 'name', // Single profile for now, assume name is primary key or just standard
      foods: '++id, date',
      drinks: '++id, date',
      activities: '++id, date'
    });
  }
}

export const db = new MBGDatabase();
