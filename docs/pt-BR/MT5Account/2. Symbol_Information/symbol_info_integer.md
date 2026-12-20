# Obter Propriedade Integer do Símbolo

> **Solicitação:** recupera o valor de uma propriedade do tipo integer de um símbolo.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_info_integer(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolInfoInteger` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera o valor de uma única propriedade do tipo integer de um símbolo (DIGITS, SPREAD, TRADE_MODE, etc.).
* **Por que você precisa.** Obter propriedades integer específicas do símbolo sem buscar todos os seus dados.
* **Quando usar.** Use `symbol_params_many()` para múltiplas propriedades. Use este método para consultas de uma única propriedade.

---

## 🎯 Propósito

Use-o para consultar propriedades integer específicas do símbolo:

* Obter os digits do símbolo (casas decimais)
* Verificar o spread atual em points
* Consultar os modos de trading e de execução
* Obter timestamps (horário de início, expiração)
* Verificar os parâmetros de volume
* Recuperar os níveis de stops e de freeze de trade
* Consultar as configurações de rollover de swap
* Monitorar os modos de ordem e de filling

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Assinatura do método

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Mensagem de solicitação:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Entrada

| Parâmetro   | Tipo                              | Descrição                                 |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (obrigatório)               | Nome do símbolo                           |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Propriedade a recuperar (DIGITS, SPREAD, etc.) |
| `deadline`    | `datetime` (opcional)             | Deadline para a chamada gRPC (datetime em UTC) |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação |

---

## ⬆️ Saída

| Campo   | Tipo    | Tipo Python | Descrição                          |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | O valor integer da propriedade     |

**Valor de retorno:** O método retorna um objeto `SymbolInfoIntegerData` com o campo `value` contendo a propriedade solicitada.

---

## 🧱 Enums relacionados (do proto)

> **Nota:** No código Python, use o caminho completo do enum a partir do módulo market_info.

### `SymbolInfoIntegerProperty`

Definido em `mt5-term-api-market-info.proto`.

### Status e exibição do símbolo

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flag de existência do símbolo |
| `SYMBOL_SELECT` | 7 | Símbolo selecionado na MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Símbolo visível na MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Atraso de assinatura |
| `SYMBOL_CUSTOM` | 3 | Flag de símbolo custom |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Cor de fundo |
| `SYMBOL_CHART_MODE` | 5 | Modo do gráfico |

### Classificação

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Setor |
| `SYMBOL_INDUSTRY` | 2 | Indústria |

### Tempo e precisão

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Horário da última cotação |
| `SYMBOL_TIME_MSC` | 16 | Horário da última cotação em milissegundos |
| `SYMBOL_DIGITS` | 17 | Dígitos após a vírgula decimal |
| `SYMBOL_START_TIME` | 23 | Horário de início do símbolo |
| `SYMBOL_EXPIRATION_TIME` | 24 | Horário de expiração do símbolo |

### Spread e volume

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Valor do spread em points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flag de spread flutuante |
| `SYMBOL_VOLUME` | 12 | Volume do último deal |
| `SYMBOL_VOLUMEHIGH` | 13 | Volume máximo do dia |
| `SYMBOL_VOLUMELOW` | 14 | Volume mínimo do dia |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Número máximo de solicitações exibidas no DOM |

### Dados da session

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Número de deals na session atual |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Número de ordens de compra |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Número de ordens de venda |

### Propriedades de trading

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Modo de cálculo do preço do contrato |
| `SYMBOL_TRADE_MODE` | 22 | Modo de trading permitido para o símbolo |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Distância mínima dos stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Distância para congelar operações de trading |
| `SYMBOL_TRADE_EXEMODE` | 27 | Modo de execução de deals |

### Modos de ordem e expiração

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flags dos modos de expiração permitidos |
| `SYMBOL_FILLING_MODE` | 32 | Flags dos modos de filling permitidos |
| `SYMBOL_ORDER_MODE` | 33 | Flags dos tipos de ordem permitidos |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Expiração de ordens pendentes no modo GTC |

### Swap e margem

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Modelo de cálculo de swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Dia da semana em que se cobra swap de 3 dias |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Calcular a margem hedged usando a leg maior |

### Opções

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Tipo de opção |
| `SYMBOL_OPTION_RIGHT` | 36 | Direito da opção (Call/Put) |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha os digits do símbolo
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Verifique o spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Acesso ao valor:** O objeto `SymbolInfoIntegerData` retornado tem um campo `.value` contendo o integer.
* **Modos de trading:** As propriedades de modo retornam flags integer - consulte a documentação do MT5 para o significado das flags.
* **Timestamps:** As propriedades TIME e TIME_MSC retornam timestamps Unix (segundos ou milissegundos).
* **Unidades de spread:** `SYMBOL_SPREAD` retorna o spread em points, não em pips.
* **Flags booleanas:** Propriedades como SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE retornam 0 ou 1.

---

## 🔗 Exemplos de uso

### 1) Obter os digits e o spread do símbolo

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha os digits (casas decimais)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Saída: Digits: 5

# Obtenha o spread em points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Saída: Spread: 10 points
```

### 2) Verificar se o símbolo está selecionado na MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("O símbolo está na MarketWatch")
else:
    print("O símbolo NÃO está na MarketWatch")
```

### 3) Obter o modo de trade

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Mapeie para os nomes dos modos de trade
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Modo de trade: {mode_name} (valor: {result.value})")
```

### 4) Obter o timestamp da última cotação

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Obtenha o timestamp em segundos
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Converta para datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Horário da última cotação: {quote_time}")

# Ou obtenha o timestamp em milissegundos
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Horário da última cotação (precisão de ms): {quote_time_msc}")
```

### 5) Verificar o nível de stops antes de enviar uma ordem

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Nível mínimo de stops: {stops_level} points")
print(f"SL/TP devem estar a pelo menos {stops_level} points de distância do preço atual")
```

### 6) Obter o nível de freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Nível de freeze: {freeze_level} points")
    print(f"As ordens não podem ser modificadas quando o preço está a menos de {freeze_level} points")
else:
    print("Nenhum nível de freeze definido")
```

### 7) Verificar os tipos de ordem permitidos

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE é um bitfield
order_flags = result.value

# Verifique tipos de ordem específicos (exemplo de valores de flag)
if order_flags & 1:
    print("Market orders permitidas")
if order_flags & 2:
    print("Limit orders permitidas")
if order_flags & 4:
    print("Stop orders permitidas")
if order_flags & 8:
    print("Stop Limit orders permitidas")
```

---

## 📚 Veja também

* [symbol_info_double](./symbol_info_double.md) - Obtém propriedades double
* [symbol_info_string](./symbol_info_string.md) - Obtém propriedades string
* [symbol_params_many](./symbol_params_many.md) - Obtém todos os parâmetros do símbolo de uma vez
