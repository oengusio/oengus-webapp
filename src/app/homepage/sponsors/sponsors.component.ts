import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe, TranslateSlotDirective, TranslateSlotsComponent } from '@ngx-translate/core';

@Component({
    selector: 'app-homepage-sponsors',
    templateUrl: './sponsors.component.html',
    styleUrls: ['./sponsors.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        CommonModule,
        TranslatePipe,
        TranslateSlotsComponent,
        TranslateSlotDirective,
    ]
})
export class SponsorsComponent {
}
