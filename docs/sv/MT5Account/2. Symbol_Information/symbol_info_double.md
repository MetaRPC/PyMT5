# Hämta double-egenskap för symbol

> **Begäran:** hämta värdet för en egenskap av double-typ för en symbol.

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_double(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoDouble` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta ett enda värde av double-typ för en symbol (BID, ASK, VOLUME, osv.).
* **Varför du behöver det.** Hämta specifika numeriska symbolegenskaper utan att hämta alla symboldata.
* **När du använder det.** Använd `symbol_params_many()` för flera egenskaper. Använd den här metoden för frågor om en enda egenskap.

---

## 🎯 Syfte

Använd den för att fråga efter specifika double-egenskaper för en symbol:

* Hämta aktuella BID/ASK-priser
* Kontrollera handelsvolymer
* Hämta marginalkrav
* Hämta swap-satser
* Fråga efter tick-värden och kontraktsstorlekar
* Övervaka sessionspriser och gränser

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_info_double - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Metodsignatur

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Begäranmeddelande:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter   | Typ                             | Beskrivning                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (obligatorisk)            | Symbolnamn                           |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Egenskap att hämta (BID, ASK, osv.) |
| `deadline`    | `datetime` (valfri)   | Deadline för gRPC-anropet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen                    |

---

## ⬆️ Utdata - `SymbolInfoDoubleData`

| Field   | Type     | Python Type | Beskrivning                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Värdet för den begärda egenskapen    |

**Returvärde:** metoden returnerar ett `SymbolInfoDoubleData`-objekt. Åtkomst till det numeriska värdet sker via attributet `.value`.

## 🧱 Relaterade enums (från proto)

> **Obs!** I Python-kod använder du den fullständiga enum-sökvägen från market_info-modulen.

### `SymbolInfoDoubleProperty`

Definierad i `mt5-term-api-market-info.proto`.

### Prisegenskaper

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Aktuellt Bid-pris |
| `SYMBOL_BIDHIGH` | 1 | Högsta Bid för dagen |
| `SYMBOL_BIDLOW` | 2 | Lägsta Bid för dagen |
| `SYMBOL_ASK` | 3 | Aktuellt Ask-pris |
| `SYMBOL_ASKHIGH` | 4 | Högsta Ask för dagen |
| `SYMBOL_ASKLOW` | 5 | Lägsta Ask för dagen |
| `SYMBOL_LAST` | 6 | Pris för senaste affär |
| `SYMBOL_LASTHIGH` | 7 | Högsta Last för dagen |
| `SYMBOL_LASTLOW` | 8 | Lägsta Last för dagen |

### Volymegenskaper

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Verklig volym för dagen |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Högsta verkliga volym för dagen |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Lägsta verkliga volym för dagen |
| `SYMBOL_VOLUME_MIN` | 22 | Minsta volym för en affär |
| `SYMBOL_VOLUME_MAX` | 23 | Största volym för en affär |
| `SYMBOL_VOLUME_STEP` | 24 | Minsta volymändringssteg |
| `SYMBOL_VOLUME_LIMIT` | 25 | Högsta tillåtna sammanlagda volym |

### Handelsegenskaper

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Symbolens point-värde |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Beräknat tick-pris för position |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Beräknat tick-pris för vinst |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Beräknat tick-pris för förlust |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Minsta prisändring |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Kontraktsstorlek för handel |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Upplupen ränta |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Nominellt värde |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Likviditetsgrad |

### Swap-satser

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Swap-värde för långa positioner |
| `SYMBOL_SWAP_SHORT` | 27 | Swap-värde för korta positioner |
| `SYMBOL_SWAP_SUNDAY` | 28 | Swap-värde för söndag |
| `SYMBOL_SWAP_MONDAY` | 29 | Swap-värde för måndag |
| `SYMBOL_SWAP_TUESDAY` | 30 | Swap-värde för tisdag |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Swap-värde för onsdag |
| `SYMBOL_SWAP_THURSDAY` | 32 | Swap-värde för torsdag |
| `SYMBOL_SWAP_FRIDAY` | 33 | Swap-värde för fredag |
| `SYMBOL_SWAP_SATURDAY` | 34 | Swap-värde för lördag |

### Marginalkrav

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Initial marginal |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Underhållsmarginal |
| `SYMBOL_MARGIN_HEDGED` | 48 | Marginal för hedgade positioner |

### Sessionsegenskaper

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Total volym för aktuell session |
| `SYMBOL_SESSION_TURNOVER` | 38 | Total omsättning för aktuell session |
| `SYMBOL_SESSION_INTEREST` | 39 | Totalt öppet intresse |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Aktuell volym av köporder |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Aktuell volym av säljorder |
| `SYMBOL_SESSION_OPEN` | 42 | Öppningspris för aktuell session |
| `SYMBOL_SESSION_CLOSE` | 43 | Stängningspris för aktuell session |
| `SYMBOL_SESSION_AW` | 44 | Genomsnittligt viktat pris |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Avräkningspris för aktuell session |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Lägsta pris för aktuell session |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Högsta pris för aktuell session |

### Prisanalys och optioner

| Constant | Value | Beskrivning |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Optionens lösenpris |
| `SYMBOL_PRICE_CHANGE` | 49 | Prisförändring i % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Prisvolatilitet i % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Teoretiskt optionspris |
| `SYMBOL_PRICE_DELTA` | 52 | Delta för option/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta för option/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma för option/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega för option/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho för option/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega för option/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Känslighet för option/warrant |
| `SYMBOL_COUNT` | 59 | Totalt antal egenskaper |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Åtkomst till priskonstanter
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Använd i metodanrop
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Egenskapstillgänglighet:** Alla egenskaper är inte tillgängliga för alla symboler. Se brokerns dokumentation för symbolspecifika egenskaper.
* **Tick-värden:** Använd `SYMBOL_TRADE_TICK_VALUE`-egenskaperna för noggranna beräkningar av vinst/förlust.
* **Volymgränser:** Kontrollera alltid `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` och `SYMBOL_VOLUME_STEP` innan du lägger order.

---

## 🔗 Användningsexempel

### 1) Hämta BID- och ASK-priser

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta BID-pris (kort format - rekommenderas)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Hämta ASK-pris
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Beräkna spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Hämta volymgränser för handel

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Hämta volymbegränsningar för en symbol"""

    # Hämta minsta volym
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Hämta största volym
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Hämta volymsteg
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Volymgränser för {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Steg: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Användning:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Hämta swap-satser

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Hämta swap-satser för långa och korta positioner"""

    # Hämta swap för långa positioner
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Hämta swap för korta positioner
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap för {symbol}:")
    print(f"  Lång: {long_swap_data.value:.2f}")
    print(f"  Kort: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Användning:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Hämta tick-storlek och kontraktsstorlek

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Hämta tick-storlek och kontraktsstorlek för exakta beräkningar"""

    # Hämta tick-storlek (minsta prisändring)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Hämta kontraktsstorlek
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Hämta point-värde
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Handelsspecifikationer för {symbol}:")
    print(f"  Tick-storlek: {tick_size_data.value}")
    print(f"  Kontraktsstorlek: {contract_size_data.value}")
    print(f"  Point-värde: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Användning:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Kontrollera om priset ligger inom sessionsgränserna

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Kontrollera om priset ligger inom aktuella sessionsgränser"""

    # Hämta sessionens prisgränser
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
        print(f"[OK] Priset {price} ligger inom gränserna [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Priset {price} ligger utanför gränserna [{min_price}, {max_price}]")
        return False

# Användning:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Vanliga mönster

### Validera volym före order

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Validera att volymen uppfyller symbolens krav"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Kontrollera intervallet
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volymen {volume} ligger utanför intervallet [{min_vol}, {max_vol}]")
        return False

    # Kontrollera steget
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volymen {volume} matchar inte steget {step}")
        return False

    return True
```

### Hämta aktuellt marknadspris

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Hämta aktuellt marknadspris för köp eller sälj"""

    if side.upper() == "BUY":
        # För köporder, använd ASK-pris
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # För säljorder, använd BID-pris
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Se även

* [symbol_info_integer](./symbol_info_integer.md) - Hämta integer-egenskaper
* [symbol_info_string](./symbol_info_string.md) - Hämta string-egenskaper
* [symbol_params_many](./symbol_params_many.md) - Hämta alla symbolparametrar på en gång
