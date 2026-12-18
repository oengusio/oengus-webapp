import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe, TranslateSlotDirective, TranslateSlotsComponent } from '@ngx-translate/core';
import { ComponentsModule } from '../../../components/components.module';

@Component({
    selector: 'app-footer-patrons',
    templateUrl: './footer-patrons.component.html',
    styleUrls: ['./footer-patrons.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        CommonModule,
        TranslatePipe,
        TranslateSlotsComponent,
        TranslateSlotDirective,
        ComponentsModule,
    ]
})
export class FooterPatronsComponent {
}
