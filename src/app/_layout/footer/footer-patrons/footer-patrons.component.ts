import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { ElementModule } from '../../../elements/elements.module';
import { ComponentsModule } from '../../../components/components.module';

@Component({
    selector: 'app-footer-patrons',
    templateUrl: './footer-patrons.component.html',
    styleUrls: ['./footer-patrons.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        CommonModule,
        TranslatePipe,
        ElementModule,
        ComponentsModule,
    ]
})
export class FooterPatronsComponent {
}
