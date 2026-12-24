import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HousingLocation } from '../../interfaces/housingLocation';
import { HousingService } from '../../service/housing.service';
import { HomeComponent } from './home.component';

const MOCK_LOCATIONS: HousingLocation[] = [
  {
    id: 0,
    name: 'Acme Fresh Start Housing',
    city: 'Chicago',
    state: 'IL',
    photo: '/assets/photo1.jpg',
    availableUnits: 4,
    wifi: true,
    laundry: true,
  },
  {
    id: 1,
    name: 'Sunny Loft',
    city: 'Oakland',
    state: 'CA',
    photo: '/assets/photo2.jpg',
    availableUnits: 0,
    wifi: false,
    laundry: false,
  },
];

describe('HomeComponent', () => {
  let service: HousingService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    service = TestBed.inject(HousingService);
    vi.spyOn(service, 'getAllHousingLocations').mockResolvedValue(MOCK_LOCATIONS);
  });

  it('deve carregar e exibir todos os imóveis', async () => {
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('app-housing-location')).toHaveLength(2);
    expect(compiled.querySelector('.results-status')?.textContent).toContain(
      'Exibindo 2 de 2 imóveis',
    );
  });

  it('deve filtrar por busca e limpar filtros corretamente', async () => {
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    fixture.componentInstance.searchText.set('Oakland');
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredLocationList()).toHaveLength(1);

    fixture.componentInstance.clearFilters();
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredLocationList()).toHaveLength(2);
    expect(fixture.componentInstance.hasActiveFilters()).toBe(false);
  });

  it('deve exibir estado vazio quando nenhum imóvel corresponde', async () => {
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    fixture.componentInstance.searchText.set('Cidade Inexistente');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty h2')?.textContent).toContain(
      'Nenhum imóvel encontrado',
    );
  });
});
