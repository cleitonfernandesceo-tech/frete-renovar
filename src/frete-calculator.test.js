// Testes da calculadora de frete - Renovar Tech
// Roda com: npm test

import { CONFIG, obterDimensoesModelo, calcularPesoCubico, obterPesoCobravel } from './config.js';

const RAIO_MAXIMO_KM = 20;
const TABELA_COLETA = [
  { ateKm: 4, valor: 25.0 },
  { ateKm: 10, valor: 30.0 },
  { ateKm: 14, valor: 40.0 },
  { ateKm: 16, valor: 50.0 },
  { ateKm: 20, valor: 60.0 },
];
const TABELA_COLETA_ENTREGA = [
  { ateKm: 4, valor: 39.9 },
  { ateKm: 10, valor: 49.9 },
  { ateKm: 14, valor: 69.9 },
  { ateKm: 16, valor: 89.9 },
  { ateKm: 20, valor: 109.9 },
];

function kmUtilizavel(km) {
  if (typeof km === 'number') return Number.isFinite(km);
  if (typeof km === 'string' && km.trim() !== '') return Number.isFinite(Number(km));
  return false;
}

function valorPorFaixa(tabela, km) {
  if (!kmUtilizavel(km)) return null;
  const distancia = Number(km);
  if (distancia < 0 || distancia > RAIO_MAXIMO_KM) return null;
  const faixa = tabela.find(f => distancia <= f.ateKm);
  return faixa ? faixa.valor : null;
}

function valorColeta(km) { return valorPorFaixa(TABELA_COLETA, km); }
function valorColetaEntrega(km) { return valorPorFaixa(TABELA_COLETA_ENTREGA, km); }

function cepNormalizado(cep) {
  const digitos = String(cep == null ? '' : cep).replace(/\D+/g, '');
  return digitos.length === 8 ? digitos : null;
}

function cepBonito(cep) {
  const limpo = cepNormalizado(cep);
  return limpo === null ? '' : limpo.slice(0, 5) + '-' + limpo.slice(5);
}

