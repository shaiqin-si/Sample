/** The 29 feelings BRIX can show. */
export const ORB_STATES = [
  "idle", "curious", "listening", "thinking", "speaking", "pointing", "oops",
  "encouraging", "excited", "happy", "proud", "celebrating", "sleepy", "alert",
  "idea", "laugh", "wink", "surprised", "confused", "dizzy", "focused", "shy",
  "working", "tick", "yawn", "hello", "comfort", "dance", "medal",
] as const;
export type OrbState = (typeof ORB_STATES)[number];

/** The 9 costumes BRIX can wear, one at a time. */
export const ORB_WEARS = [
  "detective", "hardhat", "grad", "beret", "cap", "headband", "goggles", "glasses", "magnifier",
] as const;
export type OrbWear = (typeof ORB_WEARS)[number];

/** A lab tells BRIX how to feel and what to say. Every face comes from something that just happened. */
export type Feel = (state: OrbState, say: string) => void;
