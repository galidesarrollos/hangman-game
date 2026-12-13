import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Platform } from '@ionic/angular';
import { AdmobService } from './services/admob.service';
import { IosUpdateService } from './services/ios-update.service';
import { WebAdsService } from './services/web-ads.service';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent {
  private readonly platform = inject(Platform);
  private readonly admobService = inject(AdmobService);
  private readonly iosUpdate = inject(IosUpdateService);
  private readonly webAds = inject(WebAdsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isIos = Capacitor.getPlatform() === 'ios';
  private checkingForUpdate = false;
  readonly storeUrl = this.iosUpdate.storeUrl;
  readonly gameReady = signal(!this.isIos);
  readonly updateRequired = signal(false);

  constructor() {
    this.initializeApp();
  }

  async initializeApp() {
    await this.platform.ready();
    if (this.destroyRef.destroyed) return;
    this.webAds.initialize();

    if (this.platform.is('hybrid') && this.platform.is('android')) {
      try {
        await SystemBars.setStyle({ bar: SystemBarType.StatusBar, style: SystemBarsStyle.Dark });
      } catch (err) {
        console.error('Error al configurar la barra de estado:', err);
      }
    }

    if (this.isIos) {
      try {
        await StatusBar.setStyle({ style: Style.Dark });
      } catch (err) {
        console.warn('No se ha podido configurar la barra de estado de iOS:', err);
      }

      await this.checkIosUpdate();
      if (this.updateRequired() || this.destroyRef.destroyed) return;
      this.gameReady.set(true);
      void this.watchIosUpdates();
    }

    try {
      await this.admobService.initialize();
    } catch (err) {
      console.error('Error al inicializar AdMob:', err);
    }
  }

  private async watchIosUpdates(): Promise<void> {
    try {
      const listener = await App.addListener('resume', () => { void this.checkIosUpdate(); });
      if (this.destroyRef.destroyed) await listener.remove();
      else this.destroyRef.onDestroy(() => { void listener.remove(); });
    } catch (error) {
      console.warn('No se pudo escuchar la vuelta a la app de iOS:', error);
    }
  }

  private async checkIosUpdate(): Promise<void> {
    if (this.checkingForUpdate || this.updateRequired() || this.destroyRef.destroyed) return;
    this.checkingForUpdate = true;
    try {
      if (!await this.iosUpdate.isUpdateAvailable() || this.destroyRef.destroyed) return;
      this.updateRequired.set(true);
      void this.admobService.hideBannerForNativeAd('ios-update').catch(error => {
        console.warn('No se pudo ocultar el banner durante la actualización:', error);
      });
    } finally {
      this.checkingForUpdate = false;
    }
  }
}
