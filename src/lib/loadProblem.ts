import { isOnline } from "@/hooks/useOnline";

/** Chrome, Firefox, Safari and Vite each word a part of the app that did not arrive differently. */
const NOT_LOADED =
  /dynamically imported module|importing a module script failed|unable to preload css|loading (css )?chunk/i;

/** True when a part of the app did not load, as opposed to a fault in the app itself. */
export const isLoadProblem = (error: unknown): boolean =>
  NOT_LOADED.test(error instanceof Error ? error.message : String(error));

/** What to tell somebody whose PDF did not appear. The technical text goes to the console, not to the reader. */
export function pdfProblem(error: unknown): string {
  if (!isOnline()) return "You're offline. Connect to the internet and press the button again.";
  if (isLoadProblem(error)) return "A part of this page didn't load. Reload the page and press the button again.";
  return "Reload the page and press the button again. If it still fails, write to info@mysticaldigits.com.";
}
