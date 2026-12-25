declare global {
	namespace App {
		interface Locals {
			/** The page's language: ?lang=, else the browser's, else Polish (src/lib/i18n) */
			lang: import('$lib/i18n').Lang;
		}
	}
}

export {};
