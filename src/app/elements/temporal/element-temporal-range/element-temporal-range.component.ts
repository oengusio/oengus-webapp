import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TemporalServiceService } from '../../../../services/termporal/temporal-service.service';
import { dateTimeFormatKey } from '../../../../services/termporal/config';

@Component({
  selector: 'app-element-temporal-range',
  templateUrl: './element-temporal-range.component.html',
  styleUrls: ['./element-temporal-range.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
  ]
})
export class ElementTemporalRangeComponent {
  private temporal = inject(TemporalServiceService);

  private _start: string | Temporal.ZonedDateTime = this.temporal.now;
  private _end: string | Temporal.ZonedDateTime = this.temporal.now;
  private _format: dateTimeFormatKey = 'mediumDateTime';

  protected formatted = '';

  @Input()
  public set start(value: string | Temporal.ZonedDateTime) {
    this._start = value;
    this.updateFormatted();
  }

  public get start(): string | Temporal.ZonedDateTime {
    return this._start;
  }

  @Input()
  public set end(value: string | Temporal.ZonedDateTime) {
    this._end = value;
    this.updateFormatted();
  }

  public get end(): string | Temporal.ZonedDateTime {
    return this._end;
  }

  @Input()
  public set format(value: dateTimeFormatKey) {
    this._format = value;
    this.updateFormatted();
  }

  public get format(): dateTimeFormatKey {
    return this._format;
  }


  private updateFormatted(): void {
    this.formatted = this.temporal.range.format(this._start, this._end, this._format)
  }
}
