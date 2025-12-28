import { Component, OnInit } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { SqliteService } from '../../core/services/storage/sqlite.service';
import { CustomList } from '../../core/models/custom-list.model';
import { Location } from '@angular/common';

@Component({
  selector: 'app-customized-lists',
  templateUrl: './customized-lists.page.html',
  styleUrls: ['./customized-lists.page.scss'],
  standalone: false,
})
export class CustomizedListsPage implements OnInit {
  lists: CustomList[] = [];
  newListName = '';
  errorMsg = '';
  loading = false;
  editingId: number | null = null;
  editingName = '';

  constructor(
    private sqliteService: SqliteService,
    private router: Router,
    private alertController: AlertController,
    private location: Location
  ) {}

  ngOnInit() {
    this.loadLists();
  }

  ionViewWillEnter() {
    this.loadLists();
  }

  async loadLists() {
    this.loading = true;
    this.errorMsg = '';
    try {
      this.lists = await this.sqliteService.getLists();
    } catch (error) {
      this.errorMsg = 'Error al cargar las listas.';
      this.lists = [];
    } finally {
      this.loading = false;
    }
  }

  async addList() {
    this.errorMsg = '';
    const trimmedName = this.newListName.trim();
    
    if (!trimmedName || trimmedName.length === 0) {
      this.errorMsg = 'El nombre de la lista no puede estar vacío.';
      return;
    }

    // Verificar límite antes de intentar agregar
    const currentLists = await this.sqliteService.getLists();
    if (currentLists.length >= 3) {
      this.errorMsg = 'Se ha alcanzado el máximo de 3 listas personalizadas.';
      return;
    }

    const success = await this.sqliteService.addList(this.newListName);
    if (!success) {
      // Si falló, verificar nuevamente cuál fue la razón
      const listsAfter = await this.sqliteService.getLists();
      if (listsAfter.length >= 3) {
        this.errorMsg = 'Se ha alcanzado el máximo de 3 listas personalizadas.';
      } else {
        // Verificar si el nombre ya existe (case-insensitive)
        const nameExists = listsAfter.some(l => l.name.toLowerCase() === trimmedName.toLowerCase());
        if (nameExists) {
          this.errorMsg = 'Ya existe una lista con ese nombre.';
        } else {
          this.errorMsg = 'Error al crear la lista. Inténtalo de nuevo.';
        }
      }
      return;
    }
    
    this.newListName = '';
    this.errorMsg = '';
    await this.loadLists();
  }

  async deleteList(id: number) {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: '¿Estás seguro de que deseas eliminar esta lista?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.sqliteService.deleteList(id);
            this.loadLists();
          }
        }
      ]
    });

    await alert.present();
  }

  startEditing(list: CustomList) {
    this.editingId = list.id;
    this.editingName = list.name;
  }

  cancelEditing() {
    this.editingId = null;
    this.editingName = '';
  }

  async saveEditing(id: number) {
    if (!this.editingName || this.editingName.trim().length === 0) {
      this.errorMsg = 'El nombre de la lista no puede estar vacío.';
      return;
    }

    const success = await this.sqliteService.updateListName(id, this.editingName);
    if (!success) {
      this.errorMsg = 'Ya existe una lista con ese nombre.';
      return;
    }

    this.cancelEditing();
    this.loadLists();
  }

  viewListBooks(listId: number) {
    this.router.navigate(['tabs/list-books', listId]);
  }
  goBack() {
    this.location.back();
  }
}
