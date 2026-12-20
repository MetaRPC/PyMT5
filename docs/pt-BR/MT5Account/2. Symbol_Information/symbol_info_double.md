# Obter Propriedade Double do Símbolo

> **Solicitação:** recupera o valor de uma propriedade do tipo double de um símbolo.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_info_double(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolInfoDouble` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera o valor de uma única propriedade do tipo double de um símbolo (BID, ASK, VOLUME, etc.).
* **Por que você precisa.** Obter propriedades numéricas específicas do símbolo sem buscar todos os seus dados.
* **Quando usar.** Use `symbol_params_many()` para múltiplas propriedades. Use este método para consultas de uma única propriedade.

---

## 🎯 Propósito

Use-o para consultar propriedades double específicas do símbolo:

* Obter os preços BID/ASK atuais
* Verificar os volumes de trading
* Recuperar os requisitos de margem
* Obter as taxas de swap
* Consultar valores de tick e tamanhos de contrato
* Monitorar preços e limites da session

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Assinatura do método

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mensagem de solicitação:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Entrada

| Parâmetro   | Tipo                            | Descrição                            |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (obrigatório)             | Nome do símbolo                      |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Propriedade a recuperar (BID, ASK, etc.) |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime em UTC)         |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                 |

---

## ⬆️ Saída - `SymbolInfoDoubleData`

| Campo   | Tipo     | Tipo Python | Descrição                            |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | O valor da propriedade solicitada    |

**Valor de retorno:** O método retorna um objeto `SymbolInfoDoubleData`. Acesse o valor numérico pelo atributo `.value`.

## 🧱 Enums relacionados (do proto)

> **Nota:** No código Python, use o caminho completo do enum a partir do módulo market_info.

### `SymbolInfoDoubleProperty`

Definido em `mt5-term-api-market-info.proto`.

### Propriedades de preço

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Preço Bid atual |
| `SYMBOL_BIDHIGH` | 1 | Bid máximo do dia |
| `SYMBOL_BIDLOW` | 2 | Bid mínimo do dia |
| `SYMBOL_ASK` | 3 | Preço Ask atual |
| `SYMBOL_ASKHIGH` | 4 | Ask máximo do dia |
| `SYMBOL_ASKLOW` | 5 | Ask mínimo do dia |
| `SYMBOL_LAST` | 6 | Preço do último deal |
| `SYMBOL_LASTHIGH` | 7 | Last máximo do dia |
| `SYMBOL_LASTLOW` | 8 | Last mínimo do dia |

### Propriedades de volume

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Volume real do dia |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Volume real máximo do dia |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Volume real mínimo do dia |
| `SYMBOL_VOLUME_MIN` | 22 | Volume mínimo de um deal |
| `SYMBOL_VOLUME_MAX` | 23 | Volume máximo de um deal |
| `SYMBOL_VOLUME_STEP` | 24 | Passo mínimo de variação de volume |
| `SYMBOL_VOLUME_LIMIT` | 25 | Volume agregado máximo permitido |

### Propriedades de trading

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Valor do point do símbolo |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Preço do tick calculado para posição |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Preço do tick calculado para lucro |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Preço do tick calculado para perda |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Variação mínima de preço |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Tamanho do contrato de trade |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Juros acumulados |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Valor de face |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Taxa de liquidez |

### Taxas de swap

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Valor do swap long |
| `SYMBOL_SWAP_SHORT` | 27 | Valor do swap short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Valor do swap para domingo |
| `SYMBOL_SWAP_MONDAY` | 29 | Valor do swap para segunda-feira |
| `SYMBOL_SWAP_TUESDAY` | 30 | Valor do swap para terça-feira |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Valor do swap para quarta-feira |
| `SYMBOL_SWAP_THURSDAY` | 32 | Valor do swap para quinta-feira |
| `SYMBOL_SWAP_FRIDAY` | 33 | Valor do swap para sexta-feira |
| `SYMBOL_SWAP_SATURDAY` | 34 | Valor do swap para sábado |

### Requisitos de margem

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Margem inicial |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Margem de manutenção |
| `SYMBOL_MARGIN_HEDGED` | 48 | Margem hedged |

### Propriedades da session

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Volume total da session atual |
| `SYMBOL_SESSION_TURNOVER` | 38 | Giro total da session atual |
| `SYMBOL_SESSION_INTEREST` | 39 | Open interest total |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Volume atual de ordens de compra |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Volume atual de ordens de venda |
| `SYMBOL_SESSION_OPEN` | 42 | Preço de abertura da session atual |
| `SYMBOL_SESSION_CLOSE` | 43 | Preço de fechamento da session atual |
| `SYMBOL_SESSION_AW` | 44 | Preço médio ponderado |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Preço de liquidação da session atual |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Preço mínimo da session atual |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Preço máximo da session atual |

### Análise de preços e opções

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Preço de strike da opção |
| `SYMBOL_PRICE_CHANGE` | 49 | Variação de preço em % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Volatilidade de preço em % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Preço teórico da opção |
| `SYMBOL_PRICE_DELTA` | 52 | Delta da opção/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta da opção/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma da opção/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega da opção/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho da opção/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega da opção/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Sensibilidade da opção/warrant |
| `SYMBOL_COUNT` | 59 | Contagem total de propriedades |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Acesse as constantes de preço
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Use na chamada do método
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Disponibilidade de propriedades:** Nem todas as propriedades estão disponíveis para todos os símbolos. Consulte a documentação do broker para propriedades específicas de cada símbolo.
* **Valores de tick:** Use as propriedades `SYMBOL_TRADE_TICK_VALUE` para cálculos precisos de lucro/perda.
* **Limites de volume:** Verifique sempre `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` e `SYMBOL_VOLUME_STEP` antes de enviar ordens.

---

## 🔗 Exemplos de uso

### 1) Obter os preços BID e ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha o preço BID (formato curto - recomendado)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Obtenha o preço ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Calcule o spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Obter os limites de volume para trading

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Obtém as restrições de volume de um símbolo"""

    # Obtenha o volume mínimo
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Obtenha o volume máximo
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Obtenha o passo de volume
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Limites de volume para {symbol}:")
    print(f"  Mín: {min_vol_data.value:.2f} lots")
    print(f"  Máx: {max_vol_data.value:.2f} lots")
    print(f"  Passo: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Uso:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Obter as taxas de swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Obtém as taxas de swap long e short"""

    # Obtenha o swap long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Obtenha o swap short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap para {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Uso:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Obter o tamanho do tick e o tamanho do contrato

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Obtém o tamanho do tick e o tamanho do contrato para cálculos precisos"""

    # Obtenha o tamanho do tick (variação mínima de preço)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Obtenha o tamanho do contrato
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Obtenha o valor do point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Especificações de trading para {symbol}:")
    print(f"  Tamanho do tick: {tick_size_data.value}")
    print(f"  Tamanho do contrato: {contract_size_data.value}")
    print(f"  Valor do point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Uso:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Verificar se o preço está dentro dos limites da session

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Verifica se o preço está dentro dos limites da session atual"""

    # Obtenha os limites de preço da session
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] O preço {price} está dentro dos limites [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] O preço {price} está fora dos limites [{min_price}, {max_price}]")
        return False

# Uso:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Padrões comuns

### Validar o volume antes da ordem

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Valida que o volume atende aos requisitos do símbolo"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Verifique o intervalo
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} fora do intervalo [{min_vol}, {max_vol}]")
        return False

    # Verifique o passo
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] O volume {volume} não corresponde ao passo {step}")
        return False

    return True
```

### Obter o preço de mercado atual

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Obtém o preço de mercado atual para compra ou venda"""

    if side.upper() == "BUY":
        # Para ordens de compra, use o preço ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Para ordens de venda, use o preço BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Veja também

* [symbol_info_integer](./symbol_info_integer.md) - Obtém propriedades integer
* [symbol_info_string](./symbol_info_string.md) - Obtém propriedades string
* [symbol_params_many](./symbol_params_many.md) - Obtém todos os parâmetros do símbolo de uma vez
