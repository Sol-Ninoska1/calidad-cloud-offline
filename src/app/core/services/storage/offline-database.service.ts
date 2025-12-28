import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Network } from '@capacitor/network';

@Injectable({
  providedIn: 'root'
})
export class OfflineDatabaseService implements OnDestroy {
  private offlineMode: boolean = false;
  private offlineModeSubject = new BehaviorSubject<boolean>(false);
  offlineMode$ = this.offlineModeSubject.asObservable();
  private networkListener: any;

  constructor() {
    this.initNetworkMonitoring();
  }

  async initNetworkMonitoring() {
    try {
      const status = await Network.getStatus();
      this.offlineMode = !status.connected;
      this.offlineModeSubject.next(this.offlineMode);

      this.networkListener = await Network.addListener('networkStatusChange', status => {
        this.offlineMode = !status.connected;
        this.offlineModeSubject.next(this.offlineMode);
      });
    } catch (error) {
      // Error al inicializar monitoreo de red, el modo offline se maneja automáticamente
    }
  }

  ngOnDestroy() {
    if (this.networkListener) {
      this.networkListener.remove();
    }
  }

  isOfflineMode(): boolean {
    return this.offlineMode;
  }
}
