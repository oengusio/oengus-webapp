import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Marathon } from '../../../model/marathon';
import themePlugin from '@fullcalendar/angular/themes/classic';
import dayGridPlugin from '@fullcalendar/angular/daygrid';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventClickInfo } from 'fullcalendar';
import { LocaleService } from '../../../services/locale.service';

@Component({
    selector: 'app-calendar-view-schedule',
    templateUrl: './calendar-view-schedule.component.html',
    styleUrl: './calendar-view-schedule.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        FullCalendarModule,
    ]
})
export class CalendarViewScheduleComponent implements OnInit, OnChanges {
  private router = inject(Router);
  private localeService = inject(LocaleService);

  @Input() year = -1;
  @Input() month = -1;
  @Input() marathons: Marathon[] = [];

  // @ts-expect-error meh.
  @ViewChild('calendar', { static: true }) calendarComponent: FullCalendarComponent;

  public calendarOptions: CalendarOptions = {
    initialView: 'dayGridMonth',
    plugins: [themePlugin, dayGridPlugin],
    locale: localStorage.getItem('language') ?? '',
    firstDay: 1,
    now: new Date(),
    headerToolbar: {
      left: '',
      center: '',
      right: '',
    },
    colorScheme: 'dark',
    navLinks: false,
    events: this.events,
    eventClick: this.goToEvent.bind(this),
  };

  ngOnInit(): void {
    this.calendarOptions.locale = this.localeService.language;
    this.setInitialDate();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.marathons) {
      this.calendarOptions.events = this.events;

      const api = this.calendarComponent.getApi();

      if (api) {
        api.refetchEvents();
      }
    }
  }

  setInitialDate(): void {
    let initialDate = new Date();
    const normalisedMonth = this.month - 1;

    if (initialDate.getMonth() !== normalisedMonth) {
      initialDate = new Date(this.year, normalisedMonth, 1);
    }

    this.calendarOptions.initialDate = initialDate;
  }

  // If keydown ctrl or middle mouse button open in new tab?
  // Or just always open in new tab?
  goToEvent(eventClickInfo: EventClickInfo) {
    this.router.navigate(['/marathon', eventClickInfo.event.id]);
  }

  get events() {
    return this.marathons.map((it) => ({
      id: it.id,
      title: it.name,
      start: it.startDate.epochMilliseconds,
      end: it.endDate.epochMilliseconds,
    }));
  }

}
