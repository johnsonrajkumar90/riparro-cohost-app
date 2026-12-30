/** Download a file from the Smart Service API (with the sign-in) and open the phone's share sheet (WhatsApp, email, Drive…). */
export function shareFile(path: string, name: string, mimeType: string): Promise<void>;
export const canShareFiles: boolean;
