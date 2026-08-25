import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly measurementId = 'G-LX3X71N5CK';
  private initialized = false;

  constructor(private router: Router) {}

  init(): void {
    if (this.initialized) {
      return;
    }

    this.initialized = true;

    this.trackPageView(window.location.pathname + window.location.search);

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.trackPageView(event.urlAfterRedirects);
      });
  }

  private trackPageView(pagePath: string): void {
    if (typeof window.gtag !== 'function') {
      return;
    }

    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_location: window.location.href,
      send_to: this.measurementId
    });
  }

  /**
   * Triggers a Google Ads conversion event.
   * @param sendTo Format: 'AW-CONVERSION_ID/CONVERSION_LABEL'
   * @param value Optional transaction value
   * @param currency Optional currency code (default: USD)
   */
  trackAdsConversion(sendTo: string, value?: number, currency: string = 'USD'): void {
    if (typeof window.gtag !== 'function') {
      return;
    }

    const payload: Record<string, unknown> = {
      send_to: sendTo
    };

    if (value !== undefined) {
      payload['value'] = value;
      payload['currency'] = currency;
    }

    window.gtag('event', 'conversion', payload);
  }

  /**
   * Tracks a custom Google Analytics / Ads event.
   */
  trackEvent(eventName: string, params: Record<string, unknown> = {}): void {
    if (typeof window.gtag !== 'function') {
      return;
    }

    window.gtag('event', eventName, params);
  }
}

