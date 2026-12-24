import { Injectable, signal } from '@angular/core';
import { HousingLocation } from '../interfaces/housingLocation';

export interface HousingFilter {
  query: string;
  wifiOnly: boolean;
  laundryOnly: boolean;
  availableOnly: boolean;
  favoritesOnly?: boolean;
}

export interface HousingApplication {
  housingId: number;
  housingName: string;
  firstName: string;
  lastName: string;
  email: string;
  submittedAt: string;
}

const FAVORITES_STORAGE_KEY = 'homes:favorites:v1';
const APPLICATIONS_STORAGE_KEY = 'homes:applications:v1';

@Injectable({
  providedIn: 'root',
})
export class HousingService {
  // Static asset so the demo runs on Vercel without json-server.
  private readonly locationsUrl = '/assets/locations.json';
  private locationsRequest?: Promise<HousingLocation[]>;

  readonly favoriteIds = signal<number[]>(this.readFavorites());
  readonly applications = signal<HousingApplication[]>(this.readApplications());

  getAllHousingLocations(): Promise<HousingLocation[]> {
    if (!this.locationsRequest) {
      this.locationsRequest = this.loadLocations();
    }
    return this.locationsRequest;
  }

  async getHousingLocationById(id: number): Promise<HousingLocation | undefined> {
    if (!Number.isFinite(id)) {
      return undefined;
    }
    const locations = await this.getAllHousingLocations();
    return locations.find((location) => location.id === id);
  }

  filterLocations(locations: HousingLocation[], criteria: HousingFilter): HousingLocation[] {
    const query = criteria.query.trim().toLowerCase();
    const favorites = new Set(this.favoriteIds());

    return locations.filter((location) => {
      const matchesQuery =
        query.length === 0 ||
        location.name.toLowerCase().includes(query) ||
        location.city.toLowerCase().includes(query) ||
        location.state.toLowerCase().includes(query);
      const matchesWifi = !criteria.wifiOnly || location.wifi;
      const matchesLaundry = !criteria.laundryOnly || location.laundry;
      const matchesAvailable = !criteria.availableOnly || location.availableUnits > 0;
      const matchesFavorite = !criteria.favoritesOnly || favorites.has(location.id);

      return matchesQuery && matchesWifi && matchesLaundry && matchesAvailable && matchesFavorite;
    });
  }

  isFavorite(id: number): boolean {
    return this.favoriteIds().includes(id);
  }

  toggleFavorite(id: number): void {
    const current = this.favoriteIds();
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    this.favoriteIds.set(next);
    this.persist(FAVORITES_STORAGE_KEY, next);
  }

  submitApplication(
    firstName: string,
    lastName: string,
    email: string,
    housing?: Pick<HousingLocation, 'id' | 'name'>,
  ): HousingApplication {
    const application: HousingApplication = {
      housingId: housing?.id ?? -1,
      housingName: housing?.name ?? 'Imóvel',
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      submittedAt: new Date().toISOString(),
    };
    const next = [application, ...this.applications()];
    this.applications.set(next);
    this.persist(APPLICATIONS_STORAGE_KEY, next);
    return application;
  }

  private async loadLocations(): Promise<HousingLocation[]> {
    const response = await fetch(this.locationsUrl);
    if (!response.ok) {
      throw new Error(`Falha ao carregar imóveis (${response.status})`);
    }
    const data = (await response.json()) as HousingLocation[] | { locations?: HousingLocation[] };
    return Array.isArray(data) ? data : (data.locations ?? []);
  }

  private readFavorites(): number[] {
    try {
      const raw = globalThis.localStorage?.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === 'number') : [];
    } catch {
      return [];
    }
  }

  private readApplications(): HousingApplication[] {
    try {
      const raw = globalThis.localStorage?.getItem(APPLICATIONS_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as HousingApplication[]) : [];
    } catch {
      return [];
    }
  }

  private persist(key: string, value: unknown): void {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
}
