# Tickérték és szerződés méret szimbólumokhoz

> **Kérés:** tickérték és szerződés méret több szimbólumhoz egy hívásban.

**API információk:**

* **Alacsony szintű API:** `MT5Account.tick_value_with_size(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountHelper`
* **Proto definíció:** `TickValueWithSize` (definiálva: `mt5-term-api-account-helper.proto`)
* **Enumok ebben a metódusban:** 0 (egyszerű adatszerkezet)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Alacsony szintű kliens (generált):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Tickértékek és szerződés méretek több szimbólumhoz egy hívásban.
* **Miért kell.** Pozícióérték, margin és P/L számítás a számla devizájában.
* **Mikor használd.** Kereskedés előtt: tickérték és szerződés méret a kockázatszámításhoz.

---

## 🎯 Cél

Kritikus kereskedési paraméterek:

* Tickérték (egy tick mozgás értéke)
* Tick méret (minimális árváltozás)
* Szerződés méret (lot méret)
* Profit/loss tickenként
* Margin követelmények megértése
* Több szimbólum batch lekérdezése

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [tick_value_with_size – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Metódus szignatúra

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Kérés üzenet:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (kötelező)  | Lekérdezendő szimbólumnevek listája                           |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

**Használat:**

```python
from datetime import datetime, timedelta, timezone

# Több szimbólum
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Kimenet – `TickValueWithSizeData`

| Mező                    | Típus                      | Python típus            | Leírás                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Tick érték/méret infó szimbólumonként |

**Minden TickSizeSymbol tartalmazza:**

| Mező                  | Típus     | Python típus | Leírás                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Index az eredményben                              |
| `Name`                 | `string` | `str`       | Szimbólumnév                                          |
| `TradeTickValue`       | `double` | `float`     | Tickérték (profit és loss egyaránt)                |
| `TradeTickValueProfit` | `double` | `float`     | Tickérték profit számításhoz                    |
| `TradeTickValueLoss`   | `double` | `float`     | Tickérték veszteség számításhoz                      |
| `TradeTickSize`        | `double` | `float`     | Minimális árváltozás (tick méret)                     |
| `TradeContractSize`    | `double` | `float`     | Szerződés méret (lot méret, pl. 100000 EURUSD-nél)    |

---

## 🧩 Megjegyzések és tippek

* **Batch lekérdezés:** Több szimbólum egy hívásban – hatékonyabb.
* **Tickérték:** Egy tick mozgás értéke a számla devizájában.
* **Szerződés méret:** Egy standard lot mérete (pl. 100000 egység EURUSD-nél).
* **P/L számítás:** Tickérték és tick méret alapján pip/tick-enkénti profit.
* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen.
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Szálbiztonság:** Párhuzamos asyncio hívások engedélyezettek.

---

## 🔗 Használati példák

### 1) Tickértékek több szimbólumhoz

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
            print(f"  Contract Size: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Profit pipenként

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Profit pipenként adott szimbólum és volumen mellett"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Profit pipenként (több párnál ~10 tick/pip)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Használat:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Margin követelmény

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Margin követelmény pozícióhoz"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margin = (Szerződés méret * Lot * Ár) / Tőkeáttétel
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Margin calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Price: {price}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Required Margin: ${margin:.2f}")

    return margin

# Használat:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Fő devizapárok tick infója

```python
async def get_major_pairs_info(account: MT5Account):
    """Tickérték fő devizapárokhoz"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nMajor Pairs Tick Information:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Használat:
await get_major_pairs_info(account)
```

### 5) Pozíció érték

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Teljes pozícióérték számítása"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Pozíció érték = Szerződés méret * Lot * Ár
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

    print(f"\nPosition Value Calculation:")
    print(f"  Symbol: {symbol}")
    print(f"  Volume: {lots} lots")
    print(f"  Price: {price}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Position Value: ${position_value:,.2f}")

    return result

# Használat:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Tickértékek összehasonlítása

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Tickértékek több szimbólum között"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Tickérték szerinti rendezés
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymbols sorted by tick value:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Használat:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Stop loss távolság

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Maximális SL távolság adott max veszteséghez"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Engedélyezett pipok
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss Calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Max Loss: ${max_loss:.2f}")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips

# Használat:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Szimbólumok létezésének ellenőrzése

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Mely szimbólumok érvényesek és elérhetők"""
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

    print(f"\nSymbol Validation:")
    print(f"  Valid symbols: {valid}")
    if invalid:
        print(f"  Invalid symbols: {invalid}")

    return result

# Használat:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## 🔧 Gyakori minták

### Tickérték egy szimbólumhoz

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Tickérték egy szimbólumhoz"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Kockázat pozíciónként

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Kockázati összeg SL-lel"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Lásd még

* [opened_orders](./opened_orders.md) – jelenleg nyitott pozíciók
* [positions_total](./positions_total.md) – nyitott pozíciók száma