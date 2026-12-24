import { Component, computed, inject, signal } from '@angular/core';
import { HousingLocation } from '../../interfaces/housingLocation';
import { HousingService } from '../../service/housing.service';
import { HousingLocationComponent } from '../housing-location/housing-location.component';

@Component({
  selector: 'app-home',
  imports: [HousingLocationComponent],
  template: `
    <section class="search" aria-labelledby="search-heading">
      <div class="search-intro">
        <h1 id="search-heading">Encontre um imóvel para morar</h1>
        <p>Busque por cidade, estado ou nome do condomínio e refine a lista por comodidades.</p>
      </div>
      <form (submit)="onSubmit($event)">
        <label class="search-label" for="location-search">Cidade, estado ou nome</label>
        <div class="search-row">
          <input
            id="location-search"
            type="search"
            name="query"
            placeholder="Ex.: Chicago, Oakland ou Hopeful"
            [value]="searchText()"
            (input)="onSearchInput($event)"
            autocomplete="off"
          />
          <button class="primary" type="submit">Buscar</button>
          <button
            class="secondary"
            type="button"
            (click)="clearFilters()"
            [disabled]="!hasActiveFilters()"
          >
            Limpar
          </button>
        </div>
        <fieldset class="filters">
          <legend>Comodidades e filtros</legend>
          <label class="filter-option">
            <input type="checkbox" [checked]="wifiOnly()" (change)="onWifiChange($event)" />
            Wi-Fi
          </label>
          <label class="filter-option">
            <input type="checkbox" [checked]="laundryOnly()" (change)="onLaundryChange($event)" />
            Lavanderia
          </label>
          <label class="filter-option">
            <input type="checkbox" [checked]="availableOnly()" (change)="onAvailableChange($event)" />
            Com unidades disponíveis
          </label>
          <label class="filter-option">
            <input type="checkbox" [checked]="favoritesOnly()" (change)="onFavoritesChange($event)" />
            Somente favoritos ({{ favoriteCount() }})
          </label>
        </fieldset>
      </form>
    </section>

    <p class="results-status" role="status" aria-live="polite" [class.is-error]="loadError()">
      @if (loading()) {
        Carregando imóveis…
      } @else if (loadError()) {
        Não foi possível carregar os imóveis. Atualize a página e tente novamente.
      } @else {
        Exibindo {{ filteredLocationList().length }} de {{ housingLocationList().length }} imóveis
      }
    </p>

    @if (!loading() && !loadError() && filteredLocationList().length > 0) {
      <section class="results" aria-label="Resultados de imóveis">
        @for (housingLocation of filteredLocationList(); track housingLocation.id) {
          <app-housing-location
            [housingLocation]="housingLocation"
            [isFavorite]="housingService.isFavorite(housingLocation.id)"
            (favoriteToggle)="housingService.toggleFavorite($event)"
          />
        }
      </section>
    }

    @if (!loading() && !loadError() && filteredLocationList().length === 0) {
      <section class="empty">
        <h2>Nenhum imóvel encontrado com esses filtros</h2>
        <p>Tente outra cidade ou limpe os filtros de comodidades para ver todos os anúncios.</p>
        <button class="primary" type="button" (click)="clearFilters()">Mostrar todos os imóveis</button>
      </section>
    }
  `,
  styleUrl: './home.component.css',
})
export class HomeComponent {
  protected readonly housingService = inject(HousingService);

  readonly housingLocationList = signal<HousingLocation[]>([]);
  readonly searchText = signal('');
  readonly wifiOnly = signal(false);
  readonly laundryOnly = signal(false);
  readonly availableOnly = signal(false);
  readonly favoritesOnly = signal(false);
  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly favoriteCount = computed(() => this.housingService.favoriteIds().length);

  readonly hasActiveFilters = computed(
    () =>
      this.searchText().length > 0 ||
      this.wifiOnly() ||
      this.laundryOnly() ||
      this.availableOnly() ||
      this.favoritesOnly(),
  );

  readonly filteredLocationList = computed(() =>
    this.housingService.filterLocations(this.housingLocationList(), {
      query: this.searchText(),
      wifiOnly: this.wifiOnly(),
      laundryOnly: this.laundryOnly(),
      availableOnly: this.availableOnly(),
      favoritesOnly: this.favoritesOnly(),
    }),
  );

  constructor() {
    this.loadLocations();
  }

  onSearchInput(event: Event): void {
    const value = event.target instanceof HTMLInputElement ? event.target.value : '';
    this.searchText.set(value);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
  }

  onWifiChange(event: Event): void {
    this.wifiOnly.set(this.isChecked(event));
  }

  onLaundryChange(event: Event): void {
    this.laundryOnly.set(this.isChecked(event));
  }

  onAvailableChange(event: Event): void {
    this.availableOnly.set(this.isChecked(event));
  }

  onFavoritesChange(event: Event): void {
    this.favoritesOnly.set(this.isChecked(event));
  }

  clearFilters(): void {
    this.searchText.set('');
    this.wifiOnly.set(false);
    this.laundryOnly.set(false);
    this.availableOnly.set(false);
    this.favoritesOnly.set(false);
  }

  private loadLocations(): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.housingService
      .getAllHousingLocations()
      .then((locations) => {
        this.housingLocationList.set(locations);
      })
      .catch(() => {
        this.loadError.set(true);
      })
      .finally(() => {
        this.loading.set(false);
      });
  }

  private isChecked(event: Event): boolean {
    return event.target instanceof HTMLInputElement && event.target.checked;
  }
}
