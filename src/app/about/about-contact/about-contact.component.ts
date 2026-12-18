import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-about-contact',
    templateUrl: './about-contact.component.html',
    styleUrls: ['./about-contact.component.scss'],
    host: {
        class: 'box',
    },
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        CommonModule,
        TranslatePipe,
    ]
})
export class AboutContactComponent {
}
