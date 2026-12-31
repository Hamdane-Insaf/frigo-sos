import type { Table } from "dexie";
import { db } from "./notebook";
import { emptyProfile, type Profile } from "../features/profile/preferences";

const profiles: Table<Profile, string> = db.table("profile");

export async function readProfile(): Promise<Profile> {
  return (await profiles.get("local")) ?? emptyProfile();
}

export async function saveProfile(profile: Profile) {
  await profiles.put(profile);
}

export function resetProfile() {
  return profiles.delete("local");
}
