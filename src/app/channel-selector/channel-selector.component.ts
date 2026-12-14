import { ChangeDetectorRef, Component, inject, input, output } from '@angular/core';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { decodeChannelName } from '../helper-functions/decode-channel-name';
import { DetectedChannel } from '../interfaces/detected-channel';

@Component({
    selector: 'app-channel-selector',
    imports: [ MatRadioGroup, MatRadioButton ],
    templateUrl: './channel-selector.component.html',
    styleUrl: './channel-selector.component.scss'
})
export class ChannelSelectorComponent {
  private cdr = inject(ChangeDetectorRef);
  detectedChannels = input.required<DetectedChannel[]>();
  selectedChannel = input<DetectedChannel>();
  selectedChannelChange = output<DetectedChannel>();
  channelName = input<(channel: DetectedChannel) => string>(channel => decodeChannelName(channel.commandId, channel.enChannelType));

  requestChannel(group: MatRadioGroup, channel: DetectedChannel) {
    // Render the native selection before restoring the parent's value.
    this.cdr.detectChanges();
    group.value = this.selectedChannel();
    this.selectedChannelChange.emit(channel);
  }
}
