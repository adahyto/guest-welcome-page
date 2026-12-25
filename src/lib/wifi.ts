/*
 * The Wi-Fi QR code: the text phones understand as "join this network" (the ZXing format, read by the cameras of iOS
 * and Android). Made in the browser only (src/routes/[slug]/karta).
 */
const escape = (s: string) => s.replace(/[\\;,:"]/g, '\\$&');

export const wifiCode = (network: string, password: string) =>
	password
		? `WIFI:T:WPA;S:${escape(network)};P:${escape(password)};;`
		: `WIFI:T:nopass;S:${escape(network)};;`;

export type WifiProblem = 'cardNoNetwork' | 'cardLongNetwork' | 'cardBadPassword';

/** What the standard allows: a name up to 32 bytes, a WPA password of 8 to 63 printable ASCII characters */
export function wifiProblems(network: string, password: string) {
	const name: WifiProblem | null = !network.trim()
		? 'cardNoNetwork'
		: new TextEncoder().encode(network).length > 32
			? 'cardLongNetwork'
			: null;
	const secret: WifiProblem | null =
		password && !/^[\x20-\x7e]{8,63}$/.test(password) ? 'cardBadPassword' : null;
	return { network: name, password: secret };
}
