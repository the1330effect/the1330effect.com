import { icsFile } from '../lib/reminder';

export const GET = () => new Response(icsFile, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
