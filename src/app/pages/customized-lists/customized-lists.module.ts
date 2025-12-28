import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CustomizedListsPageRoutingModule } from './customized-lists-routing.module';
import { CustomizedListsPage } from './customized-lists.page';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CustomizedListsPageRoutingModule,
    SharedModule
  ],
  declarations: [CustomizedListsPage]
})
export class CustomizedListsPageModule {}
