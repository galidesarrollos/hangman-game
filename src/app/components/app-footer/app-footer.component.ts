import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WebAdsService } from '../../services/web-ads.service';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './app-footer.component.html',
  styleUrls: ['./app-footer.component.scss']
})
export class AppFooterComponent {
  readonly webAds = inject(WebAdsService);
  readonly isNative = Capacitor.isNativePlatform();
}
