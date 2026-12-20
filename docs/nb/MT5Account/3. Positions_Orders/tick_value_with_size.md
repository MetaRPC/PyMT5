# Hente tick-verdi og kontraktstørrelse for symboler

> **Forespørsel:** informasjon om tick-verdi og kontraktstørrelse for flere symboler.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.tick_value_with_size(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definisjon:** `TickValueWithSize` (definert i `mt5-term-api-account-helper.proto`)
* **Enum i denne metoden:** 0 enum (enkel datastruktur)

### RPC

* **Tjeneste:** `mt5_term_api.AccountHelper`
* **Metode:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Lavnivåklient (generert):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent tick-verdier og kontraktstørrelser for flere symboler i ett kall.
* **Hvorfor du trenger det.** Beregn posisjonsverdi, margin-krav og fortjeneste/tap i kontovaluta.
* **Når du bruker den.** Bruk før handel for å forstå tick-verdi og kontraktstørrelse til risikoberegning.

---

## 🎯 Formål

Bruk den til å hente kritiske handelsparametere:

* Hent tick-verdi (verdien av én tick-bevegelse)
* Hent tick-størrelse (minste prisendring)
* Hent kontraktstørrelse (lot-størrelse)
* Beregn fortjeneste/tap per tick
* Forstå margin-krav
* Spør flere symboler effektivt i én batch

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [tick_value_with_size - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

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

**Forespørselsmelding:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (påkrevd)   | Liste med symbolnavn å spørre etter                     |
| `deadline`    | `datetime` (valgfri)   | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

**Bruk:**

```python
from datetime import datetime, timedelta, timezone

# Spør flere symboler
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Utdata - `TickValueWithSizeData`

| Felt                     | Type                      | Python-type            | Beskrivelse                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Liste med tick-verdi/størrelse per symbol |

**Hver TickSizeSymbol inneholder:**

| Felt                   | Type     | Python-type | Beskrivelse                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Indeks i resultatsettet                              |
| `Name`                 | `string` | `str`       | Symbolnavn                                           |
| `TradeTickValue`       | `double` | `float`     | Tick-verdi (for både fortjeneste og tap)             |
| `TradeTickValueProfit` | `double` | `float`     | Tick-verdi for fortjenesteberegning                  |
| `TradeTickValueLoss`   | `double` | `float`     | Tick-verdi for tapsberegning                         |
| `TradeTickSize`        | `double` | `float`     | Minste prisendring (tick-størrelse)                  |
| `TradeContractSize`    | `double` | `float`     | Kontraktstørrelse (lot-størrelse, f.eks. 100000 for EURUSD) |

---

## 🧩 Merknader og tips

* **Batch-spørring:** Spør flere symboler i ett kall for effektivitet.
* **Tick-verdi:** Verdien i kontovaluta av én tick-bevegelse.
* **Kontraktstørrelse:** Størrelsen på én standard lot (f.eks. 100000 enheter for EURUSD).
* **Beregning av fortjeneste/tap:** Bruk tick-verdi og tick-størrelse for å beregne P/L per pip/tick.
* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil.
* **Tilkobling kreves:** Kall `connect_by_host_port()` eller `connect_by_server_name()` først.
* **Trådsikkerhet:** Trygt å kalle samtidig fra flere asyncio-oppgaver.

---

## 🔗 Brukseksempler

### 1) Hent tick-verdier for flere symboler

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
            print(f"  Tick-verdi: ${info.TradeTickValue:.2f}")
            print(f"  Tick-størrelse: {info.TradeTickSize}")
            print(f"  Kontraktstørrelse: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Beregn fortjeneste per pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Beregn fortjeneste per pip for gitt symbol og volum"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ble ikke funnet")

    info = data.symbol_tick_size_infos[0]

    # Beregn fortjeneste per pip (antar 10 ticks per pip for de fleste par)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volum: {lots} lot")
    print(f"  Fortjeneste per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Bruk:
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
    """Beregn margin-krav for posisjon"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ble ikke funnet")

    info = data.symbol_tick_size_infos[0]

    # Margin = (Kontraktstørrelse * Lot * Pris) / Leverage
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Margin-beregning for {symbol}:")
    print(f"  Volum: {lots} lot")
    print(f"  Pris: {price}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Kontraktstørrelse: {info.TradeContractSize:.0f}")
    print(f"  Nødvendig margin: ${margin:.2f}")

    return margin

# Bruk:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Hent tick-info for alle store par

```python
async def get_major_pairs_info(account: MT5Account):
    """Hent tick-verdiinfo for store valutapar"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nTick-informasjon for store par:")
    print(f"{'Symbol':<10} {'Tick-verdi':<12} {'Tick-størrelse':<14} {'Kontraktstørrelse':<18}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<14} {info.TradeContractSize:<18.0f}")

    return data

# Bruk:
await get_major_pairs_info(account)
```

### 5) Beregn posisjonsverdi

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Beregn total posisjonsverdi"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ble ikke funnet")

    info = data.symbol_tick_size_infos[0]

    # Posisjonsverdi = Kontraktstørrelse * Lot * Pris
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

    print(f"\nBeregning av posisjonsverdi:")
    print(f"  Symbol: {symbol}")
    print(f"  Volum: {lots} lot")
    print(f"  Pris: {price}")
    print(f"  Kontraktstørrelse: {info.TradeContractSize:.0f}")
    print(f"  Posisjonsverdi: ${position_value:,.2f}")

    return result

# Bruk:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Sammenlign tick-verdier på tvers av symboler

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Sammenlign tick-verdier på tvers av flere symboler"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sorter etter tick-verdi
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymboler sortert etter tick-verdi:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Bruk:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Beregn stop loss-avstand

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Beregn maksimal SL-avstand for gitt maksimalt tap"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ble ikke funnet")

    info = data.symbol_tick_size_infos[0]

    # Beregn tillatte pip
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss-beregning for {symbol}:")
    print(f"  Volum: {lots} lot")
    print(f"  Maks tap: ${max_loss:.2f}")
    print(f"  Fortjeneste per pip: ${profit_per_pip:.2f}")
    print(f"  Maks SL-avstand: {max_pips:.1f} pip")

    return max_pips

# Bruk:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Valider at symbolene finnes

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Sjekk hvilke symboler som er gyldige og tilgjengelige"""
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

# Bruk:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Vanlige mønstre

### Hent tick-verdi for ett symbol

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Hent tick-verdi for ett symbol"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Beregn risiko per posisjon

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Beregn risikobeløp for posisjon med SL"""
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

* [opened_orders](./opened_orders.md) - Hent åpne posisjoner akkurat nå
* [positions_total](./positions_total.md) - Hent antall åpne posisjoner
