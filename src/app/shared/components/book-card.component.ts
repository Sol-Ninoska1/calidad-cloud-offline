import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-book-card',
  templateUrl: './book-card.component.html',
  styleUrls: ['./book-card.component.scss'],
  standalone: false,
})
export class BookCardComponent {
  @Input() book: any;
  imageError = false;

  onImageError(event: any) {
    this.imageError = true;
    if (event && event.target) {
      event.target.style.display = 'none';
    }
  }
}
