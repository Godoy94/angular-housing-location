# Homes — Busca de Imóveis em Angular 22

Aplicação responsiva para buscar imóveis para alugar, filtrar por comodidades, salvar favoritos e enviar candidaturas, modernizada para **Angular 22.3.4** com componentes standalone, **Signals**, rotas lazy, **Vitest** e CI no GitHub Actions.

![Captura de tela do Homes](docs/screenshot.png)

## Funcionalidades

- **Catálogo de imóveis estático**: 10 imóveis com fotos, localização, unidades disponíveis, Wi-Fi e lavanderia (sem necessidade de backend externo).
- **Busca reativa e filtros combinados**: busca instantânea por cidade, estado ou nome do imóvel, além de filtros por Wi-Fi, lavanderia, unidades disponíveis e somente favoritos.
- **Favoritos persistidos**: marque imóveis como favoritos com persistência automática em `localStorage`.
- **Detalhes e formulário de candidatura**: página de detalhes com `ReactiveFormsModule`, validação acessível (`aria-invalid` / `aria-describedby`) e registro local da candidatura.
- **Rotas lazy e fallback 404**: carregamento sob demanda das páginas e tratamento de rotas inexistentes.

## Stack

- **Angular 22.3.4** (standalone components, Signals, `@if`/`@for`, `inject()`, lazy routes)
- **TypeScript 6** (modo estrito) e **CSS**
- **Vitest 5** + **jsdom** via `@angular/build:unit-test`
- **ESLint 10** + **angular-eslint 22**
- **GitHub Actions** (Node 22)

## Estrutura de pastas

```text
.
├── src/
│   ├── app/
│   │   ├── components/        # Home, Details, HousingLocation e NotFound
│   │   ├── interfaces/        # Tipagem de HousingLocation
│   │   ├── routes/            # Rotas com lazy loading
│   │   └── service/           # HousingService (busca, filtros, favoritos e candidaturas)
│   └── assets/                # JSON de imóveis e ícones SVG
├── docs/screenshot.png        # Captura de tela da aplicação
├── vercel.json                # Configuração de deploy estático SPA
└── .github/workflows/ci.yml   # Pipeline de CI (lint, test, build)
```

## Como executar

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm start

# Rodar o linter
npm run lint

# Rodar os testes unitários
npm test

# Gerar build de produção
npm run build
```
