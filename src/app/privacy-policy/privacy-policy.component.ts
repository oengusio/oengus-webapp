import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe, TranslateSlotDirective, TranslateSlotsComponent } from '@ngx-translate/core';

@Component({
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    TranslatePipe,
    TranslateSlotsComponent,
    TranslateSlotDirective,
  ]
})
export class PrivacyPolicyComponent {
  readonly title = 'Privacy Policy';
}
