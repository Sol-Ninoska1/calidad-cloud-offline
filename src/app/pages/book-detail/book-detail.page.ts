import { Component, OnInit } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { Book } from '../../core/models/book.model';
import { SqliteService } from '../../core/services/storage/sqlite.service';
import { BooksService } from '../../core/services/books.service';
import { CustomList } from '../../core/models/custom-list.model';
import { Location } from '@angular/common';

@Component({
  selector: 'app-book-detail',
  templateUrl: './book-detail.page.html',
  styleUrls: ['./book-detail.page.scss'],
  standalone: false,
})
export class BookDetailPage implements OnInit, ViewWillEnter {
  book: Book | null = null;
  lists: CustomList[] = [];
  selectedListId: number | null = null;
  adding = false;
  loading = false;
  successMsg = '';
  errorMsg = '';
  imageError = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private sqliteService: SqliteService,
    private booksService: BooksService,
    private location: Location
  ) {
    // Intentar obtener el libro desde el estado de navegación
    const nav = this.router.getCurrentNavigation();
    if (nav?.extras?.state?.['book']) {
      this.book = nav.extras.state['book'];
    }
  }

  async ngOnInit() {
    await this.loadLists();
    
    // Si no hay libro desde el estado, intentar obtenerlo del parámetro de ruta
    if (!this.book) {
      const key = this.route.snapshot.paramMap.get('id');
      if (key) {
        await this.loadBookDetail(key);
      }
    }
  }

  ionViewWillEnter() {
    this.loadLists();
  }

  async loadBookDetail(key: string) {
    this.loading = true;
    this.errorMsg = '';
    
    this.booksService.getBookDetail(key).subscribe({
      next: (book) => {
        this.book = book;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Error al cargar los detalles del libro.';
        this.loading = false;
      }
    });
  }

  async loadLists() {
    this.lists = await this.sqliteService.getLists();
  }
    
  async addToList() {
    this.successMsg = '';
    this.errorMsg = '';
    if (!this.selectedListId || !this.book) return;
    
    this.adding = true;
    
    // Guardar el libro en la base de datos local primero
    await this.sqliteService.addBook(this.book);
    
    // Agregar a la lista
    const added = await this.sqliteService.addBookToList(this.selectedListId, this.book.key);
    
    if (added) {
      this.successMsg = 'Libro añadido a la lista.';
      this.selectedListId = null;
    } else {
      this.errorMsg = 'El libro ya está en la lista.';
    }
    
    this.adding = false;
  }

  getCoverUrl(): string | null {
    if (!this.book?.coverId) return null;
    return `https://covers.openlibrary.org/b/id/${this.book.coverId}-L.jpg`;
  }

  onImageError(event: any) {
    this.imageError = true;
    if (event && event.target) {
      event.target.style.display = 'none';
    }
  }

  goBack() {
    this.location.back();
  }
}
