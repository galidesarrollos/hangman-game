import { Injectable } from '@angular/core';
import { App } from '@capacitor/app';
import { CapacitorHttp } from '@capacitor/core';
import links from '../config/platform-links.json';

interface AppStoreRelease {
  bundleId?: string;
  version?: string;
  minimumOsVersion?: string;
}

@Injectable({ providedIn: 'root' })
export class IosUpdateService {
  readonly storeUrl = links.ios;

  async isUpdateAvailable(): Promise<boolean> {
    try {
      const { id, version } = await App.getInfo();
      const storeId = new URL(this.storeUrl).pathname.match(/\/id(\d+)$/)?.[1];
      if (!storeId) return false;

      const country = navigator.language.match(/-([a-z]{2})$/i)?.[1] ?? 'ES';
      const { status, data } = await CapacitorHttp.get({
        url: 'https://itunes.apple.com/lookup',
        params: { id: storeId, country },
        headers: { 'Cache-Control': 'no-cache' },
        responseType: 'json',
        connectTimeout: 4000
      });
      if (status !== 200 || !Array.isArray(data?.results)) return false;

      const release = (data.results as AppStoreRelease[]).find(result => result?.bundleId === id);
      if (!release?.version || !release.minimumOsVersion) return false;

      // iPad may send a desktop user agent. The installed app requires at least iOS 15.
      const systemVersion = navigator.userAgent.match(/\b(?:iPhone )?OS (\d+(?:_\d+){0,2})\b/)?.[1].replace(/_/g, '.') ?? '15.0';
      const versionDifference = this.compareVersions(release.version, version);
      const systemDifference = this.compareVersions(systemVersion, release.minimumOsVersion);
      return versionDifference !== null && versionDifference > 0 && systemDifference !== null && systemDifference >= 0;
    } catch (error) {
      console.warn('No se pudo comprobar la actualización de la App Store:', error);
      return false;
    }
  }

  private compareVersions(first: string, second: string): number | null {
    const format = /^\d+(?:\.\d+){0,2}$/;
    if (!format.test(first) || !format.test(second)) return null;

    const firstParts = first.split('.').map(Number);
    const secondParts = second.split('.').map(Number);
    for (let index = 0; index < 3; index++) {
      const difference = (firstParts[index] ?? 0) - (secondParts[index] ?? 0);
      if (difference !== 0) return difference;
    }
    return 0;
  }
}
