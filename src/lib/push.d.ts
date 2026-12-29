export function pushOn(ask?: boolean): Promise<{ on: boolean; why?: string }>;
export function pushOff(keepChoice?: boolean): Promise<string | undefined>;
export function onAlertOpened(go: (url?: string) => void): () => void;
