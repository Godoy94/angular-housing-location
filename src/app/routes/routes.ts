import { Routes } from '@angular/router';

const routeConfig: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../components/home/home.component').then((m) => m.HomeComponent),
    title: 'Homes — Imóveis para Alugar',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('../components/details/details.component').then((m) => m.DetailsComponent),
    title: 'Detalhes do imóvel — Homes',
  },
  {
    path: '**',
    loadComponent: () =>
      import('../components/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: 'Página não encontrada — Homes',
  },
];

export default routeConfig;
