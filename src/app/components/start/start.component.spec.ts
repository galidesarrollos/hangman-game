import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NativeAdFeed } from '@capacitor-community/admob';
import { IonicModule, IonRouterOutlet, ModalController, Platform } from '@ionic/angular';
import { AdmobService } from '../../services/admob.service';
import { AudioService } from '../../services/audio.service';
import { StatsService } from '../../services/stats.service';
import { StartComponent } from './start.component';

describe('StartComponent', () => {
  let fixture: ComponentFixture<StartComponent>;
  const router = jasmine.createSpyObj('Router', ['navigate']);
  const stats = jasmine.createSpyObj('StatsService', ['getStats', 'getTimeTrialAttempts', 'getTimeTrialResult', 'getTimeTrialRetriesUnlocked', 'unlockTimeTrialRetry']);
  const platform = jasmine.createSpyObj<Platform>('Platform', ['is']);
  const admob = jasmine.createSpyObj<AdmobService>('AdmobService', [
    'hideBannerForNativeAd', 'restoreBanner', 'showBannerBottomCenter', 'showRewardedVideo', 'initialize'
  ], { nonPersonalizedAds: true });

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    stats.getStats.and.returnValue({ gamesPlayed: 2, wins: 1, losses: 1, bestStreak: 1 });
    stats.getTimeTrialAttempts.and.returnValue(0);
    stats.getTimeTrialResult.and.returnValue(null);
    stats.getTimeTrialRetriesUnlocked.and.returnValue(0);
    stats.unlockTimeTrialRetry.and.returnValue(true);
    stats.unlockTimeTrialRetry.calls.reset();
    platform.is.and.returnValue(false);
    admob.showRewardedVideo.calls.reset();
    admob.hideBannerForNativeAd.calls.reset();
    admob.restoreBanner.calls.reset();
    admob.showBannerBottomCenter.calls.reset();
    admob.hideBannerForNativeAd.and.resolveTo();
    admob.restoreBanner.and.resolveTo();
    admob.initialize.and.resolveTo(true);
    await TestBed.configureTestingModule({
      imports: [StartComponent, IonicModule.forRoot()],
      providers: [
        { provide: Router, useValue: router },
        { provide: ModalController, useValue: {} },
        { provide: IonRouterOutlet, useValue: { nativeEl: document.createElement('div') } },
        { provide: AdmobService, useValue: admob },
        { provide: Platform, useValue: platform },
        { provide: AudioService, useValue: { getVolume: () => 1 } },
        { provide: StatsService, useValue: stats }
      ]
    }).overrideComponent(StartComponent, { set: { template: '' } }).compileComponents();

    fixture = TestBed.createComponent(StartComponent);
    fixture.detectChanges();
  });

  it('routes to theme selection', async () => {
    const component = fixture.componentInstance;
    await component.openThemeSelector();
    expect(router.navigate).toHaveBeenCalledWith(['/tematicas']);
  });

  it('suppresses banners on the native start screen without a banner fallback', async () => {
    platform.is.and.returnValue(true);

    await fixture.componentInstance.ionViewWillEnter();

    expect(admob.hideBannerForNativeAd).toHaveBeenCalledOnceWith('start-screen');
    expect(admob.showBannerBottomCenter).not.toHaveBeenCalled();

    await fixture.componentInstance.ionViewWillLeave();
    expect(admob.restoreBanner).toHaveBeenCalledOnceWith('start-screen');
  });

  it('requests a non-personalized native ad when required by AdMobService', async () => {
    platform.is.and.returnValue(true);
    fixture.destroy();
    fixture = TestBed.createComponent(StartComponent);
    const feed = jasmine.createSpyObj<NativeAdFeed>('NativeAdFeed', ['addListener', 'destroy']);
    const createFeed = spyOn(NativeAdFeed, 'create').and.resolveTo(feed);

    await fixture.componentInstance.ionViewWillEnter();

    expect(createFeed).toHaveBeenCalledOnceWith(jasmine.objectContaining({ feedId: 'start-screen', npa: true }));
    await fixture.componentInstance.ionViewWillLeave();
  });

  it('shows the time trial when no attempt has been used today', async () => {
    const component = fixture.componentInstance;
    await component.ionViewWillEnter();
    expect(component.timeTrialAvailable).toBeTrue();
    component.startTimeTrial();
    expect(router.navigate).toHaveBeenCalledWith(['/contrarreloj']);
  });

  it('disables the time trial after an attempt has been used', async () => {
    stats.getTimeTrialAttempts.and.returnValue(1);
    stats.getTimeTrialResult.and.returnValue('lost');

    await fixture.componentInstance.ionViewWillEnter();

    expect(fixture.componentInstance.timeTrialAvailable).toBeFalse();
    expect(fixture.componentInstance.timeTrialResult).toBe('lost');
  });

  it('lets the player use unlocked time trial retries from the start screen', async () => {
    stats.getTimeTrialAttempts.and.returnValue(1);
    stats.getTimeTrialResult.and.returnValue('lost');
    stats.getTimeTrialRetriesUnlocked.and.returnValue(1);

    await fixture.componentInstance.ionViewWillEnter();
    expect(fixture.componentInstance.timeTrialAvailable).toBeTrue();
    expect(fixture.componentInstance.timeTrialNeedsAd).toBeFalse();
    await fixture.componentInstance.startTimeTrial();
    expect(router.navigate).toHaveBeenCalledWith(['/contrarreloj']);
    expect(admob.showRewardedVideo).not.toHaveBeenCalled();
  });

  it('offers a rewarded ad for the next time trial retry from the start screen', async () => {
    stats.getTimeTrialAttempts.and.returnValue(1);
    stats.getTimeTrialResult.and.returnValue('lost');
    platform.is.and.returnValue(true);
    admob.showRewardedVideo.and.resolveTo(true);

    await fixture.componentInstance.ionViewWillEnter();
    expect(fixture.componentInstance.timeTrialNeedsAd).toBeTrue();
    await fixture.componentInstance.startTimeTrial();
    expect(admob.showRewardedVideo).toHaveBeenCalledTimes(1);
    expect(stats.unlockTimeTrialRetry).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/contrarreloj']);
  });

  it('requires another ad for the final retry from the start screen', async () => {
    stats.getTimeTrialAttempts.and.returnValue(2);
    stats.getTimeTrialResult.and.returnValue('lost');
    stats.getTimeTrialRetriesUnlocked.and.returnValue(1);
    platform.is.and.returnValue(true);
    admob.showRewardedVideo.and.resolveTo(true);

    await fixture.componentInstance.ionViewWillEnter();
    expect(fixture.componentInstance.timeTrialNeedsAd).toBeTrue();
    await fixture.componentInstance.startTimeTrial();
    expect(admob.showRewardedVideo).toHaveBeenCalledTimes(1);
    expect(stats.unlockTimeTrialRetry).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/contrarreloj']);
  });

  it('disables the time trial after all three attempts are used', async () => {
    stats.getTimeTrialAttempts.and.returnValue(3);
    stats.getTimeTrialResult.and.returnValue('lost');
    stats.getTimeTrialRetriesUnlocked.and.returnValue(2);

    await fixture.componentInstance.ionViewWillEnter();
    expect(fixture.componentInstance.timeTrialAvailable).toBeFalse();
  });
});
