import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslatePipe, TranslateService, TranslateSlotDirective, TranslateSlotsComponent } from '@ngx-translate/core';
import { LocalizeRouterModule } from '@oengus/ngx-translate-router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { SignupDto } from '../../../model/dto/signup-dto';
import { faEnvelope, faEye, faEyeSlash, faLock, faUser } from '@fortawesome/free-solid-svg-icons';
import { AuthService } from '../../../services/auth.service';
import { ElementModule } from '../../elements/elements.module';
import { OengusCommonModule } from '../../oengus-common/oengus-common.module';
import { UsernameExistsValidatorDirective } from '../../directives/username-exists-validator.directive';
import { firstValueFrom } from 'rxjs';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TranslatePipe,
    TranslateSlotsComponent,
    TranslateSlotDirective,
    LocalizeRouterModule,
    FontAwesomeModule,
    ElementModule,
    OengusCommonModule,
    UsernameExistsValidatorDirective,
  ],
})
export class SignUpComponent {
  readonly title = 'Sign Up';

  private authService = inject(AuthService);
  private toastr = inject(NotificationService);
  private translateService = inject(TranslateService);

  iconUser = faUser;
  iconEmail = faEnvelope;
  iconPadlock = faLock;
  iconEye = faEye;
  iconEyeSlash = faEyeSlash;

  showNextStep = false;

  loading = false;
  passwordHidden = true;
  data: SignupDto = {
    displayName: '',
    username: '',
    email: '',
    password: '',
    country: null,
    pronouns: [],
    languagesSpoken: [],
    connections: [],
  };

  errors: Record<string, string> = {};

  async submit() {
    this.loading = true;
    this.errors = {};
    this.data.username = this.data.username.toLowerCase();
    this.data.displayName = this.data.displayName || this.data.username;
    this.data.connections = this.data.connections.filter(it => it.platform && it.username);

    try {
      const result = await this.authService.performRegister(this.data);

      if (result.status === 'SIGNUP_SUCCESS') {
        this.showNextStep = true;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      this.triggerValidationToaster();

      const errors: { field: string; defaultMessage: string, code: string }[] = e.error.errors ?? [];

      errors.forEach(({field, defaultMessage, code}) => {
        this.errors[field] = defaultMessage;

        // Time for hacks :D
        if (!defaultMessage && code === 'ValidPassword') {
          // TODO: translate (some day in the future)
          this.errors[field] = 'Password does not meet requirements.';
        }
      });

      if (e.error.status === 'USERNAME_TAKEN') {
        this.errors['username'] = await firstValueFrom(this.translateService.get('user.settings.username.error.exists'));
      }

      window.scrollTo(0, 0);

      console.log(e);
      this.showNextStep = false;
    } finally {
      this.loading = false;
    }
  }

  private triggerValidationToaster() {
    this.toastr.toast('alert.generic.validationError', 5000, 'right');
  }
}
