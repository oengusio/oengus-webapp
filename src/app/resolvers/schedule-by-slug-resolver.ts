import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ScheduleService } from '../../services/schedule.service';
import { V2Schedule } from '../../model/schedule';

export const scheduleBySlugResolver: ResolveFn<V2Schedule> = (route) => {
  const scheduleService = inject(ScheduleService);
  const marathonId = route.parent?.paramMap.get('id');

  if (!marathonId) {
    throw new Error('missing marathon id');
  }

  const slug = route.paramMap.get('slug');

  if (!slug) {
    throw new Error('missing slug in params');
  }

  return scheduleService.getBySlug(marathonId, slug);
};
