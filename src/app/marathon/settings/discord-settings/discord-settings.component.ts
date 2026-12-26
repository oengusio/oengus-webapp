import { Component, computed, inject, model, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarathonSettingsWithHelpfulProps } from '../../../../model/marathon';
import { NwbSwitchComponent } from '../../../components/wizi/switch/switch.component';
import { TranslatePipe } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { MarathonService } from '../../../../services/marathon.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-marathon-discord-settings',
  templateUrl: './discord-settings.component.html',
  styleUrls: ['./discord-settings.component.scss'],
  // changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    FormsModule,
    NwbSwitchComponent,
    TranslatePipe,
  ],
})
export class DiscordSettingsComponent implements OnInit {
  public settings = model.required<MarathonSettingsWithHelpfulProps>();

  public discordSettings = computed(
    () => this.settings().discordSettings ?? {
      guildId: null,
      guildName: null,
      infoLogChannelId: null,
      auditLogChannelId: null,
      notifNewSubmission: true,
      notifAcceptedSubmission: true,
      notifEditSubmission: true,
      notifDeleteSubmission: true,
    },
  );

  private marathonService = inject(MarathonService);

  protected discordInfoLoading = false;

  ngOnInit(): void {
    this.marathonService.fetchDiscordChannels(this.settings()).subscribe({
      next: result => {
        console.log('CHANNELS', JSON.stringify(result));
      },
    });
  }

  public async loadDiscordSettings(): Promise<void> {
    // TODO: optimize calls to discord, don't want to fetch data when not needed.
    if (this.discordInfoLoading || this.discordSettings()?.guildId || !this.settings().discord) {
      return;
    }

    this.discordInfoLoading = true;

    const { id, name } = await firstValueFrom(this.marathonService.fetchDiscordInfo(this.settings()));

    // this.settings.discordGuildId = id;
    // this.settings.discordGuildName = name;
    this.settings.update((s) => ({
      ...s,
      discordSettings: {
        ...this.discordSettings(),
        guildId: id,
        guildName: name,
      },
      discordGuildId: id,
      discordGuildName: name,
    }));

    this.discordInfoLoading = false;
  }

}
