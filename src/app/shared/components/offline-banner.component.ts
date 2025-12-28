import { Component, OnDestroy, OnInit } from '@angular/core';
import { OfflineDatabaseService } from '../../core/services/storage/offline-database.service';
import { Subscription } from 'rxjs';
import { cloudOffline } from 'ionicons/icons/index.js';

@Component({
  selector: 'app-offline-banner',
    templateUrl: './offline-banner.component.html',
    styleUrls: ['./offline-banner.component.scss'],
  standalone: false
})
export class OfflineBannerComponent implements OnInit, OnDestroy {
  isOffline = false;
  public cloudOfflineIcon = cloudOffline;
  private sub?: Subscription;

  constructor(private offlineDb: OfflineDatabaseService) {}

  ngOnInit() {
    this.sub = this.offlineDb.offlineMode$.subscribe(val => {
      this.isOffline = val;
      if (val) {
        document.body.classList.add('offline-mode-active');
      } else {
        document.body.classList.remove('offline-mode-active');
      }
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    document.body.classList.remove('offline-mode-active');
  }
}
