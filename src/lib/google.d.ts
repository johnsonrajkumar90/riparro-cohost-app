/** Google sign-in on the phone. Resolves with Google's ID token, or null when cancelled. Throws with a readable message. */
export function googleIdToken(cfg: { web_client_id: string; ios_client_id?: string | null }): Promise<string | null>;
export const googleSupported: boolean;
