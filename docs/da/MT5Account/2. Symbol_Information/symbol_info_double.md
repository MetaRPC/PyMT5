# Hent double-egenskab for symbol

> **Anmodning:** hent en egenskabsværdi af typen double for et symbol.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_double(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoDouble` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Low-level-klient (genereret):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent en enkelt egenskabsværdi af typen double for et symbol (BID, ASK, VOLUME osv.).
* **Hvorfor du har brug for det.** Hent specifikke numeriske symbolegenskaber uden at hente alle symboldata.
* **Hvornår det skal bruges.** Brug `symbol_params_many()` til flere egenskaber. Brug denne metode til forespørgsler på en enkelt egenskab.

---

## 🎯 Formål

Brug det til at forespørge specifikke double-egenskaber for symboler:

* Hent aktuelle BID/ASK-priser
* Tjek handelsvolumener
* Hent margin-krav
* Hent swap-satser
* Forespørg tick-værdier og kontraktstørrelser
* Overvåg session-priser og -grænser

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Metodesignatur

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request message:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Reply message:**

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

## 🔽 Input

| Parameter   | Type                            | Beskrivelse                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (påkrævet)                | Symbolnavn                           |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Egenskab der skal hentes (BID, ASK osv.) |
| `deadline`    | `datetime` (valgfri)   | Deadline for gRPC-kaldet (UTC-datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen               |

---

## ⬆️ Output - `SymbolInfoDoubleData`

| Felt    | Type     | Python-type | Beskrivelse                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Værdien af den forespurgte egenskab  |

**Returværdi:** Metoden returnerer et `SymbolInfoDoubleData`-objekt. Tilgå den numeriske værdi via attributten `.value`.

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** I Python-kode bruges den fulde enum-sti fra market_info-modulet.

### `SymbolInfoDoubleProperty`

Defineret i `mt5-term-api-market-info.proto`.

### Prisegenskaber

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Aktuel Bid-pris |
| `SYMBOL_BIDHIGH` | 1 | Maksimal Bid for dagen |
| `SYMBOL_BIDLOW` | 2 | Minimal Bid for dagen |
| `SYMBOL_ASK` | 3 | Aktuel Ask-pris |
| `SYMBOL_ASKHIGH` | 4 | Maksimal Ask for dagen |
| `SYMBOL_ASKLOW` | 5 | Minimal Ask for dagen |
| `SYMBOL_LAST` | 6 | Pris på seneste handel |
| `SYMBOL_LASTHIGH` | 7 | Maksimal Last for dagen |
| `SYMBOL_LASTLOW` | 8 | Minimal Last for dagen |

### Volumenegenskaber

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Reelt volumen for dagen |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Maksimalt reelt volumen for dagen |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Minimalt reelt volumen for dagen |
| `SYMBOL_VOLUME_MIN` | 22 | Minimalt volumen for en handel |
| `SYMBOL_VOLUME_MAX` | 23 | Maksimalt volumen for en handel |
| `SYMBOL_VOLUME_STEP` | 24 | Minimalt skridt for volumenændring |
| `SYMBOL_VOLUME_LIMIT` | 25 | Maksimalt tilladt samlet volumen |

### Handelsegenskaber

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Point-værdi for symbolet |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Beregnet tick-pris for position |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Beregnet tick-pris for profit |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Beregnet tick-pris for tab |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Minimal prisændring |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Kontraktstørrelse for handel |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Påløbne renter |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Pålydende værdi |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Likviditetssats |

### Swap-satser

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Long swap-værdi |
| `SYMBOL_SWAP_SHORT` | 27 | Short swap-værdi |
| `SYMBOL_SWAP_SUNDAY` | 28 | Swap-værdi for søndag |
| `SYMBOL_SWAP_MONDAY` | 29 | Swap-værdi for mandag |
| `SYMBOL_SWAP_TUESDAY` | 30 | Swap-værdi for tirsdag |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Swap-værdi for onsdag |
| `SYMBOL_SWAP_THURSDAY` | 32 | Swap-værdi for torsdag |
| `SYMBOL_SWAP_FRIDAY` | 33 | Swap-værdi for fredag |
| `SYMBOL_SWAP_SATURDAY` | 34 | Swap-værdi for lørdag |

### Margin-krav

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Startmargin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Vedligeholdelsesmargin |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedged margin |

### Session-egenskaber

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Samlet volumen for den aktuelle session |
| `SYMBOL_SESSION_TURNOVER` | 38 | Samlet omsætning for den aktuelle session |
| `SYMBOL_SESSION_INTEREST` | 39 | Samlet åben interesse |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Aktuelt volumen af buy-ordrer |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Aktuelt volumen af sell-ordrer |
| `SYMBOL_SESSION_OPEN` | 42 | Åbningspris for den aktuelle session |
| `SYMBOL_SESSION_CLOSE` | 43 | Lukkepris for den aktuelle session |
| `SYMBOL_SESSION_AW` | 44 | Gennemsnitlig vægtet pris |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Afregningspris for den aktuelle session |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Minimal pris for den aktuelle session |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Maksimal pris for den aktuelle session |

### Prisanalyse og optioner

| Constant | Value | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Strike-pris for option |
| `SYMBOL_PRICE_CHANGE` | 49 | Prisændring i % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Prisvolatilitet i % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Teoretisk optionspris |
| `SYMBOL_PRICE_DELTA` | 52 | Option/warrant delta |
| `SYMBOL_PRICE_THETA` | 53 | Option/warrant theta |
| `SYMBOL_PRICE_GAMMA` | 54 | Option/warrant gamma |
| `SYMBOL_PRICE_VEGA` | 55 | Option/warrant vega |
| `SYMBOL_PRICE_RHO` | 56 | Option/warrant rho |
| `SYMBOL_PRICE_OMEGA` | 57 | Option/warrant omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Option/warrant følsomhed |
| `SYMBOL_COUNT` | 59 | Samlet antal egenskaber |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Tilgå pris-constants
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Brug i metodekald
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **Tilgængelighed af egenskaber:** Ikke alle egenskaber er tilgængelige for alle symboler. Se brokerens dokumentation for symbolspecifikke egenskaber.
* **Tick-værdier:** Brug `SYMBOL_TRADE_TICK_VALUE`-egenskaberne til nøjagtige profit/tab-beregninger.
* **Volumengrænser:** Tjek altid `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` og `SYMBOL_VOLUME_STEP`, før du placerer ordrer.

---

## 🔗 Eksempler på brug

### 1) Hent BID- og ASK-priser

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent BID-pris (kort format - anbefales)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Hent ASK-pris
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Beregn spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Hent volumengrænser for handel

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Hent volumenbegrænsninger for et symbol"""

    # Hent minimumsvolumen
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Hent maksimumsvolumen
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Hent volumenskridt
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Volumengrænser for {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Skridt: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Brug:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Hent swap-satser

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Hent long- og short-swap-satser"""

    # Hent long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Hent short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap for {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Brug:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Hent tick-size og kontraktstørrelse

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Hent tick-size og kontraktstørrelse til præcise beregninger"""

    # Hent tick-size (minimal prisændring)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Hent kontraktstørrelse
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Hent point-værdi
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Handelsspecifikationer for {symbol}:")
    print(f"  Tick-size: {tick_size_data.value}")
    print(f"  Kontraktstørrelse: {contract_size_data.value}")
    print(f"  Point-værdi: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Brug:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Tjek om prisen er inden for session-grænserne

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Tjek om prisen er inden for de aktuelle session-grænser"""

    # Hent session-prisgrænser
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
        print(f"[OK] Prisen {price} er inden for grænserne [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Prisen {price} er uden for grænserne [{min_price}, {max_price}]")
        return False

# Brug:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Almindelige mønstre

### Validér volumen før ordre

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Validér at volumen opfylder symbolets krav"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Tjek interval
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volumen {volume} uden for intervallet [{min_vol}, {max_vol}]")
        return False

    # Tjek skridt
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volumen {volume} matcher ikke skridtet {step}")
        return False

    return True
```

### Hent aktuel markedspris

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Hent aktuel markedspris for buy eller sell"""

    if side.upper() == "BUY":
        # Til buy-ordrer bruges ASK-prisen
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Til sell-ordrer bruges BID-prisen
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Se også

* [symbol_info_integer](./symbol_info_integer.md) - Hent integer-egenskaber
* [symbol_info_string](./symbol_info_string.md) - Hent string-egenskaber
* [symbol_params_many](./symbol_params_many.md) - Hent alle symbolparametre på én gang
