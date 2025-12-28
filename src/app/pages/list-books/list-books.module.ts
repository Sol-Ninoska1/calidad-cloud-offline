import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ListBooksPageRoutingModule } from './list-books-routing.module';
import { ListBooksPage } from './list-books.page';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ListBooksPageRoutingModule,
    SharedModule
  ],
  declarations: [ListBooksPage]
})
export class ListBooksPageModule {}

