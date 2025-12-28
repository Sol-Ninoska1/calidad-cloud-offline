import { Component, OnInit } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { SqliteService } from '../../core/services/storage/sqlite.service';
import { Book } from '../../core/models/book.model';
import { CustomList } from '../../core/models/custom-list.model';
import { Location } from '@angular/common';

@Component({
  selector: 'app-list-books',
  templateUrl: './list-books.page.html',
  styleUrls: ['./list-books.page.scss'],
  standalone: false,
})
export class ListBooksPage implements OnInit, ViewWillEnter {
  listId!: number;
  list: CustomList | null = null;
  books: Book[] = [];
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sqliteService: SqliteService,
    private alertController: AlertController,
    private location: Location
  ) {}

  ngOnInit() {
    this.listId = +this.route.snapshot.paramMap.get('id')!;
    this.loadData();
  }

  ionViewWillEnter() {
    this.loadData();
  }

  async loadData() {
    this.loading = true;
    
    // Cargar información de la lista
    const lists = await this.sqliteService.getLists();
    this.list = lists.find(l => l.id === this.listId) || null;
    
    // Cargar libros de la lista
    this.books = await this.sqliteService.getBooksInList(this.listId);
    
    this.loading = false;
  }

  async removeBook(book: Book) {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Deseas eliminar "${book.title}" de esta lista?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.sqliteService.removeBookFromList(this.listId, book.key);
            this.loadData();
          }
        }
      ]
    });

    await alert.present();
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

