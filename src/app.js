// App principal da calculadora de frete - Renovar Tech
// Puro no navegador, sem dependências externas

import { CONFIG, obterDimensoesModelo, calcularPesoCubico, obterPesoCobravel } from './config.js';

// Elementos do DOM
const cepInput = document.getElementById('cep-destino');
const modeloSelect = document.getElementById('modelo');
const pesoRealInput = document.getElementById('peso-real');
const pesoCubicoInput = document.getElementById('peso-cubico');
const pesoCobravelInput = document.getElementById('peso-cobravel');
const valorDeclaradoInput = document.getElementById('valor-declarado');
const btnCalcular = document.getElementById('btn-calcular');
const erroDiv = document.getElementById('erro');
const resultadoDiv = document.getElementById('resultado');
const valorColetaSpan = document.getElementById('valor-coleta');
const valorColetaEntregaSpan = document.getElementById('valor-coleta-entrega');
const detalheCepSpan = document.getElementById('detalhe-cep');
const detalheDistanciaSpan = document.getElementById('detalhe-distancia');
const detalhePesoSpan = document.getElementById('detalhe-peso');

// Tabela de frete local (mesma do CRM) - até 20 km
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

// Coordenadas da loja (Belo Horizonte - Renovar Tech)
const LOJA_LAT = -19.9191;
const LOJA_LON = -43.9386;
const FATOR_CORRECAO_RUA = 1.3;
const RAIO_TERRA_KM = 6371;

