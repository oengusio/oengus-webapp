import { Component, EventEmitter, Input, Output, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Marathon } from 'src/model/marathon';
import { MarathonService } from '../../../../services/marathon.service';
import { SidebarOverviewComponent } from '../../../components/marathon-sidebar-overview/sidebar-overview.component';
import { SidebarTrackerComponent } from '../sidebar-tracker/sidebar-tracker.component';
import { SidebarAdminComponent } from '../sidebar-admin/sidebar-admin.component';

@Component({
    selector: 'app-marathon-header',
    templateUrl: './marathon-header.component.html',
    styleUrls: ['./marathon-header.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        CommonModule,
        SidebarOverviewComponent,
        SidebarTrackerComponent,
        SidebarAdminComponent,
    ]
})
export class MarathonHeaderComponent {
  marathonService = inject(MarathonService);

  @Input() isAdmin = false;
  @Input() collapsed = false;
  // @ts-expect-error meh.
  @Input() marathon: Marathon;
  @Output() toggleSidebar = new EventEmitter<boolean>();

  get marathonName(): string {
    if (this.marathonService.marathonLoaded) {
      return this.marathonService.marathon.name;
    }

    return '';
  }

  get buttonClass() {
    return {
      'is-active': !this.collapsed,
    };
  }
}
