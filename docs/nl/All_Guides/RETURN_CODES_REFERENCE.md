# MT5 Return codes (RetCodes)-referentie - Python

## 🛡️ Wat is een RetCode?

**RetCode** (Return Code) is een statuscode die de MT5-terminal teruggeeft na het uitvoeren van een trading-operatie. De code geeft succes of de reden voor mislukking aan.

RetCodes **verschijnen alleen in trading-methoden** omdat alleen trading-operaties via de broker lopen en om verschillende redenen kunnen worden afgewezen (onvoldoende marge, ongeldige prijs, markt gesloten, enz.).

### Snel voorbeeld: correcte RetCode-afhandeling

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Plaats de order
result = await service.place_order(request)

# ✅ Controleer returned_code ALTIJD expliciet
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade geslaagd! Order #{result.order}")
else:
    print(f"✗ Trade mislukt: {get_retcode_message(result.returned_code)}")
    # Voorbeeld: "Onvoldoende fondsen" (10019) of "Markt gesloten" (10018)
```

**Kernpunt:** geen exception = de API werkte, maar **controleer RetCode** om te weten of de **trade is geslaagd**.

---

## Bron van RetCode

RetCodes zijn **standaard MQL5-codes** gedefinieerd in de officiële MetaQuotes-documentatie:

**MQL5-documentatie**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Deze codes zijn:

- **Uniform over alle talen** (C#, Python, Java, Node.js, Go, PHP)
- **Uniform met de MT5-terminal** - rechtstreeks teruggegeven door de trading-server
- **Gedefinieerd in protobuf** - teruggegeven als `uint32`-veld `returned_code` in trading-resultaatstructuren
- **Beschikbaar als Python-constanten** - gedefinieerd in `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Waar wordt RetCode gebruikt in de API?

RetCode wordt teruggegeven bij **alle trading-operaties** die posities of orders wijzigen:

### 1. OrderSend (orders openen)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# De Sugar API gebruiken
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order geopend: #{ticket}")
except ApiError as e:
    # Controleer of het een trade-error met RetCode is
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Beschrijving: {e.mql_error_trade_description()}")