function formatoDinheiro(valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return '—';
  return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

const RAIO_TERRA_KM = 6371;
const FATOR_CORRECAO_RUA = 1.3;
function distanciaKm(lat1, lon1, lat2, lon2) {
  const toRad = g => (g * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon1 - lon2);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return RAIO_TERRA_KM * c * FATOR_CORRECAO_RUA;
}

// Framework de teste simples
const testes = [];
function test(nome, fn) { testes.push({ nome, fn }); }
function assertIgual(a, b, msg = '') { if (a !== b) throw new Error(`${msg} Esperado: ${b}, Recebido: ${a}`); }
function assertQuase(a, b, precisao = 0.01, msg = '') { if (Math.abs(a - b) > precisao) throw new Error(`${msg} Esperado ~${b}, Recebido: ${a}`); }
function assertVerdadeiro(v, msg = '') { if (!v) throw new Error(`${msg} Esperado verdadeiro`); }
function assertFalso(v, msg = '') { if (v) throw new Error(`${msg} Esperado falso`); }
function assertNulo(v, msg = '') { if (v !== null) throw new Error(`${msg} Esperado null, Recebido: ${v}`); }

async function rodar() {
  let passados = 0, falhados = 0;
  for (const t of testes) {
    try {
      await t.fn();
      console.log(`✓ ${t.nome}`);
      passados++;
    } catch (e) {
      console.error(`✗ ${t.nome}: ${e.message}`);
      falhados++;
    }
  }
  console.log(`\n${passados} passaram, ${falhados} falharam`);
  if (falhados > 0) process.exit(1);
}

// --- Testes ---

// Config
test('CONFIG tem CEP_ORIGEM correto', () => {
  assertIgual(CONFIG.CEP_ORIGEM, '30140-000');
});

test('CONFIG tem transportadoras definidas', () => {
  assertVerdadeiro(CONFIG.TRANSPORTADORAS.correios.ativo);
  assertVerdadeiro(CONFIG.TRANSPORTADORAS.jadlog.ativo);
  assertVerdadeiro(CONFIG.TRANSPORTADORAS.azul.ativo);
  assertVerdadeiro(CONFIG.TRANSPORTADORAS.latam.ativo);
});

// Dimensões e pesos
test('obterDimensoesModelo retorna modelo conhecido', () => {
  const dim = obterDimensoesModelo('JBL Boombox 2/3');
  assertIgual(dim.comprimento, 48);
  assertIgual(dim.largura, 26);
  assertIgual(dim.altura, 20);
  assertIgual(dim.peso, 5.9);
});

test('obterDimensoesModelo retorna Generico Medio para desconhecido', () => {
  const dim = obterDimensoesModelo('Modelo Inexistente');
  assertIgual(dim.comprimento, 30);
  assertIgual(dim.peso, 1.8);
});

test('calcularPesoCubico calcula corretamente', () => {
  // Boombox: 48*26*20 = 24960 cm³ / 6000 = 4.16 kg
  const dim = { comprimento: 48, largura: 26, altura: 20 };
  assertQuase(calcularPesoCubico(dim), 4.16, 0.01);
});

test('obterPesoCobravel retorna o maior entre real, cubico e minimo', () => {
  // Real 5.9, cubico 4.16 -> cobravel 5.9
  assertQuase(obterPesoCobravel(5.9, 4.16), 5.9, 0.01);
  // Real 1.0, cubico 2.5 -> cobravel 2.5
  assertQuase(obterPesoCobravel(1.0, 2.5), 2.5, 0.01);
  // Real 0.2, cubico 0.1 -> cobravel 0.3 (mínimo)
  assertQuase(obterPesoCobravel(0.2, 0.1), 0.3, 0.01);
});

// CEP
test('cepNormalizado aceita CEP com hífen', () => {
  assertIgual(cepNormalizado('30140-000'), '30140000');
});

test('cepNormalizado aceita CEP sem hífen', () => {
  assertIgual(cepNormalizado('30140000'), '30140000');
});

test('cepNormalizado aceita CEP com pontos', () => {
  assertIgual(cepNormalizado('30.140.000'), '30140000');
});

test('cepNormalizado rejeita CEP incompleto', () => {
  assertNulo(cepNormalizado('3014000'));
  assertNulo(cepNormalizado('30140-00'));
});

test('cepNormalizado rejeita null/undefined', () => {
  assertNulo(cepNormalizado(null));
  assertNulo(cepNormalizado(undefined));
  assertNulo(cepNormalizado(''));
});

test('cepBonito formata corretamente', () => {
  assertIgual(cepBonito('30140000'), '30140-000');
  assertIgual(cepBonito('30140-000'), '30140-000');
  assertIgual(cepBonito('abc'), '');
});

// Tabela de frete - coleta
test('valorColeta faixa até 4km = 25', () => {
  assertIgual(valorColeta(4), 25);
  assertIgual(valorColeta(3.5), 25);
  assertIgual(valorColeta(0), 25);
});

test('valorColeta faixa até 10km = 30', () => {
  assertIgual(valorColeta(4.1), 30);
  assertIgual(valorColeta(10), 30);
});

test('valorColeta faixa até 14km = 40', () => {
  assertIgual(valorColeta(10.1), 40);
  assertIgual(valorColeta(14), 40);
});

test('valorColeta faixa até 16km = 50', () => {
  assertIgual(valorColeta(14.1), 50);
  assertIgual(valorColeta(16), 50);
});

test('valorColeta faixa até 20km = 60', () => {
  assertIgual(valorColeta(16.1), 60);
  assertIgual(valorColeta(20), 60);
});

test('valorColeta fora do raio retorna null', () => {
  assertNulo(valorColeta(20.1));
  assertNulo(valorColeta(100));
});

test('valorColeta distancia inválida retorna null', () => {
  assertNulo(valorColeta(null));
  assertNulo(valorColeta(undefined));
  assertNulo(valorColeta(''));
  assertNulo(valorColeta('abc'));
  assertNulo(valorColeta(-5));
});

// Tabela de frete - coleta + entrega
test('valorColetaEntrega faixa até 4km = 39.9', () => {
  assertIgual(valorColetaEntrega(4), 39.9);
});

test('valorColetaEntrega faixa até 10km = 49.9', () => {
  assertIgual(valorColetaEntrega(10), 49.9);
});

test('valorColetaEntrega faixa até 20km = 109.9', () => {
  assertIgual(valorColetaEntrega(20), 109.9);
});

test('valorColetaEntrega fora do raio retorna null', () => {
  assertNulo(valorColetaEntrega(20.1));
});

test('coleta+entrega custa mais que só coleta', () => {
  for (let km = 0; km <= 20; km += 0.5) {
    const c = valorColeta(km);
    const ce = valorColetaEntrega(km);
    if (c !== null && ce !== null) {
      assertVerdadeiro(ce > c, `km=${km}: coleta+entrega (${ce}) deve ser > coleta (${c})`);
    }
  }
});

// kmUtilizavel
test('kmUtilizavel aceita números válidos', () => {
  assertVerdadeiro(kmUtilizavel(0));
  assertVerdadeiro(kmUtilizavel(5));
  assertVerdadeiro(kmUtilizavel(10.5));
  assertVerdadeiro(kmUtilizavel(20));
});

test('kmUtilizavel aceita strings numéricas', () => {
  assertVerdadeiro(kmUtilizavel('5'));
  assertVerdadeiro(kmUtilizavel(' 10 '));
  assertVerdadeiro(kmUtilizavel('15.5'));
});

test('kmUtilizavel rejeita inválidos', () => {
  assertFalso(kmUtilizavel(null));
  assertFalso(kmUtilizavel(undefined));
  assertFalso(kmUtilizavel(''));
  assertFalso(kmUtilizavel('   '));
  assertFalso(kmUtilizavel('abc'));
  assertFalso(kmUtilizavel(NaN));
  assertFalso(kmUtilizavel(Infinity));
  assertFalso(kmUtilizavel(-Infinity));
  assertFalso(kmUtilizavel(false));
  assertFalso(kmUtilizavel(true));
  assertFalso(kmUtilizavel([]));
  assertFalso(kmUtilizavel({}));
});

// Distância (Haversine)
test('distanciaKm mesmo ponto = 0', () => {
  assertQuase(distanciaKm(-19.9191, -43.9386, -19.9191, -43.9386), 0, 0.001);
});

test('distanciaKm loja para zona norte BH ~15km', () => {
  // Loja: -19.9191, -43.9386 | Zona norte (bairro São João): -19.8157, -43.9542
  assertQuase(distanciaKm(-19.9191, -43.9386, -19.8157, -43.9542), 15.1, 0.5);
});

test('distanciaKm simétrica', () => {
  const d1 = distanciaKm(-19.9191, -43.9386, -19.8157, -43.9542);
  const d2 = distanciaKm(-19.8157, -43.9542, -19.9191, -43.9386);
  assertQuase(d1, d2, 0.001);
});

// Formatação de dinheiro
test('formatoDinheiro formata reais com vírgula', () => {
  assertIgual(formatoDinheiro(25), 'R$ 25,00');
  assertIgual(formatoDinheiro(39.9), 'R$ 39,90');
  assertIgual(formatoDinheiro(109.9), 'R$ 109,90');
  assertIgual(formatoDinheiro(25.5), 'R$ 25,50');
});

test('formatoDinheiro retorna — para inválidos', () => {
  assertIgual(formatoDinheiro(null), '—');
  assertIgual(formatoDinheiro(undefined), '—');
  assertIgual(formatoDinheiro(NaN), '—');
  assertIgual(formatoDinheiro(Infinity), '—');
});

// Integração: fluxo completo Boombox
test('Fluxo completo JBL Boombox 2/3: dimensoes -> pesos -> frete', () => {
  const modelo = 'JBL Boombox 2/3';
  const dim = obterDimensoesModelo(modelo);
  assertIgual(dim.peso, 5.9);

  const pesoCubico = calcularPesoCubico(dim);
  assertQuase(pesoCubico, 4.16, 0.01);

  const pesoCobravel = obterPesoCobravel(dim.peso, pesoCubico);
  assertQuase(pesoCobravel, 5.9, 0.01); // real > cubico

  // Simular distância 9.5 km (dentro do raio)
  const coleta = valorColeta(9.5);
  const coletaEntrega = valorColetaEntrega(9.5);
  assertIgual(coleta, 30);
  assertIgual(coletaEntrega, 49.9);
});

// Integração: Flip 6 (pequeno, peso cubico > real)
test('Flip 6: peso cubico maior que real', () => {
  const dim = obterDimensoesModelo('JBL Flip 6');
  assertIgual(dim.peso, 0.55);
  assertIgual(dim.comprimento, 18);
  assertIgual(dim.largura, 7);
  assertIgual(dim.altura, 7);

  const pesoCubico = calcularPesoCubico(dim);
  // 18*7*7 = 882 / 6000 = 0.147 -> arredonda 0.15
  assertQuase(pesoCubico, 0.15, 0.01);

  const pesoCobravel = obterPesoCobravel(dim.peso, pesoCubico);
  assertQuase(pesoCobravel, 0.55, 0.01); // real (0.55) > cubico (0.15)

  // Mas se real fosse 0.1, cobravel seria 0.3 (mínimo)
  const pesoCobravelMin = obterPesoCobravel(0.1, 0.15);
  assertQuase(pesoCobravelMin, 0.3, 0.01);
});

test('Raio máximo é 20km', () => {
  assertIgual(RAIO_MAXIMO_KM, 20);
});

test('Tabelas têm 5 faixas cada', () => {
  assertIgual(TABELA_COLETA.length, 5);
  assertIgual(TABELA_COLETA_ENTREGA.length, 5);
});

test('Valores das tabelas são crescentes', () => {
  for (let i = 1; i < TABELA_COLETA.length; i++) {
    assertVerdadeiro(TABELA_COLETA[i].valor > TABELA_COLETA[i-1].valor);
    assertVerdadeiro(TABELA_COLETA_ENTREGA[i].valor > TABELA_COLETA_ENTREGA[i-1].valor);
  }
});

test('Fator de correção de rua é 1.3', () => {
  assertIgual(FATOR_CORRECAO_RUA, 1.3);
});

test('Valor declarado por kg é 150', () => {
  assertIgual(CONFIG.VALOR_DECLARADO_POR_KG, 150);
});

test('Seguro é 3%', () => {
  assertIgual(CONFIG.SEGURO_PORCENTAGEM, 0.03);
});

test('Embalagem padrão é 15', () => {
  assertIgual(CONFIG.EMBALAGEM_PADRAO, 15);
});

test('Margem da loja é 15%', () => {
  assertIgual(CONFIG.MARGEM_LOJA, 0.15);
});

test('Frete grátis acima de 1500', () => {
  assertIgual(CONFIG.FRETE_GRATIS_ACIMA, 1500);
});

// Rodar testes
rodar();
