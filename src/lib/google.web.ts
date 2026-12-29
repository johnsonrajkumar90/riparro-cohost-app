export const googleSupported = process.env.EXPO_PUBLIC_SHOW_GOOGLE === '1'; // preview builds only: the web app never signs in with Google
export async function googleIdToken(): Promise<string | null> { return null; }
