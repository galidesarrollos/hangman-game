import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Capacitor } from '@capacitor/core';
import { APP_ROUTES } from './app-routing.module';
import { StartComponent } from './components/start/start.component';
import { WebHomeComponent } from './components/web-home/web-home.component';

@Component({ selector: 'app-native-start-stub', standalone: true, template: '<p>Inicio móvil</p>' })
class NativeStartStubComponent {}

describe('Platform home routing', () => {
  beforeEach(() => {
    const routes = APP_ROUTES.map(route => route.component === StartComponent
      ? { ...route, component: NativeStartStubComponent } : route);
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('uses the web home in a browser, including mobile browsers', async () => {
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(false);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', WebHomeComponent);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Una palabra oculta');
    expect(harness.routeNativeElement?.querySelector('a[href*="id6832989586"]')).not.toBeNull();
    expect(harness.routeNativeElement?.querySelector('a[href*="play.google.com"]')).not.toBeNull();
  });

  it('keeps the existing native home for Capacitor apps', async () => {
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', NativeStartStubComponent);
    expect(harness.routeNativeElement?.textContent).toContain('Inicio móvil');
  });

  it('shows an error page instead of redirecting unknown routes to the home page', async () => {
    const harness = await RouterTestingHarness.create('/no-existe');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('No encontramos');
  });
});
