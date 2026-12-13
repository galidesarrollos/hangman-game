import { AppWeb } from '@capacitor/app/dist/esm/web';
import { IosUpdateService } from './ios-update.service';

describe('IosUpdateService', () => {
  const bundleId = 'io.ahorcado.juego';
  const service = new IosUpdateService();
  let request: jasmine.Spy;

  function storeRelease(version: string, minimumOsVersion = '15.0', id = bundleId): void {
    request.and.resolveTo(new Response(JSON.stringify({ results: [{ bundleId: id, version, minimumOsVersion }] }), {
      headers: { 'Content-Type': 'application/json' }
    }));
  }

  beforeEach(() => {
    spyOn(AppWeb.prototype, 'getInfo').and.resolveTo({ id: bundleId, version: '2.0.9', name: 'Juego de ahorcado', build: '24' });
    spyOnProperty(navigator, 'language').and.returnValue('es-ES');
    spyOnProperty(navigator, 'userAgent').and.returnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)');
    request = spyOn(window, 'fetch');
  });

  it('looks up the App Store listing and compares version components numerically', async () => {
    storeRelease('2.0.10', '17.4.0');

    expect(await service.isUpdateAvailable()).toBeTrue();
    const url = new URL(request.calls.mostRecent().args[0]);
    expect(url.origin + url.pathname).toBe('https://itunes.apple.com/lookup');
    expect(url.searchParams.get('id')).toBe('6832989586');
    expect(url.searchParams.get('country')).toBe('ES');
  });

  for (const version of ['2.0.9', '2.0.8', 'pendiente']) {
    it(`allows the installed app when the store reports ${version}`, async () => {
      storeRelease(version);

      expect(await service.isUpdateAvailable()).toBeFalse();
    });
  }

  it('allows the installed app when the new release requires a later iOS version', async () => {
    storeRelease('2.0.10', '17.4.1');

    expect(await service.isUpdateAvailable()).toBeFalse();
  });

  it('ignores a listing for a different bundle', async () => {
    storeRelease('2.0.10', '15.0', 'io.other.app');

    expect(await service.isUpdateAvailable()).toBeFalse();
  });

  it('allows the installed app when the App Store cannot be reached', async () => {
    spyOn(console, 'warn');
    request.and.rejectWith(new Error('Offline'));

    expect(await service.isUpdateAvailable()).toBeFalse();
  });
});
