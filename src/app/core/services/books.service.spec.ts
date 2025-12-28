import { TestBed } from '@angular/core/testing';
import { BooksService } from './books.service';
import { OfflineDatabaseService } from './storage/offline-database.service';
import { BooksHttpService } from './http/books-http.service';
import { BooksLocalService } from './storage/books-local.service';
import { of } from 'rxjs';

describe('BooksService', () => {
  let service: BooksService;
  let offlineDbSpy: jasmine.SpyObj<OfflineDatabaseService>;
  let httpSpy: jasmine.SpyObj<BooksHttpService>;
  let localSpy: jasmine.SpyObj<BooksLocalService>;

  beforeEach(() => {
    offlineDbSpy = jasmine.createSpyObj('OfflineDatabaseService', ['offlineMode$'], { offlineMode$: of(false) });
    httpSpy = jasmine.createSpyObj('BooksHttpService', ['getBooksByGenre']);
    localSpy = jasmine.createSpyObj('BooksLocalService', ['getBooksByGenre']);

    TestBed.configureTestingModule({
      providers: [
        BooksService,
        { provide: OfflineDatabaseService, useValue: offlineDbSpy },
        { provide: BooksHttpService, useValue: httpSpy },
        { provide: BooksLocalService, useValue: localSpy }
      ]
    });
    service = TestBed.inject(BooksService);
  });

  it('debe consumir BooksHttpService cuando offlineMode$ es false', (done) => {
    httpSpy.getBooksByGenre.and.returnValue(of([{ key: '1', title: 'Libro', authors: [] }]));
    service.getBooksByGenre('fantasy', 1).subscribe(books => {
      expect(httpSpy.getBooksByGenre).toHaveBeenCalled();
      expect(localSpy.getBooksByGenre).not.toHaveBeenCalled();
      expect(books.length).toBe(1);
      done();
    });
  });

  it('debe consumir BooksLocalService cuando offlineMode$ es true', (done) => {
    offlineDbSpy.offlineMode$ = of(true);
    localSpy.getBooksByGenre.and.returnValue(Promise.resolve([{ key: '2', title: 'Offline', authors: [] }]));
    // Re-crear el servicio para usar el nuevo offlineMode$
    service = new BooksService(offlineDbSpy, httpSpy, localSpy);
    service.getBooksByGenre('fantasy', 1).subscribe(async books => {
      const result = await books;
      expect(localSpy.getBooksByGenre).toHaveBeenCalled();
      expect(result.length).toBe(1);
      done();
    });
  });
});
