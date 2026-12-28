import { i18n } from "./i18n";

export interface Me {
  id: string;
  name: string;
  isOwner: boolean;
  /** Signed in as the nursery team, because the nursery chose no signing in. */
  isTeam?: boolean;
  /** When their picture last changed, or null if they have none. */
  pictureAt?: string | null;
}

/** Set on this device when someone chooses to sign in as themselves rather than as the nursery team. */
export const signInAsYourselfKey = "hortiplanner.signInAsYourself";

export interface Person {
  id: string;
  name: string;
  pictureAt?: string | null;
}

export interface Invite {
  userId: string;
  token: string;
}

export type SetupState = {
  needsSetup: boolean;
  setupCodeConfigured: boolean;
};

export type Start =
  | { screen: "invite"; invite: Invite }
  | { screen: "home"; me: Me; atBench: boolean }
  | { screen: "bench"; people: Person[] }
  | { screen: "setup"; setupCodeConfigured: boolean }
  | { screen: "signIn" };

export interface Probes {
  me(): Promise<Me | null>;
  benchPeople(): Promise<Person[] | null>;
  setupStatus(): Promise<SetupState>;
  /** Goes straight in as the nursery team, where the nursery chose no signing in. */
  teamSignIn(): Promise<boolean>;
}

/**
 * Interprets the answer from /api/account/me. Only a 401 forgets who this device belongs to;
 * a server restart or error (such as 502 or 503) keeps the remembered person so offline work can continue.
 */
export function resolveMeResponse(
  result: { data?: Me; status: number },
  remember: (me: Me | null) => void,
  remembered: () => Me | null,
): Me | null {
  if (result.status >= 200 && result.status < 300 && result.data) {
    remember(result.data);
    return result.data;
  }

  if (result.status === 401) {
    remember(null);
    return null;
  }

  return remembered();
}

/** Builds an invitation link with the person and token in the fragment so the token is not sent in server requests. */
export function inviteLink(
  origin: string,
  userId: string,
  token: string,
): string {
  return `${origin}/invite#user=${encodeURIComponent(userId)}&token=${encodeURIComponent(token)}`;
}

/** Reads an invitation from /invite#user=...&token=... (or an older ?user=...&token=... link). */
export function readInvite(
  path: string,
  search: string,
  hash = "",
): Invite | null {
  if (path !== "/invite") {
    return null;
  }

  for (const raw of [hash.startsWith("#") ? hash.slice(1) : hash, search]) {
    if (!raw) {
      continue;
    }

    const params = new URLSearchParams(raw);
    const userId = params.get("user");
    const token = params.get("token");

    if (userId && token) {
      return { userId, token };
    }
  }

  return null;
}

/** Plain words for why signing in through the shared staff login didn't work, if it didn't. */
export function externalSignInProblem(search: string): string {
  switch (new URLSearchParams(search).get("sso")) {
    case null:
      return "";
    case "unavailable":
      return i18n.m.auth.externalProblems.unavailable;
    case "name-taken":
      return i18n.m.auth.externalProblems.nameTaken;
    case "refused":
      return i18n.m.auth.externalProblems.refused;
    case "already-linked":
      return i18n.m.auth.externalProblems.alreadyLinked;
    default:
      return i18n.m.auth.externalProblems.generic;
  }
}

/** Works out the first screen. A person signed in comes first, then a bench station, then setup or sign-in. */
export async function chooseStart(
  probes: Probes,
  invite: Invite | null,
): Promise<Start> {
  if (invite) {
    return { screen: "invite", invite };
  }

  const [me, people] = await Promise.all([probes.me(), probes.benchPeople()]);

  if (me) {
    return { screen: "home", me, atBench: people !== null };
  }

  if (people) {
    return { screen: "bench", people };
  }

  const setup = await probes.setupStatus();
  if (setup.needsSetup) {
    return { screen: "setup", setupCodeConfigured: setup.setupCodeConfigured };
  }

  const team = (await probes.teamSignIn()) ? await probes.me() : null;

  return team
    ? { screen: "home", me: team, atBench: false }
    : { screen: "signIn" };
}
