import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ScheduleService } from '../../services/schedule.service';
import { ScheduleInfo } from '../../model/schedule';

export const scheduleByIdResolver: ResolveFn<ScheduleInfo> = (route) => {
  const scheduleService = inject(ScheduleService);

  const scheduleId = parseInt(route.paramMap.get('scheduleId') ?? '0', 10);
  const marathonId = route.parent?.paramMap.get('id');

  if (!marathonId) {
    throw new Error('Missing marathon id in params');
  }

  return scheduleService.getInfoByIdManagement(marathonId, scheduleId);
};
