// TypeScript Prisma Seed Wrapper delegating to canonical CN Solutions seed builder
import { createInitialSeedState } from './seed.mjs';

export async function main() {
  const state = createInitialSeedState();
  console.log(`Prepared CN Solutions seed dataset with ${state.clinics.length} clinics and ${state.doctors.length} doctors.`);
}

main();
