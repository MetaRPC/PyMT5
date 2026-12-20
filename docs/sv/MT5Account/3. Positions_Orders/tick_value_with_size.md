# Hämta tick-värde och kontraktsstorlek för symboler

> **Begäran:** information om tick-värde och kontraktsstorlek för flera symboler.

**API-information:**

* **API på låg nivå:** `MT5Account.tick_value_with_size(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `TickValueWithSize` (definierad i `mt5-term-api-account-helper.proto`)
* **Enums i denna metod:** 0 enums (enkel datastruktur)

### RPC

* **Tjänst:** `mt5_term_api.AccountHelper`
* **Metod:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Klient på låg nivå (genererad):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta tick-värden och kontraktsstorlekar för flera symboler i ett enda anrop.
* **Varför du behöver det.** Beräkna positionsvärde, marginalkrav och vinst/förlust i kontots valuta.
* **När du ska använda det.** Använd det före handel för att förstå tick-värde och kontraktsstorlek för riskberäkning.

---

## 🎯 Syfte

Använd det för att hämta viktiga handelsparametrar:

* Hämta tick-värde (värdet av en tick-rörelse)
* Hämta tick size (minsta prisförändring)
* Hämta kontraktsstorlek (lotstorlek)
* Beräkna vinst/förlust per tick
* Förstå marginalkrav
* Fråga flera symboler effektivt i en batch

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**-> [tick_value_with_size - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Metodsignatur

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Begäranmeddelande:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (obligatorisk) | Lista med symbolnamn att fråga                       |
| `deadline`    | `datetime` (valfri)     | Tidsgräns för gRPC-anropet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

**Användning:**

```python
from datetime import datetime, timedelta, timezone

# Fråga flera symboler
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Utdata - `TickValueWithSizeData`

| Fält                     | Typ                       | Python-typ             | Beskrivning                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Lista med info om tick-värde/storlek per symbol |

**Varje TickSizeSymbol innehåller:**

| Fält                   | Typ      | Python-typ  | Beskrivning                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Index i resultatuppsättningen                        |
| `Name`                 | `string` | `str`       | Symbolnamn                                           |
| `TradeTickValue`       | `double` | `float`     | Tick-värde (för både vinst och förlust)              |
| `TradeTickValueProfit` | `double` | `float`     | Tick-värde för vinstberäkning                        |
| `TradeTickValueLoss`   | `double` | `float`     | Tick-värde för förlustberäkning                      |
| `TradeTickSize`        | `double` | `float`     | Minsta prisförändring (tick size)                    |
| `TradeContractSize`    | `double` | `float`     | Kontraktsstorlek (lotstorlek, t.ex. 100000 för EURUSD) |

---

## 🧩 Anteckningar och tips

* **Batch-fråga:** Fråga flera symboler i ett enda anrop för effektivitet.
* **Tick-värde:** Värdet i kontots valuta av en tick-rörelse.
* **Kontraktsstorlek:** Storleken på en standardlot (t.ex. 100000 enheter för EURUSD).
* **Vinst/förlust-beräkning:** Använd tick-värde och tick size för att beräkna P/L per pip/tick.
* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel.
* **Anslutning krävs:** Anropa `connect_by_host_port()` eller `connect_by_server_name()` först.
* **Trådsäkerhet:** Säker att anropa samtidigt från flera asyncio-uppgifter.

---

## 🔗 Användningsexempel

### 1) Hämta tick-värden för flera symboler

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
            print(f"  Tick-värde: ${info.TradeTickValue:.2f}")
            print(f"  Tick size: {info.TradeTickSize}")
            print(f"  Kontraktsstorlek: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Beräkna vinst per pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Beräkna vinst per pip för angiven symbol och volym"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolen {symbol} hittades inte")

    info = data.symbol_tick_size_infos[0]

    # Beräkna vinst per pip (förutsatt 10 ticks per pip för de flesta par)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volym: {lots} lots")
    print(f"  Vinst per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Användning:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Beräkna marginalkrav

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Beräkna marginalkrav för en position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolen {symbol} hittades inte")

    info = data.symbol_tick_size_infos[0]

    # Marginal = (Kontraktsstorlek * Lots * Pris) / Hävstång
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Marginalberäkning för {symbol}:")
    print(f"  Volym: {lots} lots")
    print(f"  Pris: {price}")
    print(f"  Hävstång: 1:{leverage}")
    print(f"  Kontraktsstorlek: {info.TradeContractSize:.0f}")
    print(f"  Nödvändig marginal: ${margin:.2f}")

    return margin

# Användning:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Hämta tick-info för alla större par

```python
async def get_major_pairs_info(account: MT5Account):
    """Hämta info om tick-värde för de större valutaparen"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nTick-information för större par:")
    print(f"{'Symbol':<10} {'Tick-värde':<12} {'Tick size':<12} {'Kontraktsstorlek':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Användning:
await get_major_pairs_info(account)
```

### 5) Beräkna positionsvärde

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Beräkna totalt positionsvärde"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolen {symbol} hittades inte")

    info = data.symbol_tick_size_infos[0]

    # Positionsvärde = Kontraktsstorlek * Lots * Pris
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

    print(f"\nBeräkning av positionsvärde:")
    print(f"  Symbol: {symbol}")
    print(f"  Volym: {lots} lots")
    print(f"  Pris: {price}")
    print(f"  Kontraktsstorlek: {info.TradeContractSize:.0f}")
    print(f"  Positionsvärde: ${position_value:,.2f}")

    return result

# Användning:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Jämför tick-värden mellan symboler

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Jämför tick-värden mellan flera symboler"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sortera efter tick-värde
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymboler sorterade efter tick-värde:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Användning:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Beräkna stop loss-avstånd

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Beräkna maximalt SL-avstånd för angiven maxförlust"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolen {symbol} hittades inte")

    info = data.symbol_tick_size_infos[0]

    # Beräkna tillåtna pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop loss-beräkning för {symbol}:")
    print(f"  Volym: {lots} lots")
    print(f"  Maxförlust: ${max_loss:.2f}")
    print(f"  Vinst per pip: ${profit_per_pip:.2f}")
    print(f"  Max SL-avstånd: {max_pips:.1f} pips")

    return max_pips

# Användning:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Validera att symboler finns

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Kontrollera vilka symboler som är giltiga och tillgängliga"""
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

    print(f"\nSymbolvalidering:")
    print(f"  Giltiga symboler: {valid}")
    if invalid:
        print(f"  Ogiltiga symboler: {invalid}")

    return result

# Användning:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Vanliga mönster

### Hämta tick-värde för en enskild symbol

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Hämta tick-värde för en enskild symbol"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Beräkna risk per position

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Beräkna riskbelopp för en position med SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Se även

* [opened_orders](./opened_orders.md) - Hämta positioner som för närvarande är öppna
* [positions_total](./positions_total.md) - Hämta antal öppna positioner
