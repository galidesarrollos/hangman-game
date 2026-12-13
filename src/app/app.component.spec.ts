import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AppWeb } from '@capacitor/app/dist/esm/web';
import { Capacitor } from '@capacitor/core';
import { IonicModule, IonModal } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AdmobService } from './services/admob.service';
import { IosUpdateService } from './services/ios-update.service';

describe('AppComponent', () => {
  let platform: jasmine.Spy;
  let updates: jasmine.SpyObj<IosUpdateService>;
  let ads: jasmine.SpyObj<AdmobService>;

  beforeEach(async () => {
    platform = spyOn(Capacitor, 'getPlatform').and.returnValue('web');
    updates = jasmine.createSpyObj<IosUpdateService>('IosUpdateService', ['isUpdateAvailable'], {
      storeUrl: 'https://apps.apple.com/app/id6832989586'
    });
    ads = jasmine.createSpyObj<AdmobService>('AdmobService', ['initialize', 'hideBannerForNativeAd']);
    ads.initialize.and.resolveTo(true);
    ads.hideBannerForNativeAd.and.resolveTo();
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports: [IonicModule.forRoot()],
      providers: [
        { provide: IosUpdateService, useValue: updates },
        { provide: AdmobService, useValue: ads }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
    expect(app.gameReady()).toBeTrue();
    expect(updates.isUpdateAvailable).not.toHaveBeenCalled();
  });

  it('keeps the game and ads blocked when iOS confirms an update at launch', async () => {
    platform.and.returnValue('ios');
    spyOn(console, 'warn');
    updates.isUpdateAvailable.and.resolveTo(true);
    const fixture = TestBed.createComponent(AppComponent);

    expect(fixture.componentInstance.gameReady()).toBeFalse();
    await fixture.whenStable();

    expect(fixture.componentInstance.updateRequired()).toBeTrue();
    expect(fixture.componentInstance.gameReady()).toBeFalse();
    expect(ads.initialize).not.toHaveBeenCalled();

    fixture.detectChanges();
    const notice: IonModal = fixture.debugElement.query(By.directive(IonModal)).componentInstance;
    expect(notice.isOpen).toBeTrue();
    expect(notice.canDismiss).toBeFalse();
    expect(fixture.nativeElement.querySelector('ion-router-outlet')).toBeNull();
  });

  it('checks again when iOS resumes and hides the game if an update becomes available', async () => {
    platform.and.returnValue('ios');
    spyOn(console, 'warn');
    updates.isUpdateAvailable.and.resolveTo(false);
    let resume: () => void = () => undefined;
    spyOn(AppWeb.prototype, 'addListener').and.callFake(async (event, listener) => {
      expect(event).toBe('resume');
      resume = () => listener(null);
      return { remove: async () => undefined };
    });
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    expect(fixture.componentInstance.gameReady()).toBeTrue();
    expect(fixture.componentInstance.updateRequired()).toBeFalse();

    updates.isUpdateAvailable.and.resolveTo(true);
    resume();
    resume();
    await fixture.whenStable();

    expect(updates.isUpdateAvailable).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.updateRequired()).toBeTrue();
    expect(ads.hideBannerForNativeAd).toHaveBeenCalledOnceWith('ios-update');
  });
});
