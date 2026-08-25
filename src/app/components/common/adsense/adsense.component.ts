import { Component, Input, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-adsense',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="adsense-wrapper" [ngStyle]="customStyle">
      <ins #adRef
           class="adsbygoogle"
           [style.display]="adFormat === 'fluid' ? 'block' : 'inline-block'"
           [attr.data-ad-client]="adClient"
           [attr.data-ad-slot]="adSlot"
           [attr.data-ad-format]="adFormat"
           [attr.data-full-width-responsive]="fullWidthResponsive">
      </ins>
    </div>
  `,
  styles: [`
    .adsense-wrapper {
      display: block;
      width: 100%;
      text-align: center;
      margin: 1.5rem 0;
      overflow: hidden;
    }
  `]
})
export class AdsenseComponent implements AfterViewInit {
  @Input() adClient: string = 'ca-pub-XXXXXXXXXXXXXXXX'; // Replace with your AdSense Publisher ID
  @Input() adSlot: string = '1234567890';               // Replace with your AdSense Ad Slot ID
  @Input() adFormat: string = 'auto';                    // 'auto', 'fluid', 'rectangle', etc.
  @Input() fullWidthResponsive: boolean = true;
  @Input() customStyle: { [key: string]: string } = {};

  @ViewChild('adRef') adRef!: ElementRef;

  ngAfterViewInit(): void {
    try {
      if (typeof window !== 'undefined') {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (err) {
      console.error('Error loading Google AdSense unit:', err);
    }
  }
}
