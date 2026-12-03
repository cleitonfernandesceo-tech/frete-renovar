# Renovar Tech - Calculadora de Frete

App de frete standalone para cálculo de envio de equipamentos de áudio premium (JBL, Bose, Bang & Olufsen, Harman Kardon).

## Funcionalidades

- **Cálculo local** (sem servidor): tabela de frete motoboy até 20 km da loja (Belo Horizonte)
- **Busca de coordenadas real**: integração com BrasilAPI + Nominatim (OpenStreetMap)
- **Fallback inteligente**: estimativa por região do CEP quando APIs falham
- **Peso cobrável automático**: maior entre peso real, peso cúbico e mínimo (0,3 kg)
- **Modelos pré-cadastrados**: 22 modelos de caixas de som com dimensões reais
- **Zero custo de hospedagem**: site estático deployável no GitHub Pages, Cloudflare Pages ou Vercel

## Tabela de Frete (Motoboy - até 20 km)

| Distância | Coleta | Coleta + Entrega |
|-----------|--------|------------------|
| até 4 km  | R$ 25,00 | R$ 39,90 |
| até 10 km | R$ 30,00 | R$ 49,90 |
| até 14 km | R$ 40,00 | R$ 69,90 |
| até 16 km | R$ 50,00 | R$ 89,90 |
| até 20 km | R$ 60,00 | R$ 109,90 |

*Regra de ouro: sem CEP não há valor. Sem distância medida não há valor.*

## Desenvolvimento

```bash
# Instalar dependências
npm install

# Rodar testes
npm test

# Lint
npm run lint

# Servidor de desenvolvimento (porta 3000)
npm run dev

# Build para produção (pasta dist/)
npm run build

# Preview do build
npm run preview
```

## Deploy (Custo Zero)

### GitHub Pages
1. Push para repositório GitHub
2. Settings → Pages → Source: "Deploy from a branch" → `main` / `dist` folder
3. Acesse em `https://usuario.github.io/frete-renovar/`

### Cloudflare Pages
1. Conecte repositório no Cloudflare Pages
2. Build command: `npm run build`
3. Output directory: `dist`
4. Deploy automático a cada push

### Vercel
1. Import project no Vercel
2. Framework: Other
3. Build command: `npm run build`
4. Output directory: `dist`

## Estrutura

```
frete-renovar/
├── index.html          # Página principal (UI)
├── src/
│   ├── config.js       # Configurações, dimensões, cálculos de peso
│   ├── app.js          # Lógica da UI, integração com APIs de geocoding
│   └── frete-calculator.test.js  # Testes (43 testes passando)
├── dist/               # Build de produção (gerado)
├── package.json
├── eslint.config.js
└── .gitignore
```

## Tecnologias

- **Vanilla JS (ES Modules)** - sem framework, sem build step complexo
- **BrasilAPI** - busca de endereço por CEP (gratuita, sem chave)
- **Nominatim (OpenStreetMap)** - geocoding reverso (gratuito, com User-Agent)
- **serve** - servidor local para desenvolvimento
- **ESLint** - linting

## Regras de Negócio (do CRM Renovar)

- CEP obrigatório para qualquer cotação
- Distância medida obrigatória para mostrar valor
- Fora do raio (20 km) → encaminha para calculadora nacional no CRM
- Peso cobrável = max(peso real, peso cúbico, 0,3 kg)
- Valor declarado sugerido = peso cobrável × R$ 150/kg
- Seguro = 3% do valor declarado
- Embalagem = R$ 15,00
- Margem da loja = 15%

## Licença

MIT - Renovar Tech