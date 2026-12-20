# Margetarieven van een symbool ophalen

> **Verzoek:** de margetarieven voor een symbool en ordertype ophalen.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_info_margin_rate(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolInfoMarginRate` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal de initiële en onderhoudsmargetarieven op voor een specifiek symbool en ordertype.
* **Waarom je het nodig hebt.** Bereken de margevereisten vóór het plaatsen van orders en begrijp de hefboomvoorwaarden.
* **Wanneer te gebruiken.** Gebruik het vóór het handelen om de margebehoeften in te schatten, vooral voor verschillende ordertypen (BUY/SELL).

---

## 🎯 Doel

Gebruik het om de margevereisten op te vragen:

* Bereken de vereiste marge vóór het openen van posities
* Begrijp de margeverschillen tussen BUY- en SELL-orders
* Schat de invloed van de hefboom op de marge in
* Valideer de beschikbare marge vóór het handelen
* Vergelijk de margevereisten tussen symbolen
* Plan de positiegrootte op basis van de beschikbare marge

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_info_margin_rate - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Verzoekbericht:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter    | Type                     | Beschrijving                          |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (vereist)          | Symboolnaam                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Ordertype (BUY, SELL, enz.)           |
| `deadline`    | `datetime` (optioneel)   | Deadline voor de gRPC-aanroep (UTC-datetime) |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren |

---

## ⬆️ Uitvoer

| Veld                      | Type     | Python-type | Beschrijving                    |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Initieel margetarief            |
| `maintenance_margin_rate` | `double` | `float`     | Onderhoudsmargetarief           |

**Retourwaarde:** De methode geeft een `SymbolInfoMarginRateData`-object terug met de margetariefvelden.

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** Gebruik in Python-code het volledige enum-pad uit de market_info-module.

### `ENUM_ORDER_TYPE`

Gedefinieerd in `mt5-term-api-market-info.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | BUY-marktorder |
| `ORDER_TYPE_SELL` | 1 | SELL-marktorder |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Openstaande Buy Limit-order |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Openstaande Sell Limit-order |
| `ORDER_TYPE_BUY_STOP` | 4 | Openstaande Buy Stop-order |
| `ORDER_TYPE_SELL_STOP` | 5 | Openstaande Sell Stop-order |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Openstaande Buy Stop Limit-order |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Openstaande Sell Stop Limit-order |
| `ORDER_TYPE_CLOSE_BY` | 8 | Sluiten via een tegengestelde order |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Margetarieven ophalen voor BUY-orders
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initieel margetarief: {rates.initial_margin_rate}")
print(f"Onderhoudsmargetarief: {rates.maintenance_margin_rate}")
```

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Betekenis van de margetarieven:**
  - **Initieel margetarief:** Het tarief dat wordt gebruikt bij het openen van een positie (vermenigvuldigd met de contractwaarde)
  - **Onderhoudsmargetarief:** Het tarief dat wordt gebruikt om een open positie aan te houden
* **Tariefverschillen:** BUY- en SELL-orders kunnen verschillende margetarieven hebben voor hetzelfde symbool.
* **Hedge-accounts:** Op hedge-accounts zijn de margetarieven doorgaans gelijk voor BUY en SELL.
* **Netting-accounts:** Op netting-accounts kunnen margeberekeningen verschillen afhankelijk van de positierichting.
* **Berekening:** Vereiste marge = (Contractgrootte × Volume × Prijs) × Margetarief
* **UUID-afhandeling:** Het terminalinstantie-UUID wordt automatisch door de server gegenereerd als het niet wordt opgegeven. 
  Voor expliciete controle (bijv. in streamingscenario's) geef je `id_=uuid4()` door aan de constructor.
  
---

## 🔗 Gebruiksvoorbeelden

### 1) Margetarieven voor een BUY-order ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Margetarieven voor een BUY-order ophalen
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margetarieven van de BUY-order:")
print(f"  Initieel: {rates.initial_margin_rate}")
print(f"  Onderhoud: {rates.maintenance_margin_rate}")
```

### 2) De margetarieven van BUY en SELL vergelijken

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY-margetarieven ophalen
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL-margetarieven ophalen
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Margetarieven van XAUUSD:")
print(f"  BUY  - Initieel: {buy_rates.initial_margin_rate}, Onderhoud: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initieel: {sell_rates.initial_margin_rate}, Onderhoud: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Dezelfde margetarieven voor beide richtingen (hedge-account)")
else:
    print("  Verschillende margetarieven (controleer het accounttype)")
```

### 3) De vereiste marge berekenen vóór het handelen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Berekent de vereiste marge voor het openen van een positie"""

    # Margetarieven ophalen
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Contractgrootte ophalen
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Huidige prijs ophalen (ASK voor BUY, BID voor SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Marge berekenen
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Gebruik
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Vereiste marge voor 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Controleren of er voldoende marge beschikbaar is

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Controleert of de account voldoende marge heeft om een positie te openen"""

    # Vereiste marge berekenen (uit het vorige voorbeeld)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Vrije marge ophalen
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Controleren of het voldoende is
    if free_margin >= required_margin:
        print(f"[OK] Voldoende marge:")
        print(f"  Vereist: ${required_margin:.2f}")
        print(f"  Beschikbaar: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Onvoldoende marge:")
        print(f"  Vereist: ${required_margin:.2f}")
        print(f"  Beschikbaar: ${free_margin:.2f}")
        print(f"  Tekort: ${required_margin - free_margin:.2f}")
        return False

# Gebruik
if await can_open_position(account, "EURUSD", 2.0):
    print("De account heeft genoeg vrije marge om de positie van 2.0 lot te openen (volgens deze schatting)")
```

### 5) Margetarieven ophalen met timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Deadline instellen
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Margetarieven opgehaald: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout of fout: {e}")
```

### 6) Margevereisten tussen symbolen vergelijken

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Vergelijkt de margevereisten van meerdere symbolen"""

    print(f"{'Symbool':<10} {'Initieel tarief':<15} {'Onderhoudstarief':<20}")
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

# Gebruik
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Zie ook

* [symbol_info_double](./symbol_info_double.md) - Double-eigenschappen van het symbool ophalen (contractgrootte, prijzen)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - De marge berekenen voor specifieke orderparameters
* [account_info_double](../1. Account_Information/account_info_double.md) - Marge-informatie van de account ophalen
