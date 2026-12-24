import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HousingLocation } from '../../interfaces/housingLocation';

@Component({
  selector: 'app-housing-location',
  imports: [RouterLink],
  template: `
    <article class="listing">
      <div class="listing-media">
        <img
          class="listing-photo"
          [src]="housingLocation().photo"
          [alt]="'Fachada de ' + housingLocation().name"
        />
        <button
          type="button"
          class="favorite-btn"
          [class.is-favorite]="isFavorite()"
          [attr.aria-pressed]="isFavorite()"
          [attr.aria-label]="
            (isFavorite() ? 'Remover dos favoritos: ' : 'Salvar nos favoritos: ') +
            housingLocation().name
          "
          (click)="favoriteToggle.emit(housingLocation().id)"
        >
          {{ isFavorite() ? '★ Favorito' : '☆ Favoritar' }}
        </button>
      </div>
      <h2 class="listing-heading">{{ housingLocation().name }}</h2>
      <p class="listing-location">{{ housingLocation().city }}, {{ housingLocation().state }}</p>
      <ul class="amenities">
        <li>
          {{ housingLocation().availableUnits }}
          {{ housingLocation().availableUnits === 1 ? 'unidade disponível' : 'unidades disponíveis' }}
        </li>
        <li [class.is-missing]="!housingLocation().wifi">
          {{ housingLocation().wifi ? 'Wi-Fi' : 'Sem Wi-Fi' }}
        </li>
        <li [class.is-missing]="!housingLocation().laundry">
          {{ housingLocation().laundry ? 'Lavanderia' : 'Sem lavanderia' }}
        </li>
      </ul>
      <a class="listing-link" [routerLink]="['/details', housingLocation().id]">
        Ver detalhes<span class="visually-hidden"> de {{ housingLocation().name }}</span>
      </a>
    </article>
  `,
  styleUrl: './housing-location.component.css',
})
export class HousingLocationComponent {
  readonly housingLocation = input.required<HousingLocation>();
  readonly isFavorite = input<boolean>(false);
  readonly favoriteToggle = output<number>();
}
