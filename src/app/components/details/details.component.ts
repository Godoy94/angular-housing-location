import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HousingLocation } from '../../interfaces/housingLocation';
import { HousingService } from '../../service/housing.service';

@Component({
  selector: 'app-details',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    @if (loading()) {
      <p role="status">Carregando imóvel…</p>
    } @else if (loadError()) {
      <section class="missing">
        <h1>Não foi possível carregar este imóvel</h1>
        <p>Atualize a página e tente novamente.</p>
        <a class="back-link" routerLink="/">Voltar para a listagem</a>
      </section>
    } @else if (housingLocation(); as location) {
      <article class="listing-detail">
        <a class="back-link" routerLink="/">Voltar para a listagem</a>
        <img
          class="listing-photo"
          [src]="location.photo"
          [alt]="'Fachada de ' + location.name"
        />
        <section class="listing-description">
          <h1 class="listing-heading">{{ location.name }}</h1>
          <p class="listing-location">{{ location.city }}, {{ location.state }}</p>
        </section>
        <section class="listing-features" aria-labelledby="about-heading">
          <h2 class="section-heading" id="about-heading">Sobre este imóvel</h2>
          <ul>
            <li>
              {{ location.availableUnits }}
              {{ location.availableUnits === 1 ? 'unidade disponível' : 'unidades disponíveis' }}
            </li>
            <li>Wi-Fi: {{ location.wifi ? 'Sim' : 'Não' }}</li>
            <li>Lavanderia: {{ location.laundry ? 'Sim' : 'Não' }}</li>
          </ul>
        </section>
        <section class="listing-apply" aria-labelledby="apply-heading">
          <h2 class="section-heading" id="apply-heading">Candidate-se para morar aqui</h2>
          @if (submitted()) {
            <p class="confirmation" role="status">
              Obrigado, {{ submittedName() }}! Sua candidatura para {{ location.name }} foi
              registrada localmente nesta demonstração (nenhum dado foi enviado a um servidor).
            </p>
          } @else {
            <form [formGroup]="applyForm" (ngSubmit)="submitApplication()" novalidate>
              <label for="first-name">Nome</label>
              <input
                id="first-name"
                type="text"
                formControlName="firstName"
                autocomplete="given-name"
                required
                [attr.aria-invalid]="fieldError('firstName') ? true : null"
                [attr.aria-describedby]="fieldError('firstName') ? 'first-name-error' : null"
              />
              @if (fieldError('firstName'); as error) {
                <p class="field-error" id="first-name-error">{{ error }}</p>
              }

              <label for="last-name">Sobrenome</label>
              <input
                id="last-name"
                type="text"
                formControlName="lastName"
                autocomplete="family-name"
                required
                [attr.aria-invalid]="fieldError('lastName') ? true : null"
                [attr.aria-describedby]="fieldError('lastName') ? 'last-name-error' : null"
              />
              @if (fieldError('lastName'); as error) {
                <p class="field-error" id="last-name-error">{{ error }}</p>
              }

              <label for="email">E-mail</label>
              <input
                id="email"
                type="email"
                formControlName="email"
                autocomplete="email"
                required
                [attr.aria-invalid]="fieldError('email') ? true : null"
                [attr.aria-describedby]="fieldError('email') ? 'email-error' : null"
              />
              @if (fieldError('email'); as error) {
                <p class="field-error" id="email-error">{{ error }}</p>
              }

              <button type="submit" class="primary">Enviar candidatura</button>
            </form>
          }
        </section>
      </article>
    } @else {
      <section class="missing">
        <h1>Imóvel não encontrado</h1>
        <p>Este anúncio não está disponível no catálogo.</p>
        <a class="back-link" routerLink="/">Voltar para a listagem</a>
      </section>
    }
  `,
  styleUrl: './details.component.css',
})
export class DetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly housingService = inject(HousingService);

  readonly housingLocation = signal<HousingLocation | undefined>(undefined);
  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly submitted = signal(false);
  readonly submittedName = signal('');
  private readonly attemptedSubmit = signal(false);

  readonly applyForm = new FormGroup({
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(80)],
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(80)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(120)],
    }),
  });

  constructor() {
    const housingLocationId = Number(this.route.snapshot.paramMap.get('id'));
    this.housingService
      .getHousingLocationById(housingLocationId)
      .then((location) => {
        this.housingLocation.set(location);
      })
      .catch(() => {
        this.loadError.set(true);
      })
      .finally(() => {
        this.loading.set(false);
      });
  }

  fieldError(name: 'firstName' | 'lastName' | 'email'): string | null {
    const control = this.applyForm.controls[name];
    if (control.valid || !(control.touched || this.attemptedSubmit())) {
      return null;
    }
    if (control.hasError('required')) {
      return name === 'email' ? 'Informe um endereço de e-mail.' : 'Informe seu nome.';
    }
    if (control.hasError('email')) {
      return 'Informe um e-mail válido.';
    }
    if (control.hasError('maxlength')) {
      return 'O valor informado é longo demais.';
    }
    return 'Verifique este campo.';
  }

  submitApplication(): void {
    this.attemptedSubmit.set(true);
    if (this.applyForm.invalid) {
      this.applyForm.markAllAsTouched();
      return;
    }

    const { firstName, lastName, email } = this.applyForm.getRawValue();
    this.housingService.submitApplication(firstName, lastName, email, this.housingLocation());
    this.submittedName.set(firstName);
    this.submitted.set(true);
  }
}