# De Service API gebruiken (mid-level)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order geopend! Ticket: {result.order}")
else:
    print(f"[X] Order mislukt: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP wijzigen)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# De Sugar API gebruiken
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP succesvol gewijzigd")
except ApiError as e:
    print(f"[X] Wijziging mislukt: {e.mql_error_trade_description()}")

# De Service API gebruiken
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP succesvol gewijzigd")
else:
    print(f"[X] Wijziging mislukt: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (posities sluiten)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# De Sugar API gebruiken
try:
    await sugar.close_position(ticket)
    print("[OK] Positie gesloten")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Positie al gesloten")
    else:
        print(f"[X] Sluiten mislukt: {e}")

# De Service API gebruiken
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Positie gesloten")
```

---

## 👁️ Waarom RetCode alleen in trading-methoden?

**Informatieve methoden** (prijzen, symbolen, saldo ophalen) **geven GEEN RetCode terug** omdat:

- Ze lopen niet via de broker
- Ze kunnen niet worden "afgewezen" - óf de data bestaat, óf er is een gRPC-error
- Ze werken met lokale terminal-data

**Trading-methoden** geven RetCode terug omdat:

- Het verzoek wordt via de trading-server naar de broker gestuurd
- De broker valideert: marge, symboolregels, trading-uren, limieten
- De broker kan het verzoek om tientallen redenen afwijzen
- Elke reden heeft een eigen unieke code

---

## Volledige RetCode-lijst

### Succescodes

| Code | Python-constante | Beschrijving | Wanneer teruggegeven |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Verzoek succesvol voltooid** | Market order geopend/gesloten |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Gedeeltelijke uitvoering** | Slechts een deel van het volume uitgevoerd |
| **10008** | `TRADE_RETCODE_PLACED` | **Pending order geplaatst** | Limit/Stop order geplaatst |

### Requote-codes (opnieuw proberen aanbevolen)

| Code | Python-constante | Beschrijving | Actie |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Prijs gewijzigd, verzoek opnieuw proberen |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Prijs gewijzigd** | Vergelijkbaar met requote, opnieuw proberen |

**Helper-functie:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Opnieuw proberen met bijgewerkte prijs
    pass
```

### ⚠️ Errors bij verzoekvalidatie

| Code | Python-constante | Beschrijving | Veelvoorkomende oorzaak |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Ongeldig verzoek** | Onjuiste parameters |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Ongeldig volume** | Volume < MinVolume of > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Ongeldige prijs** | Prijs voldoet niet aan de symboolregels |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Ongeldige stops** | SL/TP te dicht bij de prijs (controleer StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Ongeldige vervaldatum** | Vervaltijd onjuist |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Ongeldig order-filling-type** | Fill-type niet toegestaan |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Ongeldig ordertype** | Ordertype verboden voor symbool |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Ongeldig sluitvolume** | Sluitvolume overschrijdt het positievolume |

### 🚫 Trading-beperkingen

| Code | Python-constante | Beschrijving | Reden |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Trading uitgeschakeld** | Trading uitgeschakeld voor symbool |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Markt gesloten** | Buiten de trading-uren |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading uitgeschakeld door server** | Server heeft auto-trading uitgeschakeld |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading uitgeschakeld door client** | Terminal heeft auto-trading uitgeschakeld |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Alleen echte accounts** | Actie niet beschikbaar op demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Alleen long-posities toegestaan** | Short-posities verboden |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Alleen short-posities toegestaan** | Long-posities verboden |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Alleen posities sluiten toegestaan** | Nieuwe posities openen verboden |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Positie sluiten alleen volgens FIFO-regel** | FIFO-regel afgedwongen |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Tegengestelde posities verboden** | Hedging uitgeschakeld |

### 💰 Resource-limieten

| Code | Python-constante | Beschrijving | Oplossing |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Onvoldoende fondsen** | Controleer de vrije marge |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limiet pending orders** | Sluit enkele pending orders |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volumelimiet** | Verlaag het positievolume |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Positielimiet** | Sluit enkele posities |

### 🔄 Technische problemen (herhaalbaar)

| Code | Python-constante | Beschrijving | Herhaalbaar |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Verwerkingsfout** | Nee |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Verzoek-timeout** | Ja |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Geen koersen** | Ja |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Rate limiting** | Ja (met vertraging) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Verzoek vergrendeld voor verwerking** | Ja |
| **10029** | `TRADE_RETCODE_FROZEN` | **Order of positie bevroren** | Ja |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Geen verbinding** | Ja |

**Helper-functie:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Veilig om opnieuw te proberen met exponentiële backoff
    await asyncio.sleep(2)
    # Operatie opnieuw proberen...
```

### State management

| Code | Python-constante | Beschrijving | Betekenis |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Order-state gewijzigd** | Order al gewijzigd/gesloten |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Geen wijzigingen** | Nieuwe parameters = huidige parameters |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Positie gesloten** | Positie bestaat niet |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Sluitorder bestaat** | Kan niet meer sluiten dan het positievolume |

### ❌ Afwijzingscodes

| Code | Python-constante | Beschrijving | Reden |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Verzoek afgewezen** | Broker heeft afgewezen |
| **10007** | `TRADE_RETCODE_CANCEL` | **Verzoek geannuleerd** | Geannuleerd door de trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Activering pending order afgewezen** | Activering afgewezen en geannuleerd |

---

## Gecentraliseerde error-handler (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 biedt een gecentraliseerde module voor error-afhandeling** die het werken met RetCodes vereenvoudigt.

In plaats van return codes handmatig te controleren en je eigen error-berichten te schrijven, kun je de ingebouwde helper-functies uit `package/MetaRpcMT5/helpers/errors.py` gebruiken:

### Wat erin zit

De module bevat:

- **Alle RetCode-constanten** (bijv. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Helper-functies** om return codes te controleren (`is_retcode_success`, `is_retcode_requote`, enz.)

- **Leesbare error-berichten** voor alle RetCodes

- **Kant-en-klare error-afhandelingslogica** voor veelvoorkomende scenario's

### Waarom gebruiken?

✅ **Geen magic numbers** - gebruik benoemde constanten in plaats van `10009`, `10019`

✅ **Automatische error-beschrijvingen** - krijg leesbare berichten voor elke RetCode

✅ **Slimme categorisering** - identificeer eenvoudig requotes, herhaalbare errors, enz.

✅ **Consistente error-afhandeling** - gebruik dezelfde logica in je hele project

### Wanneer RetCode expliciet controleren

**CRUCIAAL:** je **MOET** `returned_code` **expliciet controleren** na elke trading-operatie:

```python
# ❌ FOUT - Alleen exceptions opvangen is NIET genoeg!
try:
    result = await service.place_order(request)
    print(f"Order geplaatst: {result.order}")  # ← Dit betekent geen succes!
except ApiError as e:
    print(f"Fout: {e}")

# ✅ CORRECT - Controleer returned_code altijd
try:
    result = await service.place_order(request)

    # MOET RetCode expliciet controleren
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order geplaatst: {result.order}")
    else:
        print(f"✗ Order mislukt: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API-fout: {e}")
```

**Waarom?** Omdat:

- Geen exception betekent dat de **API-aanroep is geslaagd** (verbinding OK, terminal heeft gereageerd)

- Maar het betekent **NIET** dat de **trade is geslaagd** (de broker kan die hebben afgewezen)

- Je moet `returned_code` controleren om het **werkelijke trade-resultaat** te kennen

---

## Python-helper-functies

De module `package/MetaRpcMT5/helpers/errors.py` biedt helper-functies om met RetCodes te werken:

### is_retcode_success()

Controleert of de RetCode een succesvolle trade-uitvoering aangeeft.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Gebruik
if is_retcode_success(result.returned_code):
    print("Trade geslaagd!")

# Geeft alleen True terug voor retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Controleert of de RetCode een prijswijziging (requote) aangeeft - veilig om direct opnieuw te proberen.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Gebruik
if is_retcode_requote(result.returned_code):
    print("Prijs gewijzigd, opnieuw proberen...")
    # Opnieuw proberen met bijgewerkte prijs

# Geeft True terug voor 10004 of 10020
```

### is_retcode_retryable()

Controleert of de RetCode een tijdelijke error aangeeft - veilig om opnieuw te proberen met vertraging.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Gebruik
if is_retcode_retryable(result.returned_code):
    # Deze errors zijn tijdelijk, probeer opnieuw met vertraging
    await asyncio.sleep(2)
    # Operatie opnieuw proberen

# Geeft True terug voor: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Geeft een leesbare beschrijving terug voor elke RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Gebruik
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Fout: {get_retcode_message(result.returned_code)}")

# Geeft een leesbare beschrijving terug voor elke RetCode
```

### check_retcode()

Print een geformatteerd bericht met hints en geeft `True` terug bij succes.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Gebruik
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order plaatsen"):
    print(f"Order-ticket: {result.order}")

# Print een geformatteerd bericht en nuttige hints voor veelvoorkomende errors
```

---

## Gebruiksvoorbeelden

### Voorbeeld 1: basis-orderplaatsing met RetCode-controle

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Maak een MT5Account-instantie
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Verbind met de MT5-server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Maak service en sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Plaats een buy market order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # Controleer RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order succesvol geopend!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   Prijs: {result.price:.5f}")
        else:
            print(f"[X] Order mislukt!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Beschrijving: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Voorbeeld 2: veelvoorkomende errors afhandelen (if/elif-statement)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Order #{ticket} geopend")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Onvoldoende fondsen!")
        print("   Oplossing: verlaag het volume of voeg marge toe")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Markt gesloten")
        print("   Oplossing: probeer het tijdens de trading-uren")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP te dicht bij de marktprijs")
        print("   Oplossing: vergroot de afstand (controleer StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Ongeldig volume")
        # Haal de symboollimieten op
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Prijs gewijzigd, opnieuw proberen...")
        await asyncio.sleep(0.1)
        # Order opnieuw proberen

    else:
        print(f"[X] Fout: {e.mql_error_trade_description()}")
```

### Voorbeeld 3: retry-logica voor tijdelijke errors

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Plaats een order met automatische retry-logica."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Succes
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - probeer direct opnieuw
            if is_retcode_requote(retcode):
                print(f"Requote bij poging {attempt}, opnieuw proberen...")
                await asyncio.sleep(0.1)
                continue

            # Herhaalbare error - exponentiële backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Tijdelijke error bij poging {attempt}, "
                      f"wacht {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanente error - stop met opnieuw proberen
            raise RuntimeError(
                f"Permanente error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Andere error (netwerk, enz.)
            raise

    raise RuntimeError(f"Mislukt na {max_retries} pogingen")

# Gebruik
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order geplaatst: #{ticket}")
except Exception as e:
    print(f"Order plaatsen mislukt: {e}")
```

### Voorbeeld 4: check_retcode() gebruiken

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode print een geformatteerd bericht en geeft True terug bij succes
if check_retcode(result.returned_code, "Order plaatsen"):
    print(f"Order-ticket: {result.order}")

# Uitvoer bij succes:
#   [OK] Order plaatsen geslaagd (RetCode: 10009)

# Uitvoer bij mislukking (bijv. markt gesloten):
#   [FAIL] Order plaatsen mislukt (RetCode: 10018)
#      Markt is gesloten
#      Hint: markt is gesloten - controleer de trading-uren
```

### Voorbeeld 5: SL/TP wijzigen met validatie

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP succesvol bijgewerkt")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Nieuwe SL/TP gelijk aan huidige - geen actie ondernomen")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Positie al gesloten door SL/TP of handmatig")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Ongeldige SL/TP-afstand")
        # Haal het stop level van het symbool op
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimale afstand: {symbol_info.spread} points")

    else:
        print(f"[X] Wijziging mislukt: {get_retcode_message(retcode)}")
```

---

## Best practices

### DOEN:

1. **Controleer returned_code altijd** na trading-operaties
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Succes
       pass
   ```

2. **Gebruik helper-functies** voor schonere code
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Probeer requotes opnieuw** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Opnieuw proberen met bijgewerkte prijs
       pass
   ```

4. **Controleer de marge vóór het traden** om 10019 te voorkomen
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Onvoldoende marge!")
   ```

### ❌ NIET DOEN:

1. **Negeer returned_code niet** - alleen exceptions opvangen is NIET genoeg!
   ```python
   # ❌ FOUT - Gevaarlijk! Dit lijkt op succes, maar de trade kan mislukt zijn!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← NEE! Dit kan 0 zijn als de trade is mislukt
       # Ontbrekende RetCode-controle = stille mislukkingen!
   except ApiError:
       pass

   # ✅ CORRECT - Controleer returned_code altijd
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Nu WETEN we dat de trade is geslaagd
           print(f"Order: {result.order}")
       else:
           # Trade mislukt - handel de error af
           print(f"Mislukt: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Handel API-/verbindings-error af
       print(f"API-fout: {e}")
   ```

2. **Gebruik geen magic numbers** - gebruik constanten
   ```python
   # FOUT:
   if retcode == 10009: ...

   # CORRECT:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Probeer permanente errors niet opnieuw** (onvoldoende marge, markt gesloten)
   ```python
   # Gebruik is_retcode_retryable() om te controleren
   if is_retcode_retryable(retcode):
       # Veilig om opnieuw te proberen
       pass
   ```

4. **Ga er niet van uit dat geen exception = succes**
   ```python
   # Je moet zowel de exception ALS de RetCode controleren
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade mislukt: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Handel de error af
       pass
   ```

---

## ℹ️ Snelle referentietabel

| Categorie | RetCodes | Actie |
|----------|----------|--------|
| **Succes** | 10008, 10009, 10010 | Ga normaal door |
| **Requote** | 10004, 10020 | Probeer direct opnieuw |
| **Tijdelijk** | 10012, 10021, 10024, 10028, 10029, 10031 | Probeer opnieuw met vertraging |
| **Validatie** | 10013-10016, 10022, 10030, 10035, 10038 | Corrigeer de parameters |
| **Beperkingen** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Controleer de trading-voorwaarden |
| **Limieten** | 10019, 10033, 10034, 10040 | Verlaag volume/posities |
| **State** | 10023, 10025, 10036, 10039 | Controleer de huidige state |
| **Afwijzing** | 10006, 10007, 10041 | Controleer het verzoek |
| **Technisch** | 10011 | Neem contact op met support |

---

## Constantenreferentie

Alle RetCode-constanten zijn gedefinieerd in `package/MetaRpcMT5/helpers/errors.py`:

```python
# Succescodes
TRADE_RETCODE_SUCCESS = 0           # Succes (generiek, zelden gebruikt - gebruik liever DONE)
TRADE_RETCODE_DONE = 10009          # Verzoek succesvol voltooid
TRADE_RETCODE_DONE_PARTIAL = 10010  # Slechts een deel van het verzoek is voltooid
TRADE_RETCODE_PLACED = 10008        # Order geplaatst (pending order geactiveerd)

# Requote-codes
TRADE_RETCODE_REQUOTE = 10004       # Requote (prijs gewijzigd, opnieuw proberen nodig)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prijzen gewijzigd (hetzelfde als requote)

# Codes voor verzoekafwijzing
TRADE_RETCODE_REJECT = 10006        # Verzoek afgewezen door de server
TRADE_RETCODE_CANCEL = 10007        # Verzoek geannuleerd door de trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Ongeldig verzoek
TRADE_RETCODE_INVALID_VOLUME = 10014        # Ongeldig volume in het verzoek
TRADE_RETCODE_INVALID_PRICE = 10015         # Ongeldige prijs in het verzoek
TRADE_RETCODE_INVALID_STOPS = 10016         # Ongeldige stops (SL/TP te dicht bij de prijs)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Ongeldige vervaldatum van de order
TRADE_RETCODE_INVALID_FILL = 10030          # Ongeldig order-filling-type
TRADE_RETCODE_INVALID_ORDER = 10035         # Onjuist of verboden ordertype
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Ongeldig sluitvolume

# Alias voor achterwaartse compatibiliteit
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Codes voor trading-beperkingen
TRADE_RETCODE_TRADE_DISABLED = 10017    # Trading is uitgeschakeld
TRADE_RETCODE_MARKET_CLOSED = 10018     # Markt is gesloten
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading uitgeschakeld door de server
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading uitgeschakeld door de client-terminal
TRADE_RETCODE_ONLY_REAL = 10032         # Operatie alleen toegestaan voor live-accounts
TRADE_RETCODE_LONG_ONLY = 10042         # Alleen long-posities toegestaan
TRADE_RETCODE_SHORT_ONLY = 10043        # Alleen short-posities toegestaan
TRADE_RETCODE_CLOSE_ONLY = 10044        # Alleen positie-sluitoperaties toegestaan
TRADE_RETCODE_FIFO_CLOSE = 10045        # Positie sluiten alleen volgens de FIFO-regel
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Tegengestelde posities verboden (hedging uitgeschakeld)

# Codes voor resource-limieten
TRADE_RETCODE_NO_MONEY = 10019          # Niet genoeg geld (onvoldoende marge)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Aantal pending orders heeft de limiet bereikt
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volume van orders en posities heeft de limiet bereikt
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Aantal open posities heeft de limiet bereikt

# Codes voor technische problemen
TRADE_RETCODE_ERROR = 10011             # Fout bij verwerken van het verzoek
TRADE_RETCODE_TIMEOUT = 10012           # Verzoek geannuleerd door timeout
TRADE_RETCODE_NO_QUOTES = 10021         # Geen koersen om het verzoek te verwerken
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Te frequente verzoeken
TRADE_RETCODE_LOCKED = 10028            # Verzoek vergrendeld voor verwerking
TRADE_RETCODE_FROZEN = 10029            # Order of positie bevroren
TRADE_RETCODE_NO_CONNECTION = 10031     # Geen verbinding met de trade-server

# Aliassen voor achterwaartse compatibiliteit
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Codes voor state management
TRADE_RETCODE_ORDER_CHANGED = 10023     # Order-state gewijzigd tijdens het verzoek
TRADE_RETCODE_NO_CHANGES = 10025        # Geen wijzigingen in het verzoek
TRADE_RETCODE_POSITION_CLOSED = 10036   # Positie met opgegeven ID al gesloten
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Er bestaat al een sluitorder voor de positie
TRADE_RETCODE_REJECT_CANCEL = 10041     # Activering van pending order afgewezen en geannuleerd
```


## Onbekende trade-uitkomst (transport-mislukking)

Een trade-aanroep — `order_send`, `order_modify`, `order_close` — kan mislukken op **transport**-niveau (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` of `INTERNAL`) **nadat het verzoek de terminal mogelijk al heeft bereikt**. Het opnieuw versturen zou een **dubbele** trade kunnen plaatsen, dus de SDK probeert het **niet** automatisch opnieuw — in plaats daarvan werpt die een `TradeOutcomeUnknownError`. Niet-trade (alleen-lezen) aanroepen worden nog steeds transparant opnieuw geprobeerd/verbonden.

`TradeOutcomeUnknownError` is tegelijk een `ApiError` (zijn `error_code` is `"TRADE_OUTCOME_UNKNOWN"`) en een `grpc.aio.AioRpcError` waarvan `code()` / `details()` de oorspronkelijke transport-status dragen, dus zowel `except ApiError` als `except grpc.RpcError` vangt die op. Zijn `operation`-attribuut benoemt de mislukte aanroep.

**Verstuur niet blindelings opnieuw.** De order is mogelijk wel of niet uitgevoerd. Stem eerst af op de werkelijke state (`order_history`, `opened_orders`) en verstuur alleen opnieuw als je bevestigt dat de trade niet is doorgegaan.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport mislukte NADAT het verzoek de terminal mogelijk heeft bereikt - verstuur NIET opnieuw.
    # Stem af met order_history / opened_orders vóór een nieuwe poging.
    print(f"Onbekende uitkomst voor {e.operation}: {e.code()} {e.details()}")
```
