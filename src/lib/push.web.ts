// Web build (testing only): alerts are a phone feature.
export async function pushOn(_ask = false): Promise<{ on: boolean; why?: string }> { return { on: false, why: 'Alerts work in the Android and iPhone app.' }; }
export async function pushOff(_keep = false): Promise<string | undefined> { return undefined; }
export function onAlertOpened(_go: (url?: string) => void): () => void { return () => {}; }
