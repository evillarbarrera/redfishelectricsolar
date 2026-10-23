import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-thank-you',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterLink],
  templateUrl: './thank-you.component.html',
  styleUrl: './thank-you.component.scss'
})
export class ThankYouComponent implements OnInit, OnDestroy {
  source: 'contact' | 'quote' = 'contact';
  countdown = 10;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private analyticsService: AnalyticsService
  ) {}

  ngOnInit(): void {
    this.source = (this.route.snapshot.queryParamMap.get('source') as 'contact' | 'quote') ?? 'contact';

    // Fire conversion only in the contact component on successful submit to prevent double counting
    // this.analyticsService.trackAdsConversion('AW-18114871595/xfPjCOL96eccEKuC7L1D');

    // Auto-redirect countdown
    this.timer = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        this.clearTimer();
        this.router.navigate(['/']);
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  cancelRedirect(): void {
    this.clearTimer();
    this.countdown = 0;
  }
}
