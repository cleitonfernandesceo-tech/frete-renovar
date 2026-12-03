// Configuracoes do app de frete - Renovar Tech
// Baseado nos fatos da empresa: audio premium, BH, atendimento nacional

export const CONFIG = {
  // Dimensoes padrao das caixas (cm) - baseadas nos modelos mais comuns
  DIMENSOES_PADRAO: {
    'JBL Boombox 2/3': { comprimento: 48, largura: 26, altura: 20, peso: 5.9 },
    'JBL Boombox 1': { comprimento: 45, largura: 25, altura: 19, peso: 5.5 },
    'JBL Xtreme 3/4': { comprimento: 29, largura: 14, altura: 14, peso: 2.1 },
    'JBL Xtreme 1/2': { comprimento: 28, largura: 13, altura: 13, peso: 2.0 },
    'JBL Charge 5': { comprimento: 22, largura: 10, altura: 10, peso: 1.0 },
    'JBL Charge 4': { comprimento: 21, largura: 9.5, altura: 9.5, peso: 0.96 },
    'JBL Flip 6': { comprimento: 18, largura: 7, altura: 7, peso: 0.55 },
    'JBL Flip 5': { comprimento: 18, largura: 7, altura: 7, peso: 0.54 },
    'Bose SoundLink Revolve+': { comprimento: 18, largura: 10, altura: 10, peso: 0.9 },
    'Bose SoundLink Revolve': { comprimento: 15, largura: 8, altura: 8, peso: 0.66 },
    'Bose SoundLink Flex': { comprimento: 20, largura: 9, altura: 5, peso: 0.59 },
    'Bang & Olufsen Beosound A1': { comprimento: 13, largura: 13, altura: 4.5, peso: 0.6 },
    'Harman Kardon Onyx Studio 6/7/8': { comprimento: 26, largura: 26, altura: 16, peso: 3.0 },
    'Generico Pequeno': { comprimento: 20, largura: 10, altura: 8, peso: 0.8 },
    'Generico Medio': { comprimento: 30, largura: 15, altura: 12, peso: 1.8 },
    'Generico Grande': { comprimento: 50, largura: 30, altura: 25, peso: 6.0 }
  },

  // CEP da loja (Belo Horizonte - Renovar Tech)
  CEP_ORIGEM: '30140-000',

  // Transportadoras disponiveis (simulacao - integracoes reais precisam de contrato)
  TRANSPORTADORAS: {
    correios: {
      nome: 'Correios (PAC/Sedex)',
      ativo: true,
      prazoAdicionalDias: 0
    },
    jadlog: {
      nome: 'Jadlog',
      ativo: true,
      prazoAdicionalDias: 0
    },
    azul: {
      nome: 'Azul Cargo',
      ativo: true,
      prazoAdicionalDias: 1
    },
    latam: {
      nome: 'LATAM Cargo',
      ativo: true,
      prazoAdicionalDias: 1
    }
  },

  // Fatores de calculo
  VALOR_DECLARADO_POR_KG: 150, // valor medio de equipamento audio premium por kg
  SEGURO_PORCENTAGEM: 0.03, // 3% do valor declarado
  EMBALAGEM_PADRAO: 15, // custo medio de embalagem reforcada
  MARGEM_LOJA: 0.15, // 15% margem da loja no frete

  // Regras de negocio
  PESO_MINIMO_COBRADO: 0.3, // kg minimo cobrado (peso cubico)
  FATOR_CUBICO: 6000, // divisor para peso cubico (cm3/kg)
  FRETE_GRATIS_ACIMA: 1500, // valor do pedido para frete gratis (reais)
  PRAZO_MAXIMO_ENTREGA: 15 // dias uteis maximo
};

export function obterDimensoesModelo(modelo) {
  return CONFIG.DIMENSOES_PADRAO[modelo] || CONFIG.DIMENSOES_PADRAO['Generico Medio'];
}

export function calcularPesoCubico(dimensoes) {
  const volume = dimensoes.comprimento * dimensoes.largura * dimensoes.altura;
  return Math.ceil(volume / CONFIG.FATOR_CUBICO * 100) / 100; // arredonda 2 casas
}

export function obterPesoCobravel(pesoReal, pesoCubico) {
  return Math.max(pesoReal, pesoCubico, CONFIG.PESO_MINIMO_COBRADO);
}
