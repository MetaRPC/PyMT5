# Tick-waarde en contractgrootte voor symbolen ophalen

> **Verzoek:** informatie over de tick-waarde en contractgrootte voor meerdere symbolen.

**API-informatie:**

* **Low-level API:** `MT5Account.tick_value_with_size(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountHelper`
* **Proto-definitie:** `TickValueWithSize` (gedefinieerd in `mt5-term-api-account-helper.proto`)
* **Enums in deze methode:** 0 enums (eenvoudige datastructuur)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Low-level client (gegenereerd):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Vraag in één aanroep tick-waarden en contractgroottes voor meerdere symbolen op.
* **Waarom je het nodig hebt.** Positiewaarde, margevereisten en winst/verlies in de accountvaluta berekenen.
* **Wanneer te gebruiken.** Gebruik het vóór het handelen om de tick-waarde en contractgrootte voor risicoberekening te begrijpen.

---

## 🎯 Doel

Gebruik het om cruciale handelsparameters op te halen:

* Tick-waarde ophalen (waarde van een beweging van één tick)
* Tick size ophalen (minimale prijsverandering)
* Contractgrootte ophalen (lotgrootte)
* Winst/verlies per tick berekenen
* Margevereisten begrijpen
* Meerdere symbolen efficiënt in één batch opvragen

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Methodehandtekening

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Verzoekbericht:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (verplicht) | Lijst met symboolnamen om op te vragen                  |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)           |
| `cancellation_event` | `asyncio.Event` (optioneel) | Event om de operatie te annuleren                 |

**Gebruik:**

```python
from datetime import datetime, timedelta, timezone

# Meerdere symbolen opvragen
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Uitvoer - `TickValueWithSizeData`

| Veld                     | Type                      | Python-type            | Beschrijving                             |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Lijst met tick-waarde-/tick size-informatie per symbool |

**Elke TickSizeSymbol bevat:**

| Veld                   | Type     | Python-type | Beschrijving                                         |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Index in de resultaatset                             |
| `Name`                 | `string` | `str`       | Symboolnaam                                          |
| `TradeTickValue`       | `double` | `float`     | Tick-waarde (voor zowel winst als verlies)           |
| `TradeTickValueProfit` | `double` | `float`     | Tick-waarde voor de winstberekening                  |
| `TradeTickValueLoss`   | `double` | `float`     | Tick-waarde voor de verliesberekening                |
| `TradeTickSize`        | `double` | `float`     | Minimale prijsverandering (tick size)                |
| `TradeContractSize`    | `double` | `float`     | Contractgrootte (lotgrootte, bijv. 100000 voor EURUSD) |

---

## 🧩 Opmerkingen & tips

* **Batch-query:** vraag meerdere symbolen in één aanroep op voor efficiëntie.
* **Tick-waarde:** de waarde in de accountvaluta van een beweging van één tick.
* **Contractgrootte:** de grootte van één standaardlot (bijv. 100000 eenheden voor EURUSD).
* **Winst-/verliesberekening:** gebruik de tick-waarde en tick size om de P/L per pip/tick te berekenen.
* **Automatische herverbinding:** ingebouwde bescherming tegen tijdelijke gRPC-fouten.
* **Verbinding vereist:** roep eerst `connect_by_host_port()` of `connect_by_server_name()` aan.
* **Thread-veiligheid:** veilig om gelijktijdig aan te roepen vanuit meerdere asyncio-taken.

---

## 🔗 Gebruiksvoorbeelden

### 1) Tick-waarden voor meerdere symbolen ophalen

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
            print(f"  Tick-waarde: ${info.TradeTickValue:.2f}")
            print(f"  Tick size: {info.TradeTickSize}")
            print(f"  Contractgrootte: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) De winst per pip berekenen

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """De winst per pip berekenen voor het opgegeven symbool en volume"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbool {symbol} niet gevonden")

    info = data.symbol_tick_size_infos[0]

    # De winst per pip berekenen (uitgaande van 10 ticks per pip voor de meeste paren)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Winst per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Gebruik:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) De vereiste marge berekenen

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """De vereiste marge voor een positie berekenen"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbool {symbol} niet gevonden")

    info = data.symbol_tick_size_infos[0]

    # Marge = (Contractgrootte * Lots * Prijs) / Hefboom
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Margeberekening voor {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Prijs: {price}")
    print(f"  Hefboom: 1:{leverage}")
    print(f"  Contractgrootte: {info.TradeContractSize:.0f}")
    print(f"  Vereiste marge: ${margin:.2f}")

    return margin

# Gebruik:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Tick-informatie voor alle belangrijke paren ophalen

```python
async def get_major_pairs_info(account: MT5Account):
    """Tick-waarde-informatie voor de belangrijkste valutaparen ophalen"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nTick-informatie van de belangrijkste paren:")
    print(f"{'Symbool':<10} {'Tick-waarde':<12} {'Tick size':<12} {'Contractgrootte':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Gebruik:
await get_major_pairs_info(account)
```

### 5) De positiewaarde berekenen

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """De totale positiewaarde berekenen"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbool {symbol} niet gevonden")

    info = data.symbol_tick_size_infos[0]

    # Positiewaarde = Contractgrootte * Lots * Prijs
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

    print(f"\nBerekening van de positiewaarde:")
    print(f"  Symbool: {symbol}")
    print(f"  Volume: {lots} lots")
    print(f"  Prijs: {price}")
    print(f"  Contractgrootte: {info.TradeContractSize:.0f}")
    print(f"  Positiewaarde: ${position_value:,.2f}")

    return result

# Gebruik:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Tick-waarden tussen symbolen vergelijken

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """De tick-waarden van meerdere symbolen vergelijken"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sorteren op tick-waarde
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymbolen gesorteerd op tick-waarde:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Gebruik:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) De stop loss-afstand berekenen

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """De maximale SL-afstand berekenen voor het opgegeven maximale verlies"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbool {symbol} niet gevonden")

    info = data.symbol_tick_size_infos[0]

    # Het toegestane aantal pips berekenen
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss-berekening voor {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Maximaal verlies: ${max_loss:.2f}")
    print(f"  Winst per pip: ${profit_per_pip:.2f}")
    print(f"  Maximale SL-afstand: {max_pips:.1f} pips")

    return max_pips

# Gebruik:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Controleren of symbolen bestaan

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Controleren welke symbolen geldig en beschikbaar zijn"""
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

    print(f"\nSymboolvalidatie:")
    print(f"  Geldige symbolen: {valid}")
    if invalid:
        print(f"  Ongeldige symbolen: {invalid}")

    return result

# Gebruik:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Veelvoorkomende patronen

### De tick-waarde voor één symbool ophalen

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """De tick-waarde voor één symbool ophalen"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Het risico per positie berekenen

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Het risicobedrag voor een positie met SL berekenen"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Zie ook

* [opened_orders](./opened_orders.md) - Momenteel open posities ophalen
* [positions_total](./positions_total.md) - Het aantal open posities ophalen
