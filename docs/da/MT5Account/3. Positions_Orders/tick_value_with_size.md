# Hent tick-værdi og kontraktstørrelse for symboler

> **Anmodning:** oplysninger om tick-værdi og kontraktstørrelse for flere symboler.

**API-oplysninger:**

* **Lav-niveau-API:** `MT5Account.tick_value_with_size(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `TickValueWithSize` (defineret i `mt5-term-api-account-helper.proto`)
* **Enums i denne metode:** 0 enums (simpel datastruktur)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Lav-niveau-klient (genereret):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent tick-værdier og kontraktstørrelser for flere symboler i ét kald.
* **Hvorfor du har brug for det.** Beregn positionsværdi, margin-krav og profit/tab i kontovaluta.
* **Hvornår det skal bruges.** Brug det før handel for at forstå tick-værdi og kontraktstørrelse til risikoberegning.

---

## 🎯 Formål

Brug det til at hente kritiske handelsparametre:

* Hent tick-værdi (værdien af én tick-bevægelse)
* Hent tick-størrelse (minimal prisændring)
* Hent kontraktstørrelse (lotstørrelse)
* Beregn profit/tab pr. tick
* Forstå margin-krav
* Forespørg effektivt på flere symboler i batch

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Metodesignatur

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Anmodningsbesked:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Svarbesked:**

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

## 🔽 Input

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (påkrævet)  | Liste af symbolnavne, der skal forespørges på           |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen             |

**Brug:**

```python
from datetime import datetime, timedelta, timezone

# Forespørg på flere symboler
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Output - `TickValueWithSizeData`

| Felt                     | Type                      | Python-type            | Beskrivelse                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Liste af tick-værdi/-størrelsesinfo pr. symbol |

**Hver TickSizeSymbol indeholder:**

| Felt                   | Type     | Python-type | Beskrivelse                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Indeks i resultatsættet                              |
| `Name`                 | `string` | `str`       | Symbolnavn                                           |
| `TradeTickValue`       | `double` | `float`     | Tick-værdi (for både profit og tab)                  |
| `TradeTickValueProfit` | `double` | `float`     | Tick-værdi til profitberegning                       |
| `TradeTickValueLoss`   | `double` | `float`     | Tick-værdi til tabsberegning                         |
| `TradeTickSize`        | `double` | `float`     | Minimal prisændring (tick-størrelse)                 |
| `TradeContractSize`    | `double` | `float`     | Kontraktstørrelse (lotstørrelse, f.eks. 100000 for EURUSD) |

---

## 🧩 Noter og tips

* **Batch-forespørgsel:** Forespørg på flere symboler i ét kald for effektivitet.
* **Tick-værdi:** Værdien i kontovaluta af én tick-bevægelse.
* **Kontraktstørrelse:** Størrelsen på én standard-lot (f.eks. 100000 enheder for EURUSD).
* **Profit/tab-beregning:** Brug tick-værdi og tick-størrelse til at beregne P/L pr. pip/tick.
* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl.
* **Forbindelse påkrævet:** Kald `connect_by_host_port()` eller `connect_by_server_name()` først.
* **Trådsikkerhed:** Sikker at kalde samtidigt fra flere asyncio-opgaver.

---

## 🔗 Brugseksempler

### 1) Hent tick-værdier for flere symboler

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
            print(f"  Tick-værdi: ${info.TradeTickValue:.2f}")
            print(f"  Tick-størrelse: {info.TradeTickSize}")
            print(f"  Kontraktstørrelse: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Beregn profit pr. pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Beregn profit pr. pip for et givet symbol og volumen"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ikke fundet")

    info = data.symbol_tick_size_infos[0]

    # Beregn profit pr. pip (antager 10 ticks pr. pip for de fleste par)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volumen: {lots} lots")
    print(f"  Profit pr. pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Brug:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Beregn margin-krav

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Beregn margin-krav for en position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ikke fundet")

    info = data.symbol_tick_size_infos[0]

    # Margin = (kontraktstørrelse * lots * pris) / gearing
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Margin-beregning for {symbol}:")
    print(f"  Volumen: {lots} lots")
    print(f"  Pris: {price}")
    print(f"  Gearing: 1:{leverage}")
    print(f"  Kontraktstørrelse: {info.TradeContractSize:.0f}")
    print(f"  Krævet margin: ${margin:.2f}")

    return margin

# Brug:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Hent tick-info for alle større par

```python
async def get_major_pairs_info(account: MT5Account):
    """Hent tick-værdiinfo for de større valutapar"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nTick-oplysninger for større par:")
    print(f"{'Symbol':<10} {'Tick-værdi':<12} {'Tick-størrelse':<12} {'Kontraktstørrelse':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Brug:
await get_major_pairs_info(account)
```

### 5) Beregn positionsværdi

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Beregn samlet positionsværdi"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ikke fundet")

    info = data.symbol_tick_size_infos[0]

    # Positionsværdi = kontraktstørrelse * lots * pris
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

    print(f"\nBeregning af positionsværdi:")
    print(f"  Symbol: {symbol}")
    print(f"  Volumen: {lots} lots")
    print(f"  Pris: {price}")
    print(f"  Kontraktstørrelse: {info.TradeContractSize:.0f}")
    print(f"  Positionsværdi: ${position_value:,.2f}")

    return result

# Brug:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Sammenlign tick-værdier på tværs af symboler

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Sammenlign tick-værdier på tværs af flere symboler"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sorter efter tick-værdi
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymboler sorteret efter tick-værdi:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} pr. tick")

    return sorted_infos

# Brug:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Beregn stop loss-afstand

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Beregn maksimal SL-afstand for et givet maksimalt tab"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ikke fundet")

    info = data.symbol_tick_size_infos[0]

    # Beregn tilladte pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss-beregning for {symbol}:")
    print(f"  Volumen: {lots} lots")
    print(f"  Maks. tab: ${max_loss:.2f}")
    print(f"  Profit pr. pip: ${profit_per_pip:.2f}")
    print(f"  Maks. SL-afstand: {max_pips:.1f} pips")

    return max_pips

# Brug:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Valider, at symboler findes

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Tjek, hvilke symboler der er gyldige og tilgængelige"""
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
    print(f"  Gyldige symboler: {valid}")
    if invalid:
        print(f"  Ugyldige symboler: {invalid}")

    return result

# Brug:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Almindelige mønstre

### Hent tick-værdi for et enkelt symbol

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Hent tick-værdi for et enkelt symbol"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Beregn risiko pr. position

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Beregn risikobeløb for en position med SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Se også

* [opened_orders](./opened_orders.md) - Hent aktuelt åbne positioner
* [positions_total](./positions_total.md) - Hent antal åbne positioner
