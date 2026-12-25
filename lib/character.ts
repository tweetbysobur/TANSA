import * as avataaars from "@dicebear/avataaars";
import { createAvatar } from "@dicebear/core";

export const CHOICES = 12;

/** The character for a numbered choice. 0 is the one you start with. */
export const choice = (username: string, n: number) => character(n ? `${username}.${n}` : username);

/** The automatic avatar: a cartoon character drawn from the Tansa ID, so it is the same everywhere. */
export function character(username: string) {
  return createAvatar(avataaars, {
    seed: username,
    backgroundColor: ["d3e65a", "e6f0a8", "f5f8e4"],
    mouth: ["smile", "default", "twinkle"],
    eyes: ["default", "happy", "wink"],
    eyebrows: ["default", "defaultNatural", "raisedExcitedNatural"],
    accessoriesProbability: 20,
  }).toString();
}
