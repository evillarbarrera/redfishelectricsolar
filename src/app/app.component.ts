import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigationComponent } from './components/navigation/navigation.component';
import { FooterComponent } from './components/footer/footer.component';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { AnalyticsService } from './services/analytics.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavigationComponent, FooterComponent, TranslateModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'redfish-web';
  constructor(
    private translate: TranslateService,
    private analyticsService: AnalyticsService
  ) {
    this.translate.setDefaultLang('en');
    this.translate.use('en');
    this.analyticsService.init();
  }
}
