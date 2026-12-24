import { Component, input } from '@angular/core';

@Component({
  selector: 'app-icon',
  template: `
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      @switch (name()) {
        @case ('phone') {
          <path d="M5 3h4l2 5-2.6 1.7a12 12 0 0 0 5.9 5.9L16 13l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2A2 2 0 0 1 5 3z" />
        }
        @case ('chat') {
          <path d="M4 20l1.3-4A8 8 0 1 1 8.3 19z" />
          <path d="M8.5 10.5h7M8.5 13.5h4.5" />
        }
        @case ('map') {
          <path d="M12 21s7-6.3 7-11.5a7 7 0 0 0-14 0C5 14.7 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        }
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<'phone' | 'chat' | 'map'>();
}
