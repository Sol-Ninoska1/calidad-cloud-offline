import { Component } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { BooksService } from '../../core/services/books.service';
import { Book } from '../../core/models/book.model';

@Component({
  selector: 'app-library',
  templateUrl: './library.page.html',
  styleUrls: ['./library.page.scss'],
  standalone: false,
})
export class LibraryPage implements ViewWillEnter {
  genreId!: string;
  genreName!: string;
  books: Book[] = [];
  page = 1;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private booksService: BooksService,
    private router: Router,
    private location: Location
  ) {}

  ionViewWillEnter() {
    this.genreId = this.route.snapshot.paramMap.get('genreId') ?? '';
    this.genreName = this.route.snapshot.queryParamMap.get('name') ?? '';
    this.page = 1;
    this.books = [];

    if (this.genreId) {
      this.loadBooks();
    }
  }

  loadBooks(event?: any) {
    if (!this.genreId || this.loading) {
      return;
    }

    this.loading = true;

    this.booksService.getBooksByGenre(this.genreId, this.page)
      .subscribe({
        next: (books) => {
          this.books = [...this.books, ...books];
          this.page++;
          this.loading = false;

          if (event?.target) {
            event.target.complete();
            if (books.length === 0) {
              event.target.disabled = true;
            }
          }
        },
        error: () => {
          this.loading = false;
          if (event?.target) {
            event.target.complete();
          }
        }
      });
  }

  openDetail(book: Book) {
    this.router.navigate(
      ['tabs/book-detail', book.key],
      { state: { book } }
    );
  }

  goBack() {
    this.location.back();
  }
}
