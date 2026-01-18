import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Network } from '@capacitor/network';
import { Capacitor } from '@capacitor/core';

@Injectable({
  providedIn: 'root'
})
export class OfflineDatabaseService implements OnDestroy {
  private offlineMode: boolean = false;
  private offlineModeSubject = new BehaviorSubject<boolean>(false);
  offlineMode$ = this.offlineModeSubject.asObservable();
  private networkListener: any;
  private pollingInterval: any;

  constructor() {
    this.initNetworkMonitoring();
  }

  async initNetworkMonitoring() {
    try {
      // Verificar estado inicial
      await this.checkNetworkStatus();

      this.networkListener = await Network.addListener('networkStatusChange', status => {
        const wasOffline = this.offlineMode;
        this.offlineMode = !status.connected;
        
        if (wasOffline !== this.offlineMode) {
          this.offlineModeSubject.next(this.offlineMode);
        }
      });

     
      if (Capacitor.getPlatform() === 'ios') {
        this.startPolling();
      }
    } catch (error) {
      console.error('Error al inicializar monitoreo de red:', error);
      this.offlineMode = true;
      this.offlineModeSubject.next(this.offlineMode);
    }
  }

  private async checkNetworkStatus(): Promise<void> {
    try {
      const status = await Network.getStatus();
      const newOfflineMode = !status.connected;
      
      if (this.offlineMode !== newOfflineMode) {
        this.offlineMode = newOfflineMode;
        this.offlineModeSubject.next(this.offlineMode);
      }
    } catch (error) {
      console.error('Error al verificar estado de red:', error);
      this.offlineMode = true;
      this.offlineModeSubject.next(this.offlineMode);
    }
  }

  private startPolling(): void {
    this.pollingInterval = setInterval(() => {
      this.checkNetworkStatus();
    }, 3000);
  }

  private stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  ngOnDestroy() {
    this.stopPolling();
    if (this.networkListener) {
      this.networkListener.remove();
    }
  }

  isOfflineMode(): boolean {
    return this.offlineMode;
  }

  async refreshNetworkStatus(): Promise<void> {
    await this.checkNetworkStatus();
  }
}
