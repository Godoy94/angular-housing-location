import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a class="skip-link" href="#content">Ir para o conteúdo</a>
    <main>
      <header class="brand-name">
        <a routerLink="/" aria-label="Homes, ir para a listagem de imóveis">
          <img class="brand-logo" src="/assets/logo.svg" alt="" />
        </a>
      </header>
      <section class="content" id="content" tabindex="-1">
        <router-outlet />
      </section>
    </main>
  `,
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  readonly title = 'Homes';
}
