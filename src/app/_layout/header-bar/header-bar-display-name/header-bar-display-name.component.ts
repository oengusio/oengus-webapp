import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { UserService } from '../../../../services/user.service';

@Component({
    selector: 'app-header-bar-display-name',
    templateUrl: './header-bar-display-name.component.html',
    styleUrls: ['./header-bar-display-name.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        CommonModule,
        TranslatePipe,
    ]
})
export class HeaderBarDisplayNameComponent {
  private userService = inject(UserService);


  get isMissingDisplayName(): boolean {
    return this.userService.user && !this.userService.user.displayName;
  }
}
