import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="missing">
      <h1>Página não encontrada</h1>
      <p>O endereço acessado não corresponde a nenhuma página desta aplicação.</p>
      <a routerLink="/">Voltar para a listagem</a>
    </section>
  `,
  styleUrl: './not-found.component.css',
})
export class NotFoundComponent {}
