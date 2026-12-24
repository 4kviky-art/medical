import { Component } from '@angular/core';

/** Drawing of a medicine shelf, shown until the store adds a photo. */
@Component({
  selector: 'app-shelf',
  template: `
    <svg viewBox="0 0 400 320" aria-hidden="true">
      <rect width="400" height="320" style="fill: var(--board-deep)" />
      <g style="fill: var(--shelf)"><rect x="0" y="146" width="400" height="12" /><rect x="0" y="292" width="400" height="12" /></g>
      <!-- syrup bottle -->
      <rect x="44" y="42" width="28" height="18" rx="3" fill="#fff" />
      <path d="M48 60h20v10c0 5 14 8 14 20v50a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6V90c0-12 14-15 14-20z" fill="#a8571f" />
      <rect x="34" y="96" width="48" height="32" fill="#fff" /><rect x="40" y="103" width="36" height="5" style="fill: var(--board)" /><rect x="40" y="114" width="24" height="4" fill="#cbd5d4" />
      <!-- boxes -->
      <rect x="104" y="66" width="80" height="80" fill="#fff" /><rect x="104" y="66" width="80" height="24" fill="#ffc72c" /><rect x="114" y="104" width="46" height="6" style="fill: var(--board)" /><rect x="114" y="118" width="32" height="5" fill="#cbd5d4" />
      <rect x="112" y="38" width="66" height="28" fill="#cbd5d4" /><rect x="120" y="48" width="36" height="6" style="fill: var(--board)" />
      <!-- strip of tablets -->
      <g transform="rotate(8 250 100)"><rect x="212" y="52" width="66" height="94" rx="5" fill="#cbd5d4" />
        <g fill="#fff"><circle cx="231" cy="71" r="9" /><circle cx="259" cy="71" r="9" /><circle cx="231" cy="99" r="9" /><circle cx="259" cy="127" r="9" /><circle cx="231" cy="127" r="9" /></g><circle cx="259" cy="99" r="9" fill="#ffc72c" /></g>
      <!-- jar -->
      <rect x="318" y="60" width="52" height="16" rx="3" fill="#ffc72c" /><rect x="314" y="76" width="60" height="70" rx="7" fill="#fff" /><rect x="314" y="96" width="60" height="28" style="fill: var(--shelf)" /><rect x="324" y="107" width="34" height="5" fill="#fff" />
      <!-- lower shelf: thermometer, tube, carton, bandage roll -->
      <g transform="rotate(-64 66 246)"><rect x="18" y="238" width="92" height="17" rx="8.5" fill="#fff" /><rect x="42" y="242" width="30" height="9" rx="2" fill="#9fc3ba" /><rect x="110" y="243" width="14" height="7" rx="3.5" fill="#cbd5d4" /></g>
      <path d="M126 190h52l-7 82h-38z" fill="#fff" /><path d="M129 222h46l-2 24h-42z" fill="#ffc72c" /><rect x="137" y="272" width="30" height="20" rx="3" fill="#cbd5d4" />
      <rect x="206" y="204" width="92" height="88" fill="#cbd5d4" /><rect x="206" y="204" width="92" height="20" fill="#fff" /><rect x="218" y="238" width="54" height="7" style="fill: var(--board)" /><rect x="218" y="254" width="38" height="5" fill="#fff" />
      <circle cx="346" cy="258" r="34" fill="#fff" /><circle cx="346" cy="258" r="22" fill="none" stroke="#cbd5d4" stroke-width="4" /><circle cx="346" cy="258" r="9" style="fill: var(--board-deep)" />
    </svg>
  `,
})
export class Shelf {}
