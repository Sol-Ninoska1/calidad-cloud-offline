import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CustomizedListsPage } from './customized-lists.page';

const routes: Routes = [
  {
    path: '',
    component: CustomizedListsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomizedListsPageRoutingModule {}
