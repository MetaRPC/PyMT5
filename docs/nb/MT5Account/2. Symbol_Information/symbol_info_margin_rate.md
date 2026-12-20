# Hente margin-satser for symbol

> **Forespørsel:** hent margin-satser for symbol og ordretype.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_info_margin_rate(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolInfoMarginRate` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent innledende margin-sats og vedlikeholdsmargin-sats for et bestemt symbol og en ordretype.
* **Hvorfor du trenger det.** Beregn margin-krav før du plasserer ordre, og forstå leverage-vilkår.
* **Når du bruker den.** Bruk den før handel for å anslå margin-behov, særlig for ulike ordretyper (BUY/SELL).

---

## 🎯 Formål

Bruk den til å spørre om margin-krav:

* Beregn påkrevd margin før du åpner posisjoner
* Forstå margin-forskjeller mellom BUY- og SELL-ordre
* Anslå hvordan leverage påvirker margin
* Valider tilgjengelig margin før handel
* Sammenlign margin-krav på tvers av symboler
* Planlegg posisjonsstørrelse ut fra tilgjengelig margin

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_info_margin_rate - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Metodesignatur

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Forespørselsmelding:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Svarsmelding:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Inndata

| Parameter    | Type                     | Beskrivelse                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (påkrevd)          | Symbolnavn                            |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Ordretype (BUY, SELL osv.)            |
| `deadline`    | `datetime` (valgfri)   | Deadline for gRPC-kallet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen |

---

## ⬆️ Utdata

| Felt                      | Type     | Python-type | Beskrivelse                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Innledende margin-sats          |
| `maintenance_margin_rate` | `double` | `float`     | Vedlikeholdsmargin-sats         |

**Returverdi:** Metoden returnerer et `SymbolInfoMarginRateData`-objekt med margin-satsfeltene.

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** I Python-kode bruker du den fulle enum-stien fra market_info-modulen.

### `ENUM_ORDER_TYPE`

Definert i `mt5-term-api-market-info.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Kjøpsordre til marked |
| `ORDER_TYPE_SELL` | 1 | Salgsordre til marked |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Ventende Buy Limit-ordre |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Ventende Sell Limit-ordre |
| `ORDER_TYPE_BUY_STOP` | 4 | Ventende Buy Stop-ordre |
| `ORDER_TYPE_SELL_STOP` | 5 | Ventende Sell Stop-ordre |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ventende Buy Stop Limit-ordre |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ventende Sell Stop Limit-ordre |
| `ORDER_TYPE_CLOSE_BY` | 8 | Lukk med motsatt ordre |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent margin-satser for BUY-ordre
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Innledende margin-sats: {rates.initial_margin_rate}")
print(f"Vedlikeholdsmargin-sats: {rates.maintenance_margin_rate}")
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Betydning av margin-satser:**
  - **Innledende margin-sats:** Satsen som brukes når du åpner en posisjon (multiplisert med kontraktsverdi)
  - **Vedlikeholdsmargin-sats:** Satsen som brukes for å holde en åpen posisjon
* **Satsforskjeller:** BUY- og SELL-ordre kan ha ulike margin-satser for samme symbol.
* **Hedge-kontoer:** På hedge-kontoer er margin-satsene vanligvis like for BUY og SELL.
* **Netting-kontoer:** På netting-kontoer kan margin-beregningen variere med posisjonsretning.
* **Beregning:** Påkrevd margin = (Kontraktstørrelse × Volum × Pris) × Margin-sats
* **UUID-håndtering:** UUID for terminalinstansen genereres automatisk av serveren hvis den ikke oppgis.
  For eksplisitt kontroll (f.eks. i strømmescenarioer) sender du `id_=uuid4()` til konstruktøren.

---

## 🔗 Brukseksempler

### 1) Hent margin-satser for BUY-ordre

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent margin-satser for BUY-ordre
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margin-satser for BUY-ordre:")
print(f"  Innledende: {rates.initial_margin_rate}")
print(f"  Vedlikehold: {rates.maintenance_margin_rate}")
```

### 2) Sammenlign margin-satser for BUY mot SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hent BUY-margin-satser
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Hent SELL-margin-satser
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD margin-satser:")
print(f"  BUY  - Innledende: {buy_rates.initial_margin_rate}, Vedlikehold: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Innledende: {sell_rates.initial_margin_rate}, Vedlikehold: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Samme margin-satser i begge retninger (hedge-konto)")
else:
    print("  Ulike margin-satser (sjekk kontotype)")
```

### 3) Beregn påkrevd margin før handel

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Beregn påkrevd margin for å åpne en posisjon"""

    # Hent margin-satser
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Hent kontraktstørrelse
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Hent gjeldende pris (ASK for BUY, BID for SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Beregn margin
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Bruk
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Påkrevd margin for 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Sjekk om det er nok margin tilgjengelig

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Sjekk om kontoen har nok margin til å åpne posisjonen"""

    # Beregn påkrevd margin (fra forrige eksempel)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Hent ledig margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Sjekk om det er nok
    if free_margin >= required_margin:
        print(f"[OK] Tilstrekkelig margin:")
        print(f"  Påkrevd: ${required_margin:.2f}")
        print(f"  Tilgjengelig: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Utilstrekkelig margin:")
        print(f"  Påkrevd: ${required_margin:.2f}")
        print(f"  Tilgjengelig: ${free_margin:.2f}")
        print(f"  Underskudd: ${required_margin - free_margin:.2f}")
        return False

# Bruk
if await can_open_position(account, "EURUSD", 2.0):
    print("Kontoen har nok ledig margin til å åpne posisjonen på 2.0 lot (etter dette anslaget)")
```

### 5) Hent margin-satser med tidsavbrudd

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Sett deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Margin-satser hentet: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Tidsavbrudd eller feil: {e}")
```

### 6) Sammenlign margin-krav på tvers av symboler

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Sammenlign margin-krav for flere symboler"""

    print(f"{'Symbol':<10} {'Innledende sats':<15} {'Vedlikeholdssats':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Bruk
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Se også

* [symbol_info_double](./symbol_info_double.md) - Hent double-egenskaper for symbolet (kontraktstørrelse, priser)
* [order_calc_margin](../5.%20Trading_Operations/order_calc_margin.md) - Beregn margin for bestemte ordreparametere
* [account_info_double](../1.%20Account_Information/account_info_double.md) - Hent margin-informasjon for kontoen
