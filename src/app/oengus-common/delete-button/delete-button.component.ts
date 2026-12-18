import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';
import { NwbToolTipDirective } from '../../components/wizi/tooltip/tooltip.directive';

@Component({
  selector: 'app-delete-button',
  templateUrl: './delete-button.component.html',
  styleUrls: ['./delete-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    FontAwesomeModule,
    NwbToolTipDirective,
  ],
})
export class DeleteButtonComponent {
  public faTimes = faTimes;
  public faCheck = faCheck;

  public showConfirm = false;

  @Output() public confirmHandler = new EventEmitter<void>();
  @Output() public cancelHandler = new EventEmitter<void>();
  @Input() public baseText = '';
  @Input() public confirmText = '';
  @Input() public cancelText = '';

  confirm() {
    this.showConfirm = true;
  }

  cancel() {
    this.showConfirm = false;
    this.cancelHandler.next();
  }
}
