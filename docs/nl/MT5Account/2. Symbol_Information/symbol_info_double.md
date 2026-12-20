# Double-eigenschap van een symbool ophalen

> **Verzoek:** de waarde van een eigenschap van het type double voor een symbool ophalen.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_info_double(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolInfoDouble` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal de waarde van één double-eigenschap voor een symbool op (BID, ASK, VOLUME, enz.).
* **Waarom je het nodig hebt.** Haal specifieke numerieke symbooleigenschappen op zonder alle symboolgegevens op te halen.
* **Wanneer te gebruiken.** Gebruik `symbol_params_many()` voor meerdere eigenschappen. Gebruik deze methode voor het opvragen van één eigenschap.

---

## 🎯 Doel

Gebruik het om specifieke double-eigenschappen van een symbool op te vragen:

* Haal de huidige BID/ASK-prijzen op
* Controleer de handelsvolumes
* Haal de margevereisten op
* Haal de swap-waarden op
* Vraag tickwaarden en contractgroottes op
* Bewaak de sessieprijzen en -limieten

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_info_double - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Verzoekbericht:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter   | Type                            | Beschrijving                         |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (vereist)                 | Symboolnaam                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Op te halen eigenschap (BID, ASK, enz.) |
| `deadline`    | `datetime` (optioneel)   | Deadline voor de gRPC-aanroep (UTC-datetime)              |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren          |

---

## ⬆️ Uitvoer - `SymbolInfoDoubleData`

| Veld    | Type     | Python-type | Beschrijving                         |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | De waarde van de opgevraagde eigenschap |

**Retourwaarde:** De methode geeft een `SymbolInfoDoubleData`-object terug. Benader de numerieke waarde via het attribuut `.value`.

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** Gebruik in Python-code het volledige enum-pad uit de market_info-module.

### `SymbolInfoDoubleProperty`

Gedefinieerd in `mt5-term-api-market-info.proto`.

### Prijseigenschappen

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Huidige Bid-prijs |
| `SYMBOL_BIDHIGH` | 1 | Maximale Bid van de dag |
| `SYMBOL_BIDLOW` | 2 | Minimale Bid van de dag |
| `SYMBOL_ASK` | 3 | Huidige Ask-prijs |
| `SYMBOL_ASKHIGH` | 4 | Maximale Ask van de dag |
| `SYMBOL_ASKLOW` | 5 | Minimale Ask van de dag |
| `SYMBOL_LAST` | 6 | Prijs van de laatste deal |
| `SYMBOL_LASTHIGH` | 7 | Maximale Last van de dag |
| `SYMBOL_LASTLOW` | 8 | Minimale Last van de dag |

### Volume-eigenschappen

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Reëel volume van de dag |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Maximaal reëel volume van de dag |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Minimaal reëel volume van de dag |
| `SYMBOL_VOLUME_MIN` | 22 | Minimaal volume voor een deal |
| `SYMBOL_VOLUME_MAX` | 23 | Maximaal volume voor een deal |
| `SYMBOL_VOLUME_STEP` | 24 | Minimale stapgrootte voor volumewijziging |
| `SYMBOL_VOLUME_LIMIT` | 25 | Maximaal toegestane totale volume |

### Handelseigenschappen

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Point-waarde van het symbool |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Berekende tickprijs voor positie |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Berekende tickprijs voor winst |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Berekende tickprijs voor verlies |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Minimale prijswijziging |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Contractgrootte voor handel |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Opgebouwde rente |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Nominale waarde |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Liquiditeitsratio |

### Swaptarieven

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Swap-waarde voor long-posities |
| `SYMBOL_SWAP_SHORT` | 27 | Swap-waarde voor short-posities |
| `SYMBOL_SWAP_SUNDAY` | 28 | Swap-waarde voor zondag |
| `SYMBOL_SWAP_MONDAY` | 29 | Swap-waarde voor maandag |
| `SYMBOL_SWAP_TUESDAY` | 30 | Swap-waarde voor dinsdag |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Swap-waarde voor woensdag |
| `SYMBOL_SWAP_THURSDAY` | 32 | Swap-waarde voor donderdag |
| `SYMBOL_SWAP_FRIDAY` | 33 | Swap-waarde voor vrijdag |
| `SYMBOL_SWAP_SATURDAY` | 34 | Swap-waarde voor zaterdag |

### Margevereisten

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Initiële marge |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Onderhoudsmarge |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedged marge |

### Sessie-eigenschappen

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Totaal volume van de huidige sessie |
| `SYMBOL_SESSION_TURNOVER` | 38 | Totale omzet van de huidige sessie |
| `SYMBOL_SESSION_INTEREST` | 39 | Totale open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Huidig volume van kooporders |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Huidig volume van verkooporders |
| `SYMBOL_SESSION_OPEN` | 42 | Openingsprijs van de huidige sessie |
| `SYMBOL_SESSION_CLOSE` | 43 | Slotprijs van de huidige sessie |
| `SYMBOL_SESSION_AW` | 44 | Gemiddelde gewogen prijs |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Afwikkelingsprijs van de huidige sessie |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Minimale prijs van de huidige sessie |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Maximale prijs van de huidige sessie |

### Prijsanalyse en opties

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Uitoefenprijs van de optie |
| `SYMBOL_PRICE_CHANGE` | 49 | Prijswijziging in % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Prijsvolatiliteit in % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Theoretische optieprijs |
| `SYMBOL_PRICE_DELTA` | 52 | Delta van optie/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta van optie/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma van optie/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega van optie/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho van optie/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega van optie/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Gevoeligheid van optie/warrant |
| `SYMBOL_COUNT` | 59 | Totaal aantal eigenschappen |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Prijsconstanten benaderen
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Gebruiken in een methode-aanroep
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Beschikbaarheid van eigenschappen:** Niet alle eigenschappen zijn beschikbaar voor alle symbolen. Raadpleeg de documentatie van de broker voor symboolspecifieke eigenschappen.
* **Tickwaarden:** Gebruik de `SYMBOL_TRADE_TICK_VALUE`-eigenschappen voor nauwkeurige winst-/verliesberekeningen.
* **Volumelimieten:** Controleer altijd `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` en `SYMBOL_VOLUME_STEP` voordat je orders plaatst.

---

## 🔗 Gebruiksvoorbeelden

### 1) De BID- en ASK-prijzen ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID-prijs ophalen (verkorte notatie - aanbevolen)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ASK-prijs ophalen
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Spread berekenen
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) De volumelimieten voor het handelen ophalen

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Haalt de volumebeperkingen voor een symbool op"""

    # Minimumvolume ophalen
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Maximumvolume ophalen
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Volumestap ophalen
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Volumelimieten voor {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Stap: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Gebruik:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) De swap-waarden ophalen

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Haalt de swap-waarden voor long en short op"""

    # Long swap ophalen
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Short swap ophalen
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap voor {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Gebruik:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) De tickgrootte en contractgrootte ophalen

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Haalt de tickgrootte en contractgrootte op voor nauwkeurige berekeningen"""

    # Tickgrootte ophalen (minimale prijswijziging)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Contractgrootte ophalen
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Point-waarde ophalen
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Handelsspecificaties voor {symbol}:")
    print(f"  Tickgrootte: {tick_size_data.value}")
    print(f"  Contractgrootte: {contract_size_data.value}")
    print(f"  Point-waarde: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Gebruik:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Controleren of de prijs binnen de sessielimieten valt

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Controleert of de prijs binnen de limieten van de huidige sessie valt"""

    # Prijslimieten van de sessie ophalen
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
        print(f"[OK] Prijs {price} valt binnen de limieten [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Prijs {price} valt buiten de limieten [{min_price}, {max_price}]")
        return False

# Gebruik:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Veelvoorkomende patronen

### Volume valideren vóór een order

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Valideert of het volume voldoet aan de symboolvereisten"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Bereik controleren
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} buiten bereik [{min_vol}, {max_vol}]")
        return False

    # Stap controleren
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volume {volume} komt niet overeen met stap {step}")
        return False

    return True
```

### De huidige marktprijs ophalen

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Haalt de huidige marktprijs op voor kopen of verkopen"""

    if side.upper() == "BUY":
        # Voor buy orders, gebruik de ASK-prijs
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Voor sell orders, gebruik de BID-prijs
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Zie ook

* [symbol_info_integer](./symbol_info_integer.md) - Geheel getal-eigenschappen ophalen
* [symbol_info_string](./symbol_info_string.md) - Tekst-eigenschappen ophalen
* [symbol_params_many](./symbol_params_many.md) - Alle symboolparameters in één keer ophalen
