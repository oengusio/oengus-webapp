import { Component, ChangeDetectionStrategy, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarathonSettingsWithHelpfulProps } from '../../../../model/marathon';
import { NwbSwitchComponent } from '../../../components/wizi/switch/switch.component';
import { TranslatePipe } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { MarathonService } from '../../../../services/marathon.service';

@Component({
  selector: 'app-marathon-discord-settings',
  templateUrl: './discord-settings.component.html',
  styleUrls: ['./discord-settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    FormsModule,
    NwbSwitchComponent,
    TranslatePipe,
  ],
})
export class DiscordSettingsComponent {
  @Input() public settings!: MarathonSettingsWithHelpfulProps;

  private marathonService = inject(MarathonService);

  protected discordInfoLoading = true;

  public async loadDiscordSettings(): Promise<void> {
    // TODO: optimize calls to discord, don't want to fetch data when not needed.
    if (this.discordInfoLoading || this.settings.discordGuildId || !this.settings.discord) {
      return;
    }

    this.discordInfoLoading = true;

    this.marathonService.fetchDiscordInfo(this.settings)
      .subscribe(({id, name}) => {
        this.settings.discordGuildId = id;
        this.settings.discordGuildName = name;
      })
      .add(() => {
        this.discordInfoLoading = false;
      });
  }

}
