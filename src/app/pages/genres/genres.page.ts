import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { GENRES } from '../../core/constants/genres';
import { Genre } from '../../core/models/genere.model';
import { Location } from '@angular/common';

@Component({
  selector: 'app-genres',
  templateUrl: './genres.page.html',
  styleUrls: ['./genres.page.scss'],
  standalone: false,
})
export class GenresPage {

  genres: Genre[] = GENRES;

  constructor(private router: Router,
    private location: Location
  ) {}

  openGenre(genre: Genre) {
    this.router.navigate(
      ['/tabs/library', genre.id],
      {
        queryParams: {
          name: genre.name
        }
      }
    );
  }
  
  goBack() {
    this.location.back();
  }
}
