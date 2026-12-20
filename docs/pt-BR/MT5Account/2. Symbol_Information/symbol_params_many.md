# Obter Parâmetros Abrangentes do Símbolo

> **Solicitação:** recupera todos os parâmetros do símbolo de uma só vez (RECOMENDADO para obter várias propriedades de forma eficiente).

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_params_many(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountHelper`
* **Definição proto:** `SymbolParamsMany` (definida em `mt5-term-api-account-helper.proto`)

### RPC

* **Serviço:** `mt5_term_api.AccountHelper`
* **Método:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Cliente de baixo nível (gerado):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém parâmetros abrangentes do símbolo em uma única chamada (mais de 100 campos: preços, spreads, margens, swaps, volumes).
* **Por que você precisa.** É o método mais eficiente para obter várias propriedades do símbolo — uma única chamada em vez de dezenas de chamadas `symbol_info_*`.
* **Quando usar.** Use este método para obter informações completas do símbolo. Use `symbol_info_*` apenas para propriedades específicas isoladas.

---

## 🎯 Finalidade

Use-o para recuperar dados do símbolo de forma eficiente:

* Obter todos os parâmetros do símbolo em uma única chamada eficiente
* Recuperar dados de um símbolo específico ou de todos os símbolos
* Construir tabelas abrangentes de comparação de símbolos
* Calcular custos de trading e margens de forma eficiente
* Filtrar e ordenar símbolos por diversos critérios
* Paginar por grandes listas de símbolos
* Evitar múltiplas chamadas RPC para o mesmo símbolo

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_params_many - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Assinatura do método

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Mensagem de solicitação:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolParamsManyReply {
  oneof response {
    SymbolParamsManyData data = 1;
    Error error = 2;
  }
}

message SymbolParamsManyData {
  repeated SymbolParameters symbol_infos = 1;
  int32 symbols_total = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Estrutura SymbolParameters:**

A mensagem `SymbolParameters` contém **116 campos** agrupados por categoria:

**1. Dados de preço (9 campos)**

- `bid`, `ask`, `last` - Preços atuais
- `bid_high`, `bid_low` - Faixa do preço bid
- `ask_high`, `ask_low` - Faixa do preço ask
- `last_high`, `last_low` - Faixa do preço last

**2. Dados de volume (10 campos)**

- `volume`, `volume_high`, `volume_low` - Volume em lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Volume real
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Restrições de volume

**3. Spread e precisão (4 campos)**

- `spread` - Spread atual em points
- `spread_float` - Flag de spread flutuante
- `digits` - Casas decimais (digits)
- `point` - Valor do point

**4. Parâmetros de contrato e trade (10 campos)**

- `trade_contract_size` - Tamanho do contrato
- `trade_tick_size` - Tamanho do tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Valores do tick

- `trade_accrued_interest` - Juros acumulados
- `trade_face_value` - Valor de face
- `trade_liquidity_rate` - Taxa de liquidez
- `trade_stops_level`, `trade_freeze_level` - Níveis de stop

**5. Requisitos de margem (4 campos)**

- `margin_initial`, `margin_maintenance` - Margens inicial e de manutenção
- `margin_hedged` - Margem hedgeada
- `margin_hedged_use_leg` - Usar perna para a margem hedgeada

**6. Dados de swap (11 campos)**

- `swap_long`, `swap_short` - Swap long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Swaps diários
- `swap_mode` - Modo de cálculo do swap
- `swap_rollover_3days` - Dia de swap triplo

**7. Estatísticas da session (14 campos)**

- `session_volume`, `session_turnover`, `session_interest` - Totais da session
- `session_buy_orders_volume`, `session_sell_orders_volume` - Volumes de ordens
- `session_open`, `session_close`, `session_aw` - Preços da session
- `session_price_settlement` - Preço de liquidação
- `session_price_limit_min`, `session_price_limit_max` - Limites de preço
- `session_deals` - Número de negócios
- `session_buy_orders`, `session_sell_orders` - Contagens de ordens

**8. Dados de opções (3 campos)**

- `option_strike` - Preço de exercício (strike)
- `option_mode` - Modo da opção
- `option_right` - Direito da opção (call/put)

**9. Greeks e precificação (8 campos)**

- `price_theoretical` - Preço teórico
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - Sensibilidade do preço

**10. Estatísticas de mercado (2 campos)**

- `price_change` - Variação do preço
- `price_volatility` - Volatilidade

**11. Timestamps (8 campos)**

- `time`, `time_msc` - Hora da última atualização (fuso horário do servidor do broker)
- `start_time` - Hora de início da negociação
- `expiration_time` - Hora de expiração
- `time_utc`, `time_msc_utc` - Hora da última atualização em UTC
- `start_time_utc`, `expiration_time_utc` - Hora de início da negociação / expiração em UTC

**12. Modos de trading (9 campos)**

- `trade_calc_mode` - Modo de cálculo
- `trade_mode` - Modo de trading
- `trade_exe_mode` - Modo de execução
- `expiration_mode` - Modo de expiração de ordens
- `filling_mode` - Modo de preenchimento de ordens
- `order_mode` - Modo de ordens
- `order_gtc_mode` - Modo GTC
- `chart_mode` - Modo do gráfico
- `ticks_book_depth` - Profundidade do book

**13. Identificadores e descrição (11 campos)**

- `name` - Nome do símbolo
- `sym_description` - Descrição do símbolo (nota: o nome do campo é `sym_description`, não `description`)
- `path` - Path do símbolo
- `currency_base`, `currency_profit`, `currency_margin` - Moedas
- `isin` - Código ISIN
- `basis` - Base
- `category` - Categoria
- `page` - Página
- `formula` - Fórmula

**14. Classificação (6 campos)**

- `sector`, `sector_name` - Setor
- `industry`, `industry_name` - Indústria
- `country` - País
- `bank` - Banco

**15. Exibição e status (6 campos)**

- `exist` - O símbolo existe
- `select` - O símbolo está selecionado
- `visible` - O símbolo está visível
- `subscription_delay` - Atraso de subscription
- `background_color` - Cor de fundo
- `custom` - Dados personalizados

**16. Exchange (1 campo)**

- `exchange` - Nome da exchange

**Total: 116 campos** fornecendo informações abrangentes do símbolo em uma única chamada eficiente.

---

## 🔽 Entrada

| Parâmetro     | Tipo                                              | Descrição                                                       |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (obrigatório)           | Objeto de solicitação com parâmetros de filtro/paginação        |
| `deadline`    | `datetime` (opcional)                             | Deadline para a chamada gRPC (datetime UTC)                     |
| `cancellation_event` | `asyncio.Event` (opcional)                 | Event para cancelar a operação                                  |

### Campos da solicitação:

| Campo           | Tipo                                | Descrição                                        |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (opcional)                 | Filtrar por nome do símbolo (omitir ou vazio = todos os símbolos) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (opcional) | Ordem de classificação dos resultados   |
| `page_number`   | `int32` (opcional)                  | Número da página para paginação (baseado em 0, padrão 0) |
| `items_per_page`| `int32` (opcional)                  | Itens por página (0 ou omitir = todos os itens)  |

---

## ⬆️ Saída

| Campo          | Tipo                        | Tipo Python              | Descrição                                |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Lista de objetos de parâmetros do símbolo |
| `symbols_total`| `int32`                     | `int`                    | Número total de símbolos                 |
| `page_number`  | `int32` (opcional)          | `int`                    | Número da página atual                   |
| `items_per_page`| `int32` (opcional)         | `int`                    | Itens por página                         |

**Valor de retorno:** O método retorna um objeto `SymbolParamsManyData` com a lista de parâmetros do símbolo e informações de paginação.

---

## 🧱 Enums relacionados (do proto)

> **Nota:** Todos os enums são acessados a partir do módulo `mt5_term_api_account_helper_pb2`. Este método usa **14 enums** com **231 constantes no total**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (parâmetro da solicitação)

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Nome do símbolo ascendente (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Nome do símbolo descendente (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Índice MQL ascendente |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Índice MQL descendente |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (para o campo `chart_mode`)

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Barras baseadas nos preços Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Barras baseadas nos preços Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (para o campo `filling_mode`)

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - preenche totalmente ou cancela |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - preenche o volume disponível |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Modo de execução Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - coloca a ordem no book |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (para o campo `industry`)

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Indefinido |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Insumos agrícolas |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Alumínio |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Materiais de construção |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Produtos químicos |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Carvão de coque |
| `BMT5_INDUSTRY_COPPER` | 6 | Cobre |
| `BMT5_INDUSTRY_GOLD` | 7 | Ouro |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Madeira serrada e produtos de madeira |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Metais industriais |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Metais preciosos |
| `BMT5_INDUSTRY_PAPER` | 11 | Papel |
| `BMT5_INDUSTRY_SILVER` | 12 | Prata |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Químicos especializados |
| `BMT5_INDUSTRY_STEEL` | 14 | Aço |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Publicidade |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Radiodifusão |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Jogos e multimídia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Entretenimento |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Conteúdo de internet |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Publicação editorial |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telecomunicações |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Fabricação de vestuário |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Varejo de vestuário |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Fabricantes de automóveis |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Autopeças |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Concessionárias de automóveis |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Lojas de departamento |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Calçados e acessórios |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Mobiliário |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Apostas |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Varejo de reforma residencial |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Varejo na internet |
| `BMT5_INDUSTRY_LEISURE` | 33 | Lazer |
| `BMT5_INDUSTRY_LODGING` | 34 | Hospedagem |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Bens de luxo |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Embalagens e contêineres |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Serviços pessoais |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Veículos recreativos |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Construção residencial |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resorts e cassinos |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restaurantes |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Varejo especializado |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Fabricação têxtil |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Serviços de viagem |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Bebidas - Cervejarias |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Bebidas - Não alcoólicas |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Bebidas - Vinícolas |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Confeitaria |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Lojas de desconto |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Educação e treinamento |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Produtos agrícolas |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Distribuição de alimentos |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Mercearias |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Produtos domésticos |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Alimentos embalados |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tabaco |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Perfuração de petróleo e gás |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Petróleo e gás E&P |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Equipamentos de petróleo e gás |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Petróleo e gás integrado |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Petróleo e gás midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Refino de petróleo e gás |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Carvão térmico |
| `BMT5_INDUSTRY_URANIUM` | 64 | Urânio |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Exchange Traded Fund |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Gestão de ativos |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Bancos - Diversificados |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Bancos - Regionais |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Mercados de capitais |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Fundo fechado - Dívida |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Fundo fechado - Ações |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Fundo fechado - Estrangeiro |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Serviços de crédito |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Conglomerado financeiro |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Dados financeiros e exchanges |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Corretoras de seguros |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Seguros - Diversificados |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Seguros - Vida |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Seguros - Patrimonial e de acidentes |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Seguros - Resseguro |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Seguros - Especializados |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Financiamento hipotecário |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Empresas de fachada (shell) |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotecnologia |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnóstico e pesquisa |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Fabricantes de medicamentos - Geral |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Fabricantes de medicamentos - Especializados |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Planos de saúde |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Serviços de informação em saúde |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Instalações de atendimento médico |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Dispositivos médicos |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Distribuição médica |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Instrumentos e suprimentos médicos |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Varejistas farmacêuticos |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Aeroespacial e defesa |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Companhias aéreas |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Aeroportos e serviços aéreos |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Produtos e equipamentos de construção |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Equipamentos e suprimentos empresariais |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Conglomerados |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Serviços de consultoria |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Equipamentos e peças elétricas |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Engenharia e construção |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Máquinas agrícolas e pesadas |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Distribuição industrial |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Operações de infraestrutura |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Serviços de frete e logística |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Transporte marítimo |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Fabricação de metais |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Controles de poluição e tratamento |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Ferrovias |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Serviços de aluguel e leasing |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Serviços de segurança e proteção |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Serviços empresariais especializados |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Máquinas industriais especializadas |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Serviços de recrutamento e emprego |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Ferramentas e acessórios |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Transporte rodoviário de carga |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Gestão de resíduos |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Imobiliário - Incorporação |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Imobiliário - Diversificado |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Serviços imobiliários |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - Diversificado |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Instalações de saúde |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - Hotel e motel |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - Industrial |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - Hipotecário |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - Escritórios |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - Residencial |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - Varejo |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - Especializado |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Equipamentos de comunicação |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Hardware de computador |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Eletrônicos de consumo |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Componentes eletrônicos |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Distribuição de eletrônicos e computadores |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Serviços de tecnologia da informação |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Instrumentos científicos e técnicos |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Equipamentos e materiais para semicondutores |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Semicondutores |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Software - Aplicação |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Software - Infraestrutura |
| `BMT5_INDUSTRY_SOLAR` | 143 | Energia solar |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Serviços públicos - Diversificados |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Serviços públicos - Produtores independentes de energia |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Serviços públicos - Renováveis |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Serviços públicos - Energia elétrica regulada |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Serviços públicos - Gás regulado |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Serviços públicos - Água regulada |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Serviços públicos - Primeiro (marcador de faixa) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Serviços públicos - Último (marcador de faixa) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (para o campo `option_mode`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Opção europeia - exercício somente na expiração |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Opção americana - exercício a qualquer momento |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (para o campo `option_right`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Opção call - direito de compra |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Opção put - direito de venda |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (para o campo `order_gtc_mode`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Ordens Good Till Cancelled permitidas |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Apenas ordens diárias |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Diárias excluindo stops |

### `BMT5_ENUM_ORDER_TYPE` (para o campo `order_mode`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordem Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordem Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordem pendente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordem pendente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordem pendente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordem pendente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordem pendente Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordem pendente Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordem Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (para o campo `sector`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Setor indefinido |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Materiais básicos |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Serviços de comunicação |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Consumo cíclico |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Consumo defensivo |
| `BMT5_SECTOR_CURRENCY` | 5 | Moeda |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Criptomoeda |
| `BMT5_SECTOR_ENERGY` | 7 | Energia |
| `BMT5_SECTOR_FINANCIAL` | 8 | Financeiro |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Saúde |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industrial |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Imobiliário |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Tecnologia |
| `BMT5_SECTOR_UTILITIES` | 13 | Serviços públicos |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (para o campo `swap_mode`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Sem swaps |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swaps em points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swaps na moeda base do símbolo |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swaps na moeda de margem |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swaps na moeda de depósito |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swaps na moeda de lucro |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Juros anuais a partir do preço atual |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Juros anuais a partir do preço de abertura |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Reabertura pelo preço atual |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Reabertura pelo preço Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (para o campo `swap_rollover_3days`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Domingo |
| `BMT5_MONDAY` | 1 | Segunda-feira |
| `BMT5_TUESDAY` | 2 | Terça-feira |
| `BMT5_WEDNESDAY` | 3 | Quarta-feira |
| `BMT5_THURSDAY` | 4 | Quinta-feira |
| `BMT5_FRIDAY` | 5 | Sexta-feira |
| `BMT5_SATURDAY` | 6 | Sábado |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (para o campo `trade_calc_mode`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Modo Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex sem alavancagem |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD de índice |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD com alavancagem |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Ações em bolsa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Futures em bolsa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Bonds em bolsa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Ações MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Bonds MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Garantia de serviço (collateral) |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (para o campo `trade_exe_mode`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Execução por solicitação |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Execução instantânea |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Execução a mercado |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Execução em bolsa |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (para o campo `trade_mode`)

**Constantes Python:**

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Trading desativado |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Apenas long permitido |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Apenas short permitido |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Apenas fechamento |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Modo de trading completo |

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção integrada contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Método RECOMENDADO:** Esta é a forma mais eficiente de obter dados do símbolo - uma única chamada retorna mais de 100 campos.
* **Desempenho:** Obter todos os parâmetros em uma única chamada é significativamente mais rápido do que várias chamadas `symbol_info_*`.
* **Construção da solicitação:** Crie um objeto `SymbolParamsManyRequest` e defina os campos desejados.
* **Consulta de um único símbolo:** Defina `symbol_name` na solicitação para obter os dados de um símbolo específico.
* **Consulta de todos os símbolos:** Deixe `symbol_name` vazio para obter todos os símbolos.
* **Paginação:** Use `page_number` e `items_per_page` para grandes listas de símbolos a fim de controlar o tamanho do payload.
* **Ordem de classificação:** Use `sort_type` para controlar a ordenação dos resultados (alfabética ou por índice MQL).
* **Acesso aos campos:** Acesse os campos diretamente dos objetos `SymbolParameters` (por exemplo, `info.bid`, `info.spread`).
* **Dados abrangentes:** Cada `SymbolParameters` contém 112 campos, incluindo preços, volumes, margens, swaps, horários de session, etc.
* **Valores zero:** Alguns campos podem ser zero se não se aplicarem ao tipo do símbolo.

---

## 🔗 Exemplos de uso

### 1) Obter todos os parâmetros de um símbolo (RECOMENDADO)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Criar a solicitação para um único símbolo
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Obter todos os parâmetros de EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Símbolo: {info.name}")
    print(f"Descrição: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Tamanho do contrato: {info.trade_contract_size}")
    print(f"Valor do tick: {info.trade_tick_value}")
    print(f"Volume mínimo: {info.volume_min}")
    print(f"Volume máximo: {info.volume_max}")
    print(f"Passo de volume: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Obter todos os símbolos com paginação

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Criar a solicitação com paginação
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Obter a primeira página
data = await account.symbol_params_many(request)

print(f"Total de símbolos: {data.symbols_total}")
print(f"Recuperados: {len(data.symbol_infos)} símbolos na página {data.page_number}")
print(f"Itens por página: {data.items_per_page}")

# Exibir os 10 primeiros símbolos
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Iterar por todas as páginas

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Recupera todos os símbolos usando paginação"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Criar a solicitação para a página atual
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Obter a página
        data = await account.symbol_params_many(request)

        # Adicionar os símbolos à lista
        all_symbols.extend(data.symbol_infos)

        print(f"Página {page_number}: Recuperados {len(data.symbol_infos)} símbolos")

        # Verificar se já obtivemos todos os símbolos
        if len(all_symbols) >= data.symbols_total:
            break

        # Verificar se esta página veio vazia
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total de símbolos recuperados: {len(all_symbols)}")
    return all_symbols

# Uso
symbols = await get_all_symbols(account)
```

### 4) Comparar spreads entre símbolos

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obter todos os símbolos
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Ordenar por spread (do menor para o maior)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Símbolos com os menores spreads:")
print(f"{'Símbolo':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Encontrar símbolos negociáveis com critérios específicos

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obter todos os símbolos
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filtrar por critérios
tradeable = []
for info in data.symbol_infos:
    # Verificar se o símbolo atende aos critérios de trading
    if (info.spread < 50 and
        info.volume_min <= 0.01 and
        info.volume_max >= 1.0 and
        info.trade_contract_size > 0):

        tradeable.append({
            'name': info.name,
            'spread': info.spread,
            'min_volume': info.volume_min,
            'max_volume': info.volume_max,
            'contract_size': info.trade_contract_size
        })

print(f"Encontrados {len(tradeable)} símbolos negociáveis:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Construir uma tabela de comparação de símbolos

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obter símbolos específicos
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Valor do tick: {info.trade_tick_value}")
        print(f"  Tamanho do contrato: {info.trade_contract_size}")
        print(f"  Volume mín/máx: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Margem inicial: {info.margin_initial}")
```

### 7) Obter símbolos com timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Criar a solicitação
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Definir o deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

try:
    data = await account.symbol_params_many(
        request,
        deadline=deadline
    )

    if data.symbol_infos:
        info = data.symbol_infos[0]
        print(f"{info.name}: Bid={info.bid}, Ask={info.ask}")

except Exception as e:
    print(f"Timeout ou erro: {e}")
```

### 8) Calcular custos de trading a partir dos parâmetros do símbolo

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Calcula o custo do spread e o requisito de margem"""

    # Obter os parâmetros do símbolo
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Símbolo {symbol} não encontrado")
        return

    info = data.symbol_infos[0]

    # Calcular o custo do spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Requisito de margem
    margin_initial = info.margin_initial

    print(f"\n{symbol} Custos de trading (Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Custo do spread: ${spread_cost:.2f}")
    print(f"  Margem inicial: ${margin_initial:.2f}")
    print(f"  Valor do tick: ${tick_value:.2f}")
    print(f"  Tamanho do contrato: {info.trade_contract_size}")
    print(f"  Moeda: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Uso
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Veja também

* [symbol_info_double](./symbol_info_double.md) - Obter uma única propriedade double
* [symbol_info_integer](./symbol_info_integer.md) - Obter uma única propriedade integer
* [symbol_info_string](./symbol_info_string.md) - Obter uma única propriedade string
* [symbol_info_tick](./symbol_info_tick.md) - Obter os dados do tick atual
* [symbol_name](./symbol_name.md) - Obter o nome do símbolo pelo índice
