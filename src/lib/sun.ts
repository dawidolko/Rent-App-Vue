/*
 * Where the sun stands and which windows it reaches. The place is a latitude of 52 degrees, the middle of Poland, and hours are solar:
 * the sun is highest at 12. Trees and other houses are left out, because the invented building has no neighbours.
 */
import type { Side } from './building.ts';

export const LATITUDE = 52;
export type Season = 'june' | 'march' | 'december';
/** Tilt of the axis towards the sun on the longest day, at the equinox and on the shortest day. */
const DECLINATION: Record<Season, number> = { june: 23.44, march: 0, december: -23.44 };
const FACING: Record<Side, number> = { north: 0, east: 90, south: 180, west: 270 };
const RAD = Math.PI / 180;

/** Height above the horizon and direction from north, clockwise, in degrees. */
export function sunAt(season: Season, hour: number): { height: number; azimuth: number } {
  const tilt = DECLINATION[season] * RAD;
  const place = LATITUDE * RAD;
  const angle = (hour - 12) * 15 * RAD;
  const sine = Math.sin(place) * Math.sin(tilt) + Math.cos(place) * Math.cos(tilt) * Math.cos(angle);
  const height = Math.asin(sine);
  const azimuth = Math.atan2(-Math.cos(tilt) * Math.sin(angle), Math.sin(tilt) * Math.cos(place) - Math.cos(tilt) * Math.sin(place) * Math.cos(angle));
  return { height: height / RAD, azimuth: ((azimuth / RAD) + 360) % 360 };
}

/** How directly the light falls on a wall: 0 none, 1 straight on. */
export function lightOn(side: Side, sun: { height: number; azimuth: number }): number {
  if (sun.height <= 0) return 0;
  return Math.max(0, Math.cos(sun.height * RAD) * Math.cos((sun.azimuth - FACING[side]) * RAD));
}

/** Hours between which the sun can shine into a window on this side. In summer a north wall gets it twice, early and late. */
export function sunHours(side: Side, season: Season): [from: number, to: number][] {
  const spans: [number, number][] = [];
  let start = -1;
  for (let minute = 0; minute <= 24 * 60; minute += 5) {
    const lit = lightOn(side, sunAt(season, minute / 60)) > 0.02;
    if (lit && start < 0) start = minute;
    if (!lit && start >= 0) { spans.push([start / 60, minute / 60]); start = -1; }
  }
  return spans;
}
export const totalHours = (spans: [number, number][]) => spans.reduce((sum, [from, to]) => sum + to - from, 0);
/** Hours in which at least one of the sides is lit. */
export function anySun(sides: Side[], season: Season): number {
  let count = 0;
  for (let minute = 0; minute < 24 * 60; minute += 5) if (sides.some((side) => lightOn(side, sunAt(season, minute / 60)) > 0.02)) count += 5;
  return count / 60;
}
