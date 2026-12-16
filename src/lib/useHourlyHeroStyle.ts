import { useEffect, useState } from 'react';
import type { HeroStyleId, StaticHeroStyleId } from '../types/note';
import {
  getHourlyHeroBucket,
  getMsUntilNextHour,
  resolveEffectiveHeroStyle,
} from './heroThemes';

const ONE_HOUR_MS = 3_600_000;

export function useHourlyHeroTick(enabled: boolean): number {
  const [bucket, setBucket] = useState(() => getHourlyHeroBucket(Date.now()));

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let timerId: number | undefined;
    const scheduleNext = () => {
      const waitMs = getMsUntilNextHour(Date.now());
      timerId = window.setTimeout(() => {
        setBucket(getHourlyHeroBucket(Date.now()));
        scheduleNext();
      }, waitMs);
    };

    setBucket(getHourlyHeroBucket(Date.now()));
    scheduleNext();

    return () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [enabled]);

  return bucket;
}

export function useResolvedHeroStyle(heroStyle: HeroStyleId | undefined): StaticHeroStyleId {
  const isHourly = heroStyle === 'rotate-hourly';
  const hourBucket = useHourlyHeroTick(isHourly);

  if (isHourly) {
    return resolveEffectiveHeroStyle('rotate-hourly', hourBucket * ONE_HOUR_MS);
  }
  return resolveEffectiveHeroStyle(heroStyle);
}
