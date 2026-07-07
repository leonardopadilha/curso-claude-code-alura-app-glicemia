import Dexie from 'dexie'

export const db = new Dexie('glicemia-app')

db.version(1).stores({
  profiles: '++id, name, createdAt',
  profileSettings: 'profileId',
  glucoseReadings: '++id, profileId, timestampMs, [profileId+timestampMs]',
  insulinDoses: '++id, profileId, timestampMs, [profileId+timestampMs]',
  oralMedications: '++id, profileId, timestampMs, [profileId+timestampMs]',
  meals: '++id, profileId, timestampMs, [profileId+timestampMs]',
  activityLog: '++id, profileId, timestampMs, [profileId+timestampMs]',
})
