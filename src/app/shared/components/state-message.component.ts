import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-state-message',
  templateUrl: './state-message.component.html',
  styleUrls: ['./state-message.component.scss'],
  standalone: false,
})
export class StateMessageComponent {
  @Input() type: 'loading' | 'error' | 'empty' = 'loading';
  @Input() message = '';
}
