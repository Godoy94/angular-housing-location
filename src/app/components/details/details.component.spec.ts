import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { HousingService } from '../../service/housing.service';
import { DetailsComponent } from './details.component';

describe('DetailsComponent', () => {
  let service: HousingService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DetailsComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '0' }) } },
        },
      ],
    }).compileComponents();

    service = TestBed.inject(HousingService);
    vi.spyOn(service, 'getHousingLocationById').mockResolvedValue({
      id: 0,
      name: 'Acme Fresh Start Housing',
      city: 'Chicago',
      state: 'IL',
      photo: '/assets/photo1.jpg',
      availableUnits: 4,
      wifi: true,
      laundry: true,
    });
  });

  it('deve renderizar os detalhes do imóvel e validar o formulário', async () => {
    const fixture = TestBed.createComponent(DetailsComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.housingLocation()?.name).toBe('Acme Fresh Start Housing');

    component.submitApplication();
    fixture.detectChanges();
    expect(component.submitted()).toBe(false);
    expect(component.fieldError('firstName')).toBe('Informe seu nome.');
    expect(component.fieldError('email')).toBe('Informe um endereço de e-mail.');
  });

  it('deve confirmar a candidatura quando o formulário é válido', async () => {
    const fixture = TestBed.createComponent(DetailsComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.applyForm.setValue({
      firstName: 'Gustavo',
      lastName: 'Godoy',
      email: 'gustavo@example.com',
    });
    component.submitApplication();
    fixture.detectChanges();

    expect(component.submitted()).toBe(true);
    expect(component.submittedName()).toBe('Gustavo');
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.confirmation')?.textContent).toContain('Obrigado, Gustavo');
  });
});
