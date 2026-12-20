# Hente double-egenskap for symbol

> **Forespørsel:** hent verdien til en double-egenskap for et symbol.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_info_double(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolInfoDouble` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent én double-egenskap for et symbol (BID, ASK, VOLUME osv.).
* **Hvorfor du trenger det.** Hent bestemte numeriske symbolegenskaper uten å laste alle symboldata.
* **Når du bruker den.** Bruk `symbol_params_many()` for flere egenskaper. Bruk denne metoden for spørringer om én egenskap.

---

## 🎯 Formål

Bruk den til å spørre om bestemte double-egenskaper for symbolet:

* Hent gjeldende BID/ASK-priser
* Sjekk handelsvolum
* Hent margin-krav
* Hent swap-satser
* Spør om tick-verdier og kontraktstørrelser
* Overvåk sesjonspriser og grenser

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_info_double - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_double_HOW.md)**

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

**Forespørselsmelding:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter   | Type                            | Beskrivelse                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (påkrevd)                 | Symbolnavn                           |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Egenskap som skal hentes (BID, ASK osv.) |
| `deadline`    | `datetime` (valgfri)   | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

---

## ⬆️ Utdata - `SymbolInfoDoubleData`

| Felt    | Type     | Python-type | Beskrivelse                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Verdien til den forespurte egenskapen |

**Returverdi:** Metoden returnerer et `SymbolInfoDoubleData`-objekt. Les den numeriske verdien via attributtet `.value`.

## 🧱 Relaterte enum (fra proto)

> **Merknad:** I Python-kode bruker du den fulle enum-stien fra market_info-modulen.

### `SymbolInfoDoubleProperty`

Definert i `mt5-term-api-market-info.proto`.

### Prisegenskaper

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Gjeldende bid-pris |
| `SYMBOL_BIDHIGH` | 1 | Høyeste bid for dagen |
| `SYMBOL_BIDLOW` | 2 | Laveste bid for dagen |
| `SYMBOL_ASK` | 3 | Gjeldende ask-pris |
| `SYMBOL_ASKHIGH` | 4 | Høyeste ask for dagen |
| `SYMBOL_ASKLOW` | 5 | Laveste ask for dagen |
| `SYMBOL_LAST` | 6 | Siste handelspris |
| `SYMBOL_LASTHIGH` | 7 | Høyeste last for dagen |
| `SYMBOL_LASTLOW` | 8 | Laveste last for dagen |

### Volumegenskaper

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Reelt volum for dagen |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Høyeste reelle volum for dagen |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Laveste reelle volum for dagen |
| `SYMBOL_VOLUME_MIN` | 22 | Minste volum for en handel |
| `SYMBOL_VOLUME_MAX` | 23 | Største volum for en handel |
| `SYMBOL_VOLUME_STEP` | 24 | Minste steg for volumendring |
| `SYMBOL_VOLUME_LIMIT` | 25 | Maksimalt tillatt samlet volum |

### Handelsegenskaper

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Punktverdi for symbolet |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Beregnet tick-pris for posisjon |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Beregnet tick-pris for fortjeneste |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Beregnet tick-pris for tap |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Minste prisendring |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Kontraktstørrelse for handel |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Påløpt rente |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Pålydende verdi |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Likviditetssats |

### Swap-satser

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Swap-verdi for long |
| `SYMBOL_SWAP_SHORT` | 27 | Swap-verdi for short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Swap-verdi for søndag |
| `SYMBOL_SWAP_MONDAY` | 29 | Swap-verdi for mandag |
| `SYMBOL_SWAP_TUESDAY` | 30 | Swap-verdi for tirsdag |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Swap-verdi for onsdag |
| `SYMBOL_SWAP_THURSDAY` | 32 | Swap-verdi for torsdag |
| `SYMBOL_SWAP_FRIDAY` | 33 | Swap-verdi for fredag |
| `SYMBOL_SWAP_SATURDAY` | 34 | Swap-verdi for lørdag |

### Margin-krav

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Innledende margin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Vedlikeholdsmargin |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedge-margin |

### Sesjonsegenskaper

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Samlet volum i gjeldende økt |
| `SYMBOL_SESSION_TURNOVER` | 38 | Samlet omsetning i gjeldende økt |
| `SYMBOL_SESSION_INTEREST` | 39 | Samlet open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Gjeldende volum av kjøpsordre |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Gjeldende volum av salgsordre |
| `SYMBOL_SESSION_OPEN` | 42 | Åpningspris for gjeldende økt |
| `SYMBOL_SESSION_CLOSE` | 43 | Sluttpris for gjeldende økt |
| `SYMBOL_SESSION_AW` | 44 | Vektet gjennomsnittspris |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Oppgjørspris for gjeldende økt |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Laveste pris i gjeldende økt |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Høyeste pris i gjeldende økt |

### Prisanalyse og opsjoner

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Strike-pris for opsjon |
| `SYMBOL_PRICE_CHANGE` | 49 | Prisendring i % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Prisvolatilitet i % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Teoretisk opsjonspris |
| `SYMBOL_PRICE_DELTA` | 52 | Delta for opsjon/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta for opsjon/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma for opsjon/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega for opsjon/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho for opsjon/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega for opsjon/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Sensitivitet for opsjon/warrant |
| `SYMBOL_COUNT` | 59 | Totalt antall egenskaper |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Få tilgang til priskonstanter
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Bruk i metodekall
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Tilgjengelighet av egenskaper:** Ikke alle egenskaper er tilgjengelige for alle symboler. Sjekk brokerens dokumentasjon for symbolspesifikke egenskaper.
* **Tick-verdier:** Bruk `SYMBOL_TRADE_TICK_VALUE`-egenskapene for nøyaktige beregninger av fortjeneste/tap.
* **Volumgrenser:** Sjekk alltid `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` og `SYMBOL_VOLUME_STEP` før du plasserer ordre.

---

## 🔗 Brukseksempler

### 1) Hent BID- og ASK-priser

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent BID-pris (kort format - anbefalt)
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

### 2) Hent volumgrenser for handel

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Hent volumbegrensninger for et symbol"""

    # Hent minste volum
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Hent største volum
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Hent volumsteg
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Volumgrenser for {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lot")
    print(f"  Maks: {max_vol_data.value:.2f} lot")
    print(f"  Steg: {step_data.value:.2f} lot")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Bruk:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Hent swap-satser

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Hent swap-satser for long og short"""

    # Hent long-swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Hent short-swap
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

# Bruk:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Hent tick-størrelse og kontraktstørrelse

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Hent tick-størrelse og kontraktstørrelse for nøyaktige beregninger"""

    # Hent tick-størrelse (minste prisendring)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Hent kontraktstørrelse
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Hent punktverdi
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Handelsspesifikasjoner for {symbol}:")
    print(f"  Tick-størrelse: {tick_size_data.value}")
    print(f"  Kontraktstørrelse: {contract_size_data.value}")
    print(f"  Punktverdi: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Bruk:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Sjekk om prisen ligger innenfor sesjonsgrensene

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Sjekk om prisen ligger innenfor gjeldende sesjonsgrenser"""

    # Hent prisgrenser for sesjonen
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
        print(f"[OK] Pris {price} ligger innenfor grensene [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Pris {price} ligger utenfor grensene [{min_price}, {max_price}]")
        return False

# Bruk:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Vanlige mønstre

### Valider volum før ordre

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Valider at volumet oppfyller symbolkravene"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Sjekk område
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volum {volume} utenfor området [{min_vol}, {max_vol}]")
        return False

    # Sjekk steg
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volum {volume} matcher ikke steget {step}")
        return False

    return True
```

### Hent gjeldende markedspris

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Hent gjeldende markedspris for kjøp eller salg"""

    if side.upper() == "BUY":
        # For kjøpsordre, bruk ASK-pris
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # For salgsordre, bruk BID-pris
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Se også

* [symbol_info_integer](./symbol_info_integer.md) - Hent heltallsegenskaper
* [symbol_info_string](./symbol_info_string.md) - Hent strengegenskaper
* [symbol_params_many](./symbol_params_many.md) - Hent alle symbolparametere på én gang
