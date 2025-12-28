import { Injectable } from '@angular/core';
import { switchMap, tap, catchError } from 'rxjs/operators';
import { Observable, from } from 'rxjs';
import { Book } from '../models/book.model';
import { OfflineDatabaseService } from './storage/offline-database.service';
import { BooksHttpService } from './http/books-http.service';
import { BooksLocalService } from './storage/books-local.service';

@Injectable({
  providedIn: 'root'
})
export class BooksService {

  constructor(
    private offlineDatabaseService: OfflineDatabaseService,
    private booksHttpService: BooksHttpService,
    private booksLocalService: BooksLocalService
  ) {}

  getBooksByGenre(
    genreId: string,
    page: number,
    limit = 10
  ): Observable<Book[]> {
    const offset = (page - 1) * limit;

    return this.offlineDatabaseService.offlineMode$.pipe(
      switchMap(isOffline =>
        isOffline
          ? from(this.booksLocalService.getBooksByGenre(genreId, limit, offset))
          : this.booksHttpService.getBooksByGenre(genreId, page, limit).pipe(
              tap(async books => {
                await this.booksLocalService.saveBooks(books, genreId);
              }),
              catchError(() => {
                return from(this.booksLocalService.getBooksByGenre(genreId, limit, offset));
              })
            )
      )
    );
  }

  searchBooks(
    term: string,
    page: number,
    limit = 10
  ): Observable<Book[]> {
    const offset = (page - 1) * limit;

    return this.offlineDatabaseService.offlineMode$.pipe(
      switchMap(isOffline =>
        isOffline
          ? from(this.booksLocalService.searchBooks(term, limit, offset))
          : this.booksHttpService.searchBooks(term, page, limit).pipe(
              tap(async books => {
                // Guardar libros encontrados localmente (sin género específico)
                if (books && books.length > 0) {
                  await this.booksLocalService.saveBooks(books);
                }
              }),
              catchError(() => {
                return from(this.booksLocalService.searchBooks(term, limit, offset));
              })
            )
      )
    );
  }

  getBookDetail(key: string): Observable<Book | null> {
    return this.offlineDatabaseService.offlineMode$.pipe(
      switchMap(isOffline =>
        isOffline
          ? from(this.booksLocalService.getBookByKey(key))
          : this.booksHttpService.getBookDetail(key).pipe(
              tap(async book => {
                // Guardar libro en local
                if (book) {
                  await this.booksLocalService.saveBooks([book], book.genre || '');
                }
              }),
              catchError(() => {
                return from(this.booksLocalService.getBookByKey(key));
              })
            )
      )
    );
  }
}