// Utilitários
function formatoDinheiro(valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return '—';
  return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

function cepNormalizado(cep) {
  const digitos = String(cep == null ? '' : cep).replace(/\D+/g, '');
  return digitos.length === 8 ? digitos : null;
}

function cepBonito(cep) {
  const limpo = cepNormalizado(cep);
  return limpo === null ? '' : limpo.slice(0, 5) + '-' + limpo.slice(5);
}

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

// Haversine com fator de correção para ruas
function distanciaKm(lat1, lon1, lat2, lon2) {
  const toRad = g => (g * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon1 - lon2); // nota: lon1 - lon2 para ordem correta
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return RAIO_TERRA_KM * c * FATOR_CORRECAO_RUA;
}

// Buscar coordenadas do CEP via API pública (BrasilAPI)
async function buscarCoordenadasCep(cep) {
  const limpo = cepNormalizado(cep);
  if (!limpo) return null;

  try {
    const resp = await fetch(`https://brasilapi.com.br/api/cep/v1/${limpo}`);
    if (!resp.ok) return null;
    const data = await resp.json();
    // BrasilAPI não retorna lat/lon diretamente, usamos Nominatim
    return await buscarCoordenadasNominatim(data.street, data.neighborhood, data.city, data.state);
  } catch {
    return null;
  }
}

async function buscarCoordenadasNominatim(logradouro, bairro, cidade, uf) {
  const query = encodeURIComponent(`${logradouro}, ${bairro}, ${cidade}, ${uf}, Brasil`);
  try {
    const resp = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`, {
      headers: { 'User-Agent': 'RenovarTech-Frete/1.0 (contato@renovartech.com.br)' }
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (data.length === 0) return null;
    return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
  } catch {
    return null;
  }
}

// Fallback: estimar distância apenas pelo CEP (primeiros 5 dígitos = região)
function estimarDistanciaPorCep(cepDestino) {
  const destino = cepNormalizado(cepDestino)?.slice(0, 5);
  if (!destino) return null;

  // Mapeamento aproximado de regiões de BH e arredores (primeiros 5 dígitos do CEP)
  const regioes = {
    '30110': 2, '30120': 3, '30130': 4, '30140': 0, '30150': 5, '30160': 6, '30170': 7, '30180': 8, '30190': 9,
    '30200': 10, '30210': 11, '30220': 12, '30230': 13, '30240': 14, '30250': 15, '30260': 16, '30270': 17, '30280': 18, '30290': 19,
    '30300': 8, '30310': 9, '30320': 10, '30330': 11, '30340': 12, '30350': 13, '30360': 14, '30370': 15, '30380': 16, '30390': 17,
    '30400': 6, '30410': 7, '30420': 8, '30430': 9, '30440': 10, '30450': 11, '30460': 12, '30470': 13, '30480': 14, '30490': 15,
    '30500': 5, '30510': 6, '30520': 7, '30530': 8, '30540': 9, '30550': 10, '30560': 11, '30570': 12, '30580': 13, '30590': 14,
    '30600': 12, '30610': 13, '30620': 14, '30630': 15, '30640': 16, '30650': 17, '30660': 18, '30670': 19, '30680': 20, '30690': 21,
    '30700': 4, '30710': 5, '30720': 6, '30730': 7, '30740': 8, '30750': 9, '30760': 10, '30770': 11, '30780': 12, '30790': 13,
    '30800': 10, '30810': 11, '30820': 12, '30830': 13, '30840': 14, '30850': 15, '30860': 16, '30870': 17, '30880': 18, '30890': 19,
    '30900': 14, '30910': 15, '30920': 16, '30930': 17, '30940': 18, '30950': 19, '30960': 20, '30970': 21, '30980': 22, '30990': 23,
    '31000': 3, '31010': 4, '31020': 5, '31030': 6, '31040': 7, '31050': 8, '31060': 9, '31070': 10, '31080': 11, '31090': 12,
    '31100': 8, '31110': 9, '31120': 10, '31130': 11, '31140': 12, '31150': 13, '31160': 14, '31170': 15, '31180': 16, '31190': 17,
    '31200': 12, '31210': 13, '31220': 14, '31230': 15, '31240': 16, '31250': 17, '31260': 18, '31270': 18, '31280': 19, '31290': 20,
    '31300': 15, '31310': 16, '31320': 17, '31330': 18, '31340': 19, '31350': 20, '31360': 21, '31370': 22, '31380': 23, '31390': 24,
    '31400': 18, '31410': 19, '31420': 20, '31430': 21, '31440': 22, '31450': 23, '31460': 24, '31470': 25, '31480': 26, '31490': 27,
    '31500': 20, '31510': 21, '31520': 22, '31530': 23, '31540': 24, '31550': 25, '31560': 26, '31570': 27, '31580': 28, '31590': 29,
    '31600': 16, '31610': 17, '31620': 18, '31630': 19, '31640': 20, '31650': 21, '31660': 22, '31670': 23, '31680': 24, '31690': 25,
    '31700': 12, '31710': 13, '31720': 14, '31730': 15, '31740': 16, '31750': 17, '31760': 18, '31770': 19, '31780': 20, '31790': 21,
    '31800': 10, '31810': 11, '31820': 12, '31830': 13, '31840': 14, '31850': 15, '31860': 16, '31870': 17, '31880': 18, '31890': 19,
    '31900': 8, '31910': 9, '31920': 10, '31930': 11, '31940': 12, '31950': 13, '31960': 14, '31970': 15, '31980': 16, '31990': 17,
    '32000': 20, '32100': 22, '32200': 25, '32300': 28, '32400': 30, '32500': 32, '32600': 35, '32700': 38, '32800': 40, '32900': 42,
    '33000': 45, '33100': 48, '33200': 50, '33300': 52, '33400': 55, '33500': 58, '33600': 60, '33700': 62, '33800': 65, '33900': 68,
    '34000': 500, // fora de MG - retorna null depois
  };

  const dist = regioes[destino];
  if (dist === undefined || dist > 500) return null;
  return dist;
}

// Atualizar campos de peso quando modelo muda
modeloSelect.addEventListener('change', () => {
  const modelo = modeloSelect.value;
  if (!modelo) {
    pesoRealInput.value = '';
    pesoCubicoInput.value = '';
    pesoCobravelInput.value = '';
    return;
  }
  const dimensoes = obterDimensoesModelo(modelo);
  const pesoCubico = calcularPesoCubico(dimensoes);
  const pesoCobravel = obterPesoCobravel(dimensoes.peso, pesoCubico);

  pesoRealInput.value = dimensoes.peso.toFixed(2);
  pesoCubicoInput.value = pesoCubico.toFixed(2);
  pesoCobravelInput.value = pesoCobravel.toFixed(2);

  // Valor declarado sugerido
  valorDeclaradoInput.value = Math.round(pesoCobravel * CONFIG.VALOR_DECLARADO_POR_KG).toFixed(2);
});

// Formatar CEP enquanto digita
cepInput.addEventListener('input', (e) => {
  let valor = e.target.value.replace(/\D/g, '');
  if (valor.length > 5) valor = valor.slice(0, 5) + '-' + valor.slice(5, 8);
  e.target.value = valor.slice(0, 9);
});

// Calcular frete
async function calcularFrete() {
  const cep = cepInput.value.trim();
  const modelo = modeloSelect.value;
  const pesoCobravel = parseFloat(pesoCobravelInput.value) || 0;

  erroDiv.classList.remove('visivel');
  erroDiv.textContent = '';
  resultadoDiv.classList.remove('visivel');

  // Validações
  if (!cepNormalizado(cep)) {
    mostrarErro('Digite um CEP válido (8 dígitos). Sem CEP a casa não tem valor de frete.');
    return;
  }

  if (!modelo) {
    mostrarErro('Selecione o modelo do equipamento.');
    return;
  }

  if (pesoCobravel <= 0) {
    mostrarErro('Peso cobrável inválido. Selecione um modelo válido.');
    return;
  }

  btnCalcular.disabled = true;
  btnCalcular.textContent = 'Calculando...';

  try {
    // Tentar buscar coordenadas reais
    let coords = await buscarCoordenadasCep(cep);
    let distancia = null;
    let fonteDistancia = '';

    if (coords) {
      distancia = distanciaKm(LOJA_LAT, LOJA_LON, coords.lat, coords.lon);
      fonteDistancia = 'coordenadas reais (Nominatim)';
    } else {
      // Fallback: estimar por região do CEP
      distancia = estimarDistanciaPorCep(cep);
      fonteDistancia = 'estimativa por região do CEP';
    }

    if (!distancia || distancia > RAIO_MAXIMO_KM) {
      // Fora da área de motoboy - mostrar opção de envio nacional
      mostrarResultadoForaDaArea(cep, distancia, pesoCobravel, modelo);
      return;
    }

    const coleta = valorPorFaixa(TABELA_COLETA, distancia);
    const coletaEntrega = valorPorFaixa(TABELA_COLETA_ENTREGA, distancia);

    if (coleta === null || coletaEntrega === null) {
      mostrarErro('Não foi possível calcular o frete para esta distância.');
      return;
    }

    mostrarResultado(cep, distancia, coleta, coletaEntrega, pesoCobravel, fonteDistancia);

  } catch (err) {
    console.error('Erro ao calcular frete:', err);
    mostrarErro('Erro ao calcular frete. Tente novamente.');
  } finally {
    btnCalcular.disabled = false;
    btnCalcular.textContent = 'Calcular frete';
  }
}

function mostrarResultado(cep, distancia, coleta, coletaEntrega, pesoCobravel, fonte) {
  valorColetaSpan.textContent = formatoDinheiro(coleta);
  valorColetaEntregaSpan.textContent = formatoDinheiro(coletaEntrega);
  detalheCepSpan.textContent = cepBonito(cep);
  detalheDistanciaSpan.textContent = `${distancia.toFixed(1).replace('.', ',')} km (${fonte})`;
  detalhePesoSpan.textContent = pesoCobravel.toFixed(2).replace('.', ',');
  resultadoDiv.classList.add('visivel');
}

function mostrarResultadoForaDaArea(cep, distancia, pesoCobravel, _modelo) {
  resultadoDiv.classList.add('visivel');
  valorColetaSpan.textContent = '—';
  valorColetaEntregaSpan.textContent = '—';
  detalheCepSpan.textContent = cepBonito(cep);
  detalheDistanciaSpan.textContent = distancia ? `${distancia.toFixed(1).replace('.', ',')} km (fora da área de motoboy)` : 'Não foi possível estimar a distância';
  detalhePesoSpan.textContent = pesoCobravel.toFixed(2).replace('.', ',');

  // Substituir detalhes por info de envio nacional
  const detalhesDiv = resultadoDiv.querySelector('.resultado-detalhes');
  detalhesDiv.innerHTML = `
    <p><strong>CEP destino:</strong> ${cepBonito(cep)}</p>
    <p><strong>Distância aproximada:</strong> ${distancia ? distancia.toFixed(1).replace('.', ',') + ' km' : 'Não estimada'} — fora da área de coleta/entrega por motoboy (até ${RAIO_MAXIMO_KM} km)</p>
    <p><strong>Peso cobrável:</strong> ${pesoCobravel.toFixed(2).replace('.', ',')} kg</p>
    <p><strong>Origem:</strong> Renovar Tech, Belo Horizonte (CEP 30140-000)</p>
    <p style="margin-top: 12px; padding: 12px; background: #fffef5; border-radius: 8px; border: 1px solid var(--amarelo);">
      <strong>Para envio nacional:</strong> Use a calculadora completa no CRM da Renovar Tech.
      Integração com Correios (PAC/Sedex), Jadlog, Azul Cargo e LATAM Cargo.
      Seguro incluso (3% do valor declarado), embalagem reforçada e 15% de margem da loja.
    </p>
  `;
}

function mostrarErro(mensagem) {
  erroDiv.textContent = mensagem;
  erroDiv.classList.add('visivel');
}

// Event listeners
btnCalcular.addEventListener('click', calcularFrete);

// Enter no CEP ou modelo também calcula
cepInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') calcularFrete();
});
modeloSelect.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') calcularFrete();
});

// Inicializar com modelo padrão
modeloSelect.dispatchEvent(new Event('change'));
