import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { BookCardComponent } from './components/book-card.component';
import { StateMessageComponent } from './components/state-message.component';
import { OfflineBannerComponent } from './components/offline-banner.component';

@NgModule({
  declarations: [BookCardComponent, StateMessageComponent, OfflineBannerComponent],
  imports: [CommonModule, IonicModule],
  exports: [BookCardComponent, StateMessageComponent, OfflineBannerComponent]
})
export class SharedModule {}
