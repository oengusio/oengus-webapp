import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TemporalServiceService } from '../../../../services/termporal/temporal-service.service';

@Component({
  selector: 'app-element-temporal-distance',
  templateUrl: './element-temporal-distance.component.html',
  styleUrls: ['./element-temporal-distance.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
  ]
})
export class ElementTemporalDistanceComponent {
  private temporal = inject(TemporalServiceService);

  protected formatted = '';
  private _dateTime: string | Temporal.ZonedDateTime = this.temporal.now;

  @Input()
  public set dateTime(value: string | Temporal.ZonedDateTime) {
    this._dateTime = value;
    this.updateFormatted();
  }

  public get dateTime(): string | Temporal.ZonedDateTime {
    return this._dateTime;
  }

  private updateFormatted(): void {
    this.formatted = this.temporal.distance.format(this._dateTime);
  }
}
