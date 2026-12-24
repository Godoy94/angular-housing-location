import { TestBed } from '@angular/core/testing';
import { HousingLocation } from '../interfaces/housingLocation';
import { HousingService } from './housing.service';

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
    name: 'A113 Transitional Housing',
    city: 'Santa Monica',
    state: 'CA',
    photo: '/assets/photo2.jpg',
    availableUnits: 0,
    wifi: false,
    laundry: true,
  },
  {
    id: 2,
    name: 'Warm Beds Housing Support',
    city: 'Juneau',
    state: 'AK',
    photo: '/assets/photo3.jpg',
    availableUnits: 1,
    wifi: false,
    laundry: false,
  },
];

describe('HousingService', () => {
  let service: HousingService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(HousingService);
  });

  it('deve filtrar imóveis por cidade, estado ou nome', () => {
    const byCity = service.filterLocations(MOCK_LOCATIONS, {
      query: 'chicago',
      wifiOnly: false,
      laundryOnly: false,
      availableOnly: false,
    });
    expect(byCity).toHaveLength(1);
    expect(byCity[0].id).toBe(0);

    const byState = service.filterLocations(MOCK_LOCATIONS, {
      query: 'AK',
      wifiOnly: false,
      laundryOnly: false,
      availableOnly: false,
    });
    expect(byState).toHaveLength(1);
    expect(byState[0].id).toBe(2);
  });

  it('deve filtrar por comodidades (Wi-Fi, lavanderia e unidades disponíveis)', () => {
    expect(
      service.filterLocations(MOCK_LOCATIONS, {
        query: '',
        wifiOnly: true,
        laundryOnly: false,
        availableOnly: false,
      }),
    ).toHaveLength(1);

    expect(
      service.filterLocations(MOCK_LOCATIONS, {
        query: '',
        wifiOnly: false,
        laundryOnly: true,
        availableOnly: true,
      }),
    ).toHaveLength(1);

    expect(
      service.filterLocations(MOCK_LOCATIONS, {
        query: '',
        wifiOnly: false,
        laundryOnly: false,
        availableOnly: true,
      }),
    ).toHaveLength(2);
  });

  it('deve alternar favoritos e filtrar somente favoritos', () => {
    expect(service.isFavorite(2)).toBe(false);
    service.toggleFavorite(2);
    expect(service.isFavorite(2)).toBe(true);

    const favorites = service.filterLocations(MOCK_LOCATIONS, {
      query: '',
      wifiOnly: false,
      laundryOnly: false,
      availableOnly: false,
      favoritesOnly: true,
    });
    expect(favorites.map((item) => item.id)).toEqual([2]);

    service.toggleFavorite(2);
    expect(service.isFavorite(2)).toBe(false);
  });

  it('deve carregar imóveis do formato { locations: [...] } do JSON estático', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ locations: MOCK_LOCATIONS }),
    } as Response);

    const list = await service.getAllHousingLocations();
    expect(list).toHaveLength(3);
    expect(list[0].name).toBe('Acme Fresh Start Housing');
    fetchSpy.mockRestore();
  });

  it('deve registrar candidatura no signal e persistir em localStorage', () => {
    const app = service.submitApplication('Gustavo', 'Godoy', 'gustavo@example.com', {
      id: 0,
      name: 'Acme Fresh Start Housing',
    });

    expect(app.firstName).toBe('Gustavo');
    expect(service.applications()).toHaveLength(1);
    expect(localStorage.getItem('homes:applications:v1')).toContain('gustavo@example.com');
  });
});
