import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import countriesImport from '../../../assets/countries.json';

@Component({
    selector: 'app-element-country',
    templateUrl: './element-country.component.html',
    styleUrls: ['./element-country.component.scss'],
    host: {
        'class': 'field',
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        FormsModule,
        TranslateModule,
    ]
})
export class ElementCountryComponent {
  @Input() country: string | null = null;
  @Output() countryChange = new EventEmitter<string>();

  public countries: string[] = Object.keys(countriesImport);
}
