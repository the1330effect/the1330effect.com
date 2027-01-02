// A free daily reminder, with no account and no tracking: a calendar event that repeats at 07:05 IST,
// just after each release, and links to /today/. Calendars show it in the reader's own time zone.
import { ctx, env } from './site';
import { SITE } from '../config';

const LAST_DAY = '20300822'; // episode 1,330
const title = `${SITE.daily}: read today's couplet`;
const details = `One couplet from the Thirukkural and one small practice. About three minutes: ${env.siteUrl}/today/`;

// First reminder: the morning after this build. 07:05 IST is 01:35 UTC; India has no daylight saving.
const first = new Date(Date.parse(`${ctx.today}T00:00:00Z`) + 86400000).toISOString().slice(0, 10).replace(/-/g, '');
const start = `${first}T013500Z`;
const end = `${first}T014000Z`;
const rule = `FREQ=DAILY;UNTIL=${LAST_DAY}T013500Z`;

export const googleCalendarUrl = `https://calendar.google.com/calendar/render?${new URLSearchParams({
  action: 'TEMPLATE', text: title, details, dates: `${start}/${end}`, recur: `RRULE:${rule}`,
})}`;

const esc = (s: string) => s.replace(/([\\;,])/g, '\\$1');
/** RFC 5545: lines of at most 75 octets (the text here is ASCII), continued with a leading space. */
const fold = (l: string) => l.match(/.{1,73}/g)!.join('\r\n ');

export const icsFile = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${SITE.name}//Daily reminder//EN`, 'BEGIN:VEVENT',
  `UID:daily-effect@${SITE.productionHost}`, `DTSTAMP:${ctx.today.replace(/-/g, '')}T000000Z`,
  `DTSTART:${start}`, `DTEND:${end}`, `RRULE:${rule}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(details)}`,
  `URL:${env.siteUrl}/today/`, 'TRANSP:TRANSPARENT',
  'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:PT0M', 'END:VALARM',
  'END:VEVENT', 'END:VCALENDAR', '',
].map((l) => (l ? fold(l) : l)).join('\r\n');
