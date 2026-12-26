import { Component, input, model } from '@angular/core';
import { MarathonDiscordSettings } from '../../../../../model/marathon';

@Component({
  imports: [],
  selector: 'app-channel-selector',
  styleUrl: './channel-selector.component.scss',
  templateUrl: './channel-selector.component.html',
})
export class ChannelSelectorComponent {
  public discordSettings = model.required<MarathonDiscordSettings>();
  public marathonId = input.required<string>();

  //
}
