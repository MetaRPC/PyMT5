# Obter o Valor de Tick e o Tamanho do Contrato dos Símbolos

> **Solicitação:** informações de valor de tick e tamanho de contrato para múltiplos símbolos.

**Informações da API:**

* **API de baixo nível:** `MT5Account.tick_value_with_size(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountHelper`
* **Definição proto:** `TickValueWithSize` (definida em `mt5-term-api-account-helper.proto`)
* **Enums neste método:** 0 enums (estrutura de dados simples)

### RPC

* **Serviço:** `mt5_term_api.AccountHelper`
* **Método:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Cliente de baixo nível (gerado):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém os valores de tick e os tamanhos de contrato de múltiplos símbolos em uma só chamada.
* **Por que você precisa.** Calcular o valor da posição, os requisitos de margem e o lucro/prejuízo na moeda da conta.
* **Quando usar.** Use antes de operar para entender o valor de tick e o tamanho do contrato no cálculo de risco.

---

## 🎯 Propósito

Use-o para obter parâmetros críticos de trading:

* Obter o valor de tick (valor do movimento de um tick)
* Obter o tick size (mudança mínima de preço)
* Obter o tamanho do contrato (tamanho do lote)
* Calcular o lucro/prejuízo por tick
* Entender os requisitos de margem
* Consultar múltiplos símbolos em lote de forma eficiente

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Assinatura do método

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Mensagem de solicitação:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Mensagem de resposta:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (obrigatório) | Lista de nomes de símbolos a consultar                |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime em UTC)         |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                 |

**Uso:**

```python
from datetime import datetime, timedelta, timezone

# Consulta múltiplos símbolos
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Saída - `TickValueWithSizeData`

| Campo                    | Tipo                      | Tipo Python            | Descrição                                |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Lista de informações de valor/tamanho de tick por símbolo |

**Cada TickSizeSymbol contém:**

| Campo                  | Tipo     | Tipo Python | Descrição                                            |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Índice no conjunto de resultados                     |
| `Name`                 | `string` | `str`       | Nome do símbolo                                      |
| `TradeTickValue`       | `double` | `float`     | Valor de tick (para lucro e prejuízo)                |
| `TradeTickValueProfit` | `double` | `float`     | Valor de tick para cálculo de lucro                  |
| `TradeTickValueLoss`   | `double` | `float`     | Valor de tick para cálculo de prejuízo               |
| `TradeTickSize`        | `double` | `float`     | Mudança mínima de preço (tick size)                  |
| `TradeContractSize`    | `double` | `float`     | Tamanho do contrato (tamanho do lote, ex.: 100000 para EURUSD) |

---

## 🧩 Notas e dicas

* **Consulta em lote:** Consulte múltiplos símbolos em uma só chamada para maior eficiência.
* **Valor de tick:** O valor, na moeda da conta, do movimento de um tick.
* **Tamanho do contrato:** O tamanho de um lote padrão (ex.: 100000 unidades para EURUSD).
* **Cálculo de lucro/prejuízo:** Use o valor de tick e o tick size para calcular o P/L por pip/tick.
* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC.
* **Conexão obrigatória:** Chame `connect_by_host_port()` ou `connect_by_server_name()` primeiro.
* **Segurança de threads:** Seguro para chamar concorrentemente a partir de múltiplas tasks asyncio.

---

## 🔗 Exemplos de uso

### 1) Obter os valores de tick de múltiplos símbolos

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tick Value: ${info.TradeTickValue:.2f}")
            print(f"  Tick Size: {info.TradeTickSize}")
            print(f"  Tamanho do Contrato: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Calcular o lucro por pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Calcula o lucro por pip para o símbolo e o volume informados"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calcula o lucro por pip (assumindo 10 ticks por pip na maioria dos pares)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Lucro por pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Uso:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Calcular o requisito de margem

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Calcula o requisito de margem para a posição"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margem = (Tamanho do Contrato * Lots * Preço) / Alavancagem
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Cálculo de margem para {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Preço: {price}")
    print(f"  Alavancagem: 1:{leverage}")
    print(f"  Tamanho do Contrato: {info.TradeContractSize:.0f}")
    print(f"  Margem necessária: ${margin:.2f}")

    return margin

# Uso:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Obter as informações de tick de todos os principais pares

```python
async def get_major_pairs_info(account: MT5Account):
    """Obtém as informações de valor de tick dos principais pares de moedas"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nInformações de Tick dos Principais Pares:")
    print(f"{'Símbolo':<10} {'Tick Value':<12} {'Tick Size':<12} {'Tamanho do Contrato':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Uso:
await get_major_pairs_info(account)
```

### 5) Calcular o valor da posição

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Calcula o valor total da posição"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Valor da posição = Tamanho do Contrato * Lots * Preço
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nCálculo do Valor da Posição:")
    print(f"  Símbolo: {symbol}")
    print(f"  Volume: {lots} lots")
    print(f"  Preço: {price}")
    print(f"  Tamanho do Contrato: {info.TradeContractSize:.0f}")
    print(f"  Valor da Posição: ${position_value:,.2f}")

    return result

# Uso:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Comparar os valores de tick entre símbolos

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Compara os valores de tick entre múltiplos símbolos"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Ordena por valor de tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSímbolos ordenados por valor de tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} por tick")

    return sorted_infos

# Uso:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Calcular a distância do stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calcula a distância máxima do SL para um prejuízo máximo informado"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calcula os pips permitidos
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCálculo de Stop Loss para {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Prejuízo máximo: ${max_loss:.2f}")
    print(f"  Lucro por pip: ${profit_per_pip:.2f}")
    print(f"  Distância máxima do SL: {max_pips:.1f} pips")

    return max_pips

# Uso:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Validar se os símbolos existem

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Verifica quais símbolos são válidos e estão disponíveis"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nValidação de Símbolos:")
    print(f"  Símbolos válidos: {valid}")
    if invalid:
        print(f"  Símbolos inválidos: {invalid}")

    return result

# Uso:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Padrões comuns

### Obter o valor de tick de um único símbolo

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Obtém o valor de tick de um único símbolo"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Calcular o risco por posição

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Calcula o valor de risco da posição com SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Veja também

* [opened_orders](./opened_orders.md) - Obtém as posições atualmente abertas
* [positions_total](./positions_total.md) - Obtém a contagem de posições abertas
