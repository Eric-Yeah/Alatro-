/**
 * Content Security Policy der gebauten Seite (vite.config.ts setzt sie als meta Tag).
 * Unter eric-yeah.github.io liegen mehrere Apps mit gemeinsamem Speicher. Fremder Code in einer App könnte
 * alle anderen auslesen, deshalb laufen nur eigene Skripte und Daten gehen nur an den eigenen Sync Server.
 */
import { SYNC } from './data/sync';

export function cspContent(): string {
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    `connect-src 'self' ${new URL(SYNC.cloudUrl).origin}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-src 'none'",
  ].join('; ');
}
