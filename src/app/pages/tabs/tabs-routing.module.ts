import { Routes, RouterModule } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'home',
        loadChildren: () => import('../home/home.module').then(m => m.HomePageModule)
      },
      {
        path: 'genres',
        loadChildren: () => import('../genres/genres.module').then(m => m.GenresPageModule)
      },
      {
        path: 'search',
        loadChildren: () => import('../search/search.module').then(m => m.SearchPageModule)
      },
      {
        path: 'book-detail/:id',
        loadChildren: () => import('../book-detail/book-detail.module').then(m => m.BookDetailPageModule)
      },
      {
        path: 'list-books/:id',
        loadChildren: () => import('../list-books/list-books.module').then(m => m.ListBooksPageModule)
      },
      {
        path: 'library/:genreId',
        loadChildren: () => import('../library/library.module').then( m => m.LibraryPageModule)
      },
      {
        path: 'customized-lists',
        loadChildren: () => import('../customized-lists/customized-lists.module').then( m => m.CustomizedListsPageModule)
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      }
    ]
  }
];

export const TabsPageRoutingModule = RouterModule.forChild(routes);
