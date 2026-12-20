# Obter Taxas de Margem do Símbolo

> **Solicitação:** recupera as taxas de margem para o símbolo e o tipo de ordem.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_info_margin_rate(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolInfoMarginRate` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera as taxas de margem inicial e de manutenção para um símbolo e tipo de ordem específicos.
* **Por que você precisa.** Calcular os requisitos de margem antes de enviar ordens e entender as condições de alavancagem.
* **Quando usar.** Use antes de operar para estimar as necessidades de margem, especialmente para diferentes tipos de ordem (BUY/SELL).

---

## 🎯 Propósito

Use-o para consultar os requisitos de margem:

* Calcular a margem necessária antes de abrir posições
* Entender as diferenças de margem entre ordens BUY e SELL
* Estimar o impacto da alavancagem sobre a margem
* Validar a margem disponível antes de operar
* Comparar requisitos de margem entre símbolos
* Planejar o dimensionamento de posições com base na disponibilidade de margem

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Assinatura do método

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Mensagem de solicitação:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Entrada

| Parâmetro    | Tipo                     | Descrição                             |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (obrigatório)      | Nome do símbolo                       |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Tipo de ordem (BUY, SELL, etc.)       |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime em UTC) |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação |

---

## ⬆️ Saída

| Campo                     | Tipo     | Tipo Python | Descrição                       |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Taxa de margem inicial          |
| `maintenance_margin_rate` | `double` | `float`     | Taxa de margem de manutenção    |

**Valor de retorno:** O método retorna um objeto `SymbolInfoMarginRateData` com os campos das taxas de margem.

---

## 🧱 Enums relacionados (do proto)

> **Nota:** No código Python, use o caminho completo do enum a partir do módulo market_info.

### `ENUM_ORDER_TYPE`

Definido em `mt5-term-api-market-info.proto`.

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Ordem a mercado de compra |
| `ORDER_TYPE_SELL` | 1 | Ordem a mercado de venda |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Ordem pendente Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Ordem pendente Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Ordem pendente Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Ordem pendente Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordem pendente Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordem pendente Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Fechar por ordem oposta |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha as taxas de margem para ordens BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Taxa de margem inicial: {rates.initial_margin_rate}")
print(f"Taxa de margem de manutenção: {rates.maintenance_margin_rate}")
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Significado das taxas de margem:**
  - **Taxa de margem inicial:** A taxa usada ao abrir uma posição (multiplicada pelo valor do contrato)
  - **Taxa de margem de manutenção:** A taxa usada para manter uma posição aberta
* **Diferenças de taxa:** As ordens BUY e SELL podem ter taxas de margem diferentes para o mesmo símbolo.
* **Contas hedge:** Em contas hedge, as taxas de margem costumam ser as mesmas para BUY e SELL.
* **Contas netting:** Em contas netting, os cálculos de margem podem diferir conforme a direção da posição.
* **Cálculo:** Margem necessária = (Tamanho do contrato × Volume × Preço) × Taxa de margem
* **Tratamento de UUID:** O UUID da instância do terminal é gerado automaticamente pelo servidor se não for fornecido.
  Para controle explícito (ex.: em cenários de streaming), passe `id_=uuid4()` ao construtor.

---

## 🔗 Exemplos de uso

### 1) Obter as taxas de margem para uma ordem BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha as taxas de margem para a ordem BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Taxas de Margem da Ordem BUY:")
print(f"  Inicial: {rates.initial_margin_rate}")
print(f"  Manutenção: {rates.maintenance_margin_rate}")
```

### 2) Comparar as taxas de margem de BUY vs SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha as taxas de margem BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Obtenha as taxas de margem SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Taxas de Margem de XAUUSD:")
print(f"  BUY  - Inicial: {buy_rates.initial_margin_rate}, Manutenção: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Inicial: {sell_rates.initial_margin_rate}, Manutenção: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Mesmas taxas de margem para ambas as direções (conta hedge)")
else:
    print("  Taxas de margem diferentes (verifique o tipo de conta)")
```

### 3) Calcular a margem necessária antes de operar

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Calcula a margem necessária para abrir uma posição"""

    # Obtenha as taxas de margem
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Obtenha o tamanho do contrato
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Obtenha o preço atual (ASK para BUY, BID para SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Calcule a margem
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Uso
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margem necessária para 1.0 lot de EURUSD BUY: ${margin:.2f}")
```

### 4) Verificar se há margem suficiente disponível

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Verifica se a conta tem margem suficiente para abrir uma posição"""

    # Calcule a margem necessária (do exemplo anterior)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Obtenha a margem livre
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Verifique se é suficiente
    if free_margin >= required_margin:
        print(f"[OK] Margem suficiente:")
        print(f"  Necessária: ${required_margin:.2f}")
        print(f"  Disponível: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Margem insuficiente:")
        print(f"  Necessária: ${required_margin:.2f}")
        print(f"  Disponível: ${free_margin:.2f}")
        print(f"  Déficit: ${required_margin - free_margin:.2f}")
        return False

# Uso
if await can_open_position(account, "EURUSD", 2.0):
    print("A conta tem margem livre suficiente para abrir a posição de 2.0 lots (segundo esta estimativa)")
```

### 5) Obter as taxas de margem com timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Defina o deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Taxas de margem recuperadas: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout ou erro: {e}")
```

### 6) Comparar os requisitos de margem entre símbolos

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Compara os requisitos de margem de múltiplos símbolos"""

    print(f"{'Símbolo':<10} {'Taxa Inicial':<15} {'Taxa de Manutenção':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Uso
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Veja também

* [symbol_info_double](./symbol_info_double.md) - Obtém propriedades double do símbolo (tamanho do contrato, preços)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Calcula a margem para parâmetros de ordem específicos
* [account_info_double](../1. Account_Information/account_info_double.md) - Obtém informações de margem da conta
