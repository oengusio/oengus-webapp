import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { MarathonCalendarContainerComponent } from './marathon-calendar-container/marathon-calendar-container.component';

@Component({
    selector: 'app-calendar',
    templateUrl: './calendar.component.html',
    styleUrls: ['./calendar.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        CommonModule,
        TranslatePipe,
        MarathonCalendarContainerComponent,
    ]
})
export class CalendarComponent {
  readonly title = 'Calendar';
}
