import { Component, OnInit } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { Router } from '@angular/router';
import { BooksService } from '../../core/services/books.service';
import { Book } from '../../core/models/book.model';
import { Location } from '@angular/common';


@Component({
  selector: 'app-search',
  templateUrl: './search.page.html',
  styleUrls: ['./search.page.scss'],
  standalone: false,
})
export class SearchPage implements OnInit, ViewWillEnter {
  searchTerm = '';
  books: Book[] = [];
  page = 1;
  loading = false;
  error: string | null = null;
  hasSearched = false;

  constructor(
    private booksService: BooksService,
    private router: Router,
    private location: Location
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    // Limpiar búsqueda al entrar
    if (this.hasSearched) {
      this.resetSearch();
    }
  }

  onSearch(event?: any) {
    const term = event?.target?.value || this.searchTerm;
    
    if (!term || term.trim().length === 0) {
      this.resetSearch();
      return;
    }

    // Validar que el término tenga al menos 2 caracteres
    if (term.trim().length < 2) {
      this.error = 'Por favor, ingresa al menos 2 caracteres para buscar.';
      return;
    }

    this.searchTerm = term.trim();
    this.page = 1;
    this.books = [];
    this.error = null;
    this.hasSearched = true;
    this.performSearch();
  }

  performSearch() {
    if (!this.searchTerm || this.searchTerm.trim().length < 2) {
      return;
    }

    this.loading = true;
    this.error = null;

    this.booksService.searchBooks(this.searchTerm, this.page)
      .subscribe({
        next: (books) => {
          this.books = [...this.books, ...books];
          this.loading = false;
        },
        error: () => {
          this.error = 'Error al buscar libros. Por favor, intenta nuevamente.';
          this.loading = false;
        }
      });
  }

  loadMore(event: any) {
    this.page++;
    this.performSearch();
    setTimeout(() => {
      event.target.complete();
      if (this.books.length === 0) {
        event.target.disabled = true;
      }
    }, 500);
  }

  resetSearch() {
    this.searchTerm = '';
    this.books = [];
    this.page = 1;
    this.error = null;
    this.hasSearched = false;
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

