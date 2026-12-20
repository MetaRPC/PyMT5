# MT5 returkoder (RetCodes) – reference – Python

## 🛡️ Hvad er en RetCode?

**RetCode** (returkode) er en statuskode, som MT5-terminalen returnerer efter udførelsen af en handelsoperation. Koden angiver, om operationen lykkedes, eller årsagen til at den mislykkedes.

RetCodes **optræder kun i handelsmetoder**, fordi kun handelsoperationer går gennem mægleren og kan afvises af forskellige årsager (utilstrækkelig margin, ugyldig pris, markedet lukket osv.).

### Hurtigt eksempel: Korrekt håndtering af RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Placer ordre
result = await service.place_order(request)

# ✅ Tjek ALTID returned_code eksplicit
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Handel gennemført! Ordre #{result.order}")
else:
    print(f"✗ Handel mislykkedes: {get_retcode_message(result.returned_code)}")
    # Eksempel: "Insufficient funds" (10019) eller "Market closed" (10018)
```

**Vigtig pointe:** Ingen exception = API'et virkede, men **tjek RetCode** for at vide, om **handlen lykkedes**.

---

## Kilden til RetCode

RetCodes er **standard-MQL5-koder** defineret i den officielle MetaQuotes-dokumentation:

**MQL5-dokumentation**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Disse koder er:

- **Ensartede på tværs af alle sprog** (C#, Python, Java, Node.js, Go, PHP)
- **Ensartede med MT5-terminalen** – returneret direkte fra handelsserveren
- **Defineret i protobuf** – returneret som `uint32`-feltet `returned_code` i handelsresultatstrukturer
- **Tilgængelige som Python-konstanter** – defineret i `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Hvor bruges RetCode i API'et?

RetCode returneres i **alle handelsoperationer**, der ændrer positioner eller ordrer:

### 1. OrderSend (åbning af ordrer)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Med Sugar-API'et
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Ordre åbnet: #{ticket}")
except ApiError as e:
    # Tjek, om det er en handelsfejl med en RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Beskrivelse: {e.mql_error_trade_description()}")

# Med Service-API'et (mellemniveau)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Ordre åbnet! Ticket: {result.order}")
else:
    print(f"[X] Ordre mislykkedes: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (ændring af SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Med Sugar-API'et
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP ændret korrekt")
except ApiError as e:
    print(f"[X] Ændring mislykkedes: {e.mql_error_trade_description()}")

# Med Service-API'et
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP ændret korrekt")
else:
    print(f"[X] Ændring mislykkedes: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (lukning af positioner)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Med Sugar-API'et
try:
    await sugar.close_position(ticket)
    print("[OK] Position lukket")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position allerede lukket")
    else:
        print(f"[X] Lukning mislykkedes: {e}")

# Med Service-API'et
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position lukket")
```

---

## 👁️ Hvorfor kun RetCode i handelsmetoder?

**Informative metoder** (hentning af priser, symboler, saldo) **returnerer IKKE en RetCode**, fordi:

- De går ikke gennem mægleren
- De kan ikke "afvises" – enten findes dataene, eller også er der en gRPC-fejl
- De arbejder med lokale terminaldata

**Handelsmetoder** returnerer en RetCode, fordi:

- Anmodningen sendes til mægleren via handelsserveren
- Mægleren validerer: margin, symbolregler, handelstider, grænser
- Mægleren kan afvise anmodningen af snesevis af årsager
- Hver årsag har sin egen unikke kode

---

## Komplet liste over RetCodes

### Succeskoder

| Kode | Python-konstant | Beskrivelse | Hvornår returneres den |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Anmodning gennemført korrekt** | Markedsordre åbnet/lukket |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Delvis udførelse** | Kun en del af volumen blev udført |
| **10008** | `TRADE_RETCODE_PLACED` | **Afventende ordre placeret** | Limit-/Stop-ordre placeret |

### Requote-koder (gentagelse anbefales)

| Kode | Python-konstant | Beskrivelse | Handling |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Prisen ændrede sig, gentag anmodningen |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Prisen ændrede sig** | Svarer til requote, gentag |

**Hjælpefunktion:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Gentag med opdateret pris
    pass
```

### ⚠️ Fejl ved validering af anmodningen

| Kode | Python-konstant | Beskrivelse | Almindelig årsag |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Ugyldig anmodning** | Forkerte parametre |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Ugyldig volumen** | Volumen < MinVolume eller > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Ugyldig pris** | Prisen matcher ikke symbolets regler |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Ugyldige stops** | SL/TP for tæt på prisen (tjek StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Ugyldig udløbstid** | Udløbstiden er forkert |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Ugyldig fill-type for ordren** | Fill-typen er ikke tilladt |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Ugyldig ordretype** | Ordretypen er forbudt for symbolet |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Ugyldig lukkevolumen** | Lukkevolumen overstiger positionens volumen |

### 🚫 Handelsbegrænsninger

| Kode | Python-konstant | Beskrivelse | Årsag |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Handel deaktiveret** | Handel er deaktiveret for symbolet |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Markedet lukket** | Uden for handelstiderne |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autohandel deaktiveret af serveren** | Serveren deaktiverede autohandel |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autohandel deaktiveret af klienten** | Terminalen deaktiverede autohandel |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Kun rigtige konti** | Handlingen er utilgængelig på demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Kun lange positioner tilladt** | Korte positioner er forbudt |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Kun korte positioner tilladt** | Lange positioner er forbudt |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Kun lukning af positioner tilladt** | Åbning af nye positioner er forbudt |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Lukning af position kun efter FIFO-reglen** | FIFO-reglen håndhæves |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Modsatrettede positioner forbudt** | Hedging er deaktiveret |

### 💰 Ressourcegrænser

| Kode | Python-konstant | Beskrivelse | Løsning |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Utilstrækkelige midler** | Tjek den frie margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Grænse for afventende ordrer** | Luk nogle afventende ordrer |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volumengrænse** | Reducér positionens volumen |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Positionsgrænse** | Luk nogle positioner |

### 🔄 Tekniske problemer (kan forsøges igen)

| Kode | Python-konstant | Beskrivelse | Kan forsøges igen |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Behandlingsfejl** | Nej |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Timeout for anmodning** | Ja |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Ingen kurser** | Ja |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Hastighedsbegrænsning** | Ja (med forsinkelse) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Anmodning låst til behandling** | Ja |
| **10029** | `TRADE_RETCODE_FROZEN` | **Ordre eller position fastfrosset** | Ja |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Ingen forbindelse** | Ja |

**Hjælpefunktion:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Sikkert at forsøge igen med eksponentiel backoff
    await asyncio.sleep(2)
    # Forsøg operationen igen...
```

### Tilstandshåndtering

| Kode | Python-konstant | Beskrivelse | Betydning |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Ordrens tilstand ændret** | Ordren er allerede ændret/lukket |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Ingen ændringer** | Nye parametre = aktuelle parametre |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Position lukket** | Positionen findes ikke |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Lukkeordre findes** | Kan ikke lukke mere end positionens volumen |

### ❌ Afvisningskoder

| Kode | Python-konstant | Beskrivelse | Årsag |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Anmodning afvist** | Mægleren afviste den |
| **10007** | `TRADE_RETCODE_CANCEL` | **Anmodning annulleret** | Annulleret af handleren |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Aktivering af afventende ordre afvist** | Aktivering afvist og annulleret |

---

## Centraliseret fejlhåndtering (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 indeholder et centraliseret modul til fejlhåndtering**, der forenkler arbejdet med RetCodes.

I stedet for manuelt at tjekke returkoder og skrive dine egne fejlmeddelelser kan du bruge de indbyggede hjælpefunktioner fra `package/MetaRpcMT5/helpers/errors.py`:

### Hvad indeholder det

Modulet indeholder:

- **Alle RetCode-konstanter** (f.eks. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Hjælpefunktioner** til at tjekke returkoder (`is_retcode_success`, `is_retcode_requote` osv.)

- **Læsbare fejlmeddelelser** for alle RetCodes

- **Færdigbygget fejlhåndteringslogik** til almindelige scenarier

### Hvorfor bruge det?

✅ **Ingen magiske tal** – brug navngivne konstanter i stedet for `10009`, `10019`

✅ **Automatiske fejlbeskrivelser** – få læsbare meddelelser for enhver RetCode

✅ **Smart kategorisering** – identificér nemt requotes, fejl der kan forsøges igen osv.

✅ **Ensartet fejlhåndtering** – brug den samme logik i hele dit projekt

### Hvornår skal du eksplicit tjekke RetCode

**KRITISK:** Du **SKAL eksplicit tjekke** `returned_code` efter hver handelsoperation:

```python
# ❌ FORKERT – Det er IKKE nok kun at fange exceptions!
try:
    result = await service.place_order(request)
    print(f"Ordre placeret: {result.order}")  # ← Dette betyder ikke succes!
except ApiError as e:
    print(f"Fejl: {e}")

# ✅ KORREKT – Tjek altid returned_code
try:
    result = await service.place_order(request)

    # SKAL tjekke RetCode eksplicit
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Ordre placeret: {result.order}")
    else:
        print(f"✗ Ordre mislykkedes: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API-fejl: {e}")
```

**Hvorfor?** Fordi:

- Ingen exception betyder, at **API-kaldet lykkedes** (forbindelsen er OK, terminalen svarede)

- Men det betyder **IKKE**, at **handlen lykkedes** (mægleren kan have afvist den)

- Du skal tjekke `returned_code` for at kende det **faktiske handelsresultat**

---

## Python-hjælpefunktioner

Modulet `package/MetaRpcMT5/helpers/errors.py` indeholder hjælpefunktioner til arbejdet med RetCodes:

### is_retcode_success()

Tjekker, om RetCode angiver en vellykket udførelse af handlen.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Brug
if is_retcode_success(result.returned_code):
    print("Handel gennemført!")

# Returnerer kun True for retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Tjekker, om RetCode angiver en prisændring (requote) – sikkert at forsøge igen med det samme.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Brug
if is_retcode_requote(result.returned_code):
    print("Prisen ændrede sig, forsøger igen...")
    # Gentag med opdateret pris

# Returnerer True for 10004 eller 10020
```

### is_retcode_retryable()

Tjekker, om RetCode angiver en midlertidig fejl – sikkert at forsøge igen med forsinkelse.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Brug
if is_retcode_retryable(result.returned_code):
    # Disse fejl er midlertidige, forsøg igen med forsinkelse
    await asyncio.sleep(2)
    # Forsøg operationen igen

# Returnerer True for: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Returnerer en læsbar beskrivelse for enhver RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Brug
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Fejl: {get_retcode_message(result.returned_code)}")

# Returnerer en læsbar beskrivelse for enhver RetCode
```

### check_retcode()

Udskriver en formateret meddelelse med tips og returnerer `True`, hvis det lykkedes.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Brug
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ordre-ticket: {result.order}")

# Udskriver en formateret meddelelse og nyttige tips for almindelige fejl
```

---

## Brugseksempler

### Eksempel 1: Grundlæggende ordreplacering med tjek af RetCode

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
    # Opret en MT5Account-instans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Opret forbindelse til MT5-serveren
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Opret service og sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Placer en BUY-markedsordre
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Markedsordre
        )

        result = await service.place_order(request)

        # Tjek RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Ordre åbnet korrekt!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volumen: {result.volume:.2f} lots")
            print(f"   Pris: {result.price:.5f}")
        else:
            print(f"[X] Ordre mislykkedes!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Beskrivelse: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Eksempel 2: Håndtering af almindelige fejl (if/elif-sætning)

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
    print(f"[OK] Ordre #{ticket} åbnet")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Utilstrækkelige midler!")
        print("   Løsning: Reducér volumen eller tilføj margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Markedet er lukket")
        print("   Løsning: Prøv inden for handelstiderne")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP for tæt på markedsprisen")
        print("   Løsning: Øg afstanden (tjek StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Ugyldig volumen")
        # Hent symbolets grænser
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Prisen ændrede sig, forsøger igen...")
        await asyncio.sleep(0.1)
        # Gentag ordren

    else:
        print(f"[X] Fejl: {e.mql_error_trade_description()}")
```

### Eksempel 3: Gentagelseslogik for midlertidige fejl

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
    """Placer ordre med automatisk gentagelseslogik."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Succes
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote – forsøg igen med det samme
            if is_retcode_requote(retcode):
                print(f"Requote ved forsøg {attempt}, forsøger igen...")
                await asyncio.sleep(0.1)
                continue

            # Fejl der kan forsøges igen – eksponentiel backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Midlertidig fejl ved forsøg {attempt}, "
                      f"venter {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanent fejl – stop med at forsøge igen
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Anden fejl (netværk osv.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Brug
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Ordre placeret: #{ticket}")
except Exception as e:
    print(f"Kunne ikke placere ordre: {e}")
```

### Eksempel 4: Brug af check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode udskriver en formateret meddelelse og returnerer True ved succes
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ordre-ticket: {result.order}")

# Output ved succes:
#   [OK] Order placement successful (RetCode: 10009)

# Output ved fejl (f.eks. markedet lukket):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### Eksempel 5: Ændring af SL/TP med validering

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
    print("[OK] SL/TP opdateret korrekt")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Nye SL/TP er de samme som de nuværende – ingen handling foretaget")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Positionen er allerede lukket af SL/TP eller manuelt")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Ugyldig SL/TP-afstand")
        # Hent symbolets stop level
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimumsafstand: {symbol_info.spread} points")

    else:
        print(f"[X] Ændring mislykkedes: {get_retcode_message(retcode)}")
```

---

## Bedste praksis

### GØR:

1. **Tjek altid returned_code** efter handelsoperationer
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Succes
       pass
   ```

2. **Brug hjælpefunktioner** for renere kode
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Gentag requotes** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Gentag med opdateret pris
       pass
   ```

4. **Tjek margin før handel** for at undgå 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Utilstrækkelig margin!")
   ```

### ❌ UNDLAD:

1. **Ignorér ikke returned_code** – det er IKKE nok kun at fange exceptions!
   ```python
   # ❌ FORKERT – Farligt! Dette ligner succes, men handlen kan være mislykkedes!
   try:
       result = await service.place_order(request)
       print(f"Ordre: {result.order}")  # ← NEJ! Dette kan være 0, hvis handlen mislykkedes
       # Manglende tjek af RetCode = tavse fejl!
   except ApiError:
       pass

   # ✅ KORREKT – Tjek altid returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Nu VED vi, at handlen lykkedes
           print(f"Ordre: {result.order}")
       else:
           # Handlen mislykkedes – håndtér fejlen
           print(f"Mislykkedes: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Håndtér API-/forbindelsesfejl
       print(f"API-fejl: {e}")
   ```

2. **Brug ikke magiske tal** – brug konstanter
   ```python
   # FORKERT:
   if retcode == 10009: ...

   # KORREKT:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Forsøg ikke permanente fejl igen** (utilstrækkelig margin, markedet lukket)
   ```python
   # Brug is_retcode_retryable() til at tjekke
   if is_retcode_retryable(retcode):
       # Sikkert at forsøge igen
       pass
   ```

4. **Antag ikke, at ingen exception = succes**
   ```python
   # Du skal tjekke både exception OG RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Håndtér fejl
       pass
   ```

---

## ℹ️ Hurtig referencetabel

| Kategori | RetCodes | Handling |
|----------|----------|--------|
| **Succes** | 10008, 10009, 10010 | Fortsæt normalt |
| **Requote** | 10004, 10020 | Forsøg igen med det samme |
| **Midlertidig** | 10012, 10021, 10024, 10028, 10029, 10031 | Forsøg igen med forsinkelse |
| **Validering** | 10013-10016, 10022, 10030, 10035, 10038 | Ret parametrene |
| **Begrænsninger** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Tjek handelsbetingelserne |
| **Grænser** | 10019, 10033, 10034, 10040 | Reducér volumen/positioner |
| **Tilstand** | 10023, 10025, 10036, 10039 | Tjek den aktuelle tilstand |
| **Afvisning** | 10006, 10007, 10041 | Tjek anmodningen |
| **Teknisk** | 10011 | Kontakt support |

---

## Reference over konstanter

Alle RetCode-konstanter er defineret i `package/MetaRpcMT5/helpers/errors.py`:

```python
# Succeskoder
TRADE_RETCODE_SUCCESS = 0           # Succes (generisk, sjældent brugt - foretræk DONE)
TRADE_RETCODE_DONE = 10009          # Anmodning gennemført korrekt
TRADE_RETCODE_DONE_PARTIAL = 10010  # Kun en del af anmodningen blev gennemført
TRADE_RETCODE_PLACED = 10008        # Ordre placeret (afventende ordre aktiveret)

# Requote-koder
TRADE_RETCODE_REQUOTE = 10004       # Requote (prisen ændrede sig, skal forsøges igen)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Priserne ændrede sig (som requote)

# Koder for afvisning af anmodning
TRADE_RETCODE_REJECT = 10006        # Anmodning afvist af serveren
TRADE_RETCODE_CANCEL = 10007        # Anmodning annulleret af handleren
TRADE_RETCODE_INVALID_REQUEST = 10013       # Ugyldig anmodning
TRADE_RETCODE_INVALID_VOLUME = 10014        # Ugyldig volumen i anmodningen
TRADE_RETCODE_INVALID_PRICE = 10015         # Ugyldig pris i anmodningen
TRADE_RETCODE_INVALID_STOPS = 10016         # Ugyldige stops (SL/TP for tæt på prisen)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Ugyldig udløbsdato for ordren
TRADE_RETCODE_INVALID_FILL = 10030          # Ugyldig fill-type for ordren
TRADE_RETCODE_INVALID_ORDER = 10035         # Forkert eller forbudt ordretype
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Ugyldig lukkevolumen

# Alias for bagudkompatibilitet
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Koder for handelsbegrænsninger
TRADE_RETCODE_TRADE_DISABLED = 10017    # Handel er deaktiveret
TRADE_RETCODE_MARKET_CLOSED = 10018     # Markedet er lukket
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autohandel deaktiveret af serveren
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autohandel deaktiveret af klientterminalen
TRADE_RETCODE_ONLY_REAL = 10032         # Operationen er kun tilladt for live-konti
TRADE_RETCODE_LONG_ONLY = 10042         # Kun lange positioner tilladt
TRADE_RETCODE_SHORT_ONLY = 10043        # Kun korte positioner tilladt
TRADE_RETCODE_CLOSE_ONLY = 10044        # Kun operationer til lukning af positioner tilladt
TRADE_RETCODE_FIFO_CLOSE = 10045        # Lukning af position kun efter FIFO-reglen
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Modsatrettede positioner forbudt (hedging deaktiveret)

# Koder for ressourcegrænser
TRADE_RETCODE_NO_MONEY = 10019          # Ikke nok penge (utilstrækkelig margin)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Antallet af afventende ordrer nåede grænsen
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volumen af ordrer og positioner nåede grænsen
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Antallet af åbne positioner nåede grænsen

# Koder for tekniske problemer
TRADE_RETCODE_ERROR = 10011             # Fejl under behandling af anmodningen
TRADE_RETCODE_TIMEOUT = 10012           # Anmodning annulleret pga. timeout
TRADE_RETCODE_NO_QUOTES = 10021         # Ingen kurser til at behandle anmodningen
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # For hyppige anmodninger
TRADE_RETCODE_LOCKED = 10028            # Anmodning låst til behandling
TRADE_RETCODE_FROZEN = 10029            # Ordre eller position fastfrosset
TRADE_RETCODE_NO_CONNECTION = 10031     # Ingen forbindelse til handelsserveren

# Aliasser for bagudkompatibilitet
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Koder for tilstandshåndtering
TRADE_RETCODE_ORDER_CHANGED = 10023     # Ordrens tilstand ændrede sig under anmodningen
TRADE_RETCODE_NO_CHANGES = 10025        # Ingen ændringer i anmodningen
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position med det angivne ID allerede lukket
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Der findes allerede en lukkeordre for positionen
TRADE_RETCODE_REJECT_CANCEL = 10041     # Aktivering af afventende ordre afvist og annulleret
```


## Ukendt handelsresultat (transportfejl)

Et handelskald – `order_send`, `order_modify`, `order_close` – kan mislykkes på **transport**-niveau (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` eller `INTERNAL`) **efter at anmodningen måske allerede er nået frem til terminalen**. At sende den igen kunne placere en **dublet**-handel, så SDK'et forsøger den **ikke** automatisk igen – det rejser `TradeOutcomeUnknownError` i stedet. Ikke-handelskald (skrivebeskyttede) forsøges stadig igen/genforbindes transparent.

`TradeOutcomeUnknownError` er på én gang en `ApiError` (dens `error_code` er `"TRADE_OUTCOME_UNKNOWN"`) og en `grpc.aio.AioRpcError`, hvis `code()` / `details()` bærer den oprindelige transportstatus, så både `except ApiError` og `except grpc.RpcError` fanger den. Dens `operation`-attribut navngiver det mislykkede kald.

**Send ikke blindt igen.** Ordren kan være blevet udført eller ej. Afstem først mod den reelle tilstand (`order_history`, `opened_orders`), og send kun igen, hvis du bekræfter, at handlen ikke gik igennem.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transporten mislykkedes, EFTER at anmodningen måske er nået frem til terminalen - send IKKE igen.
    # Afstem mod order_history / opened_orders før ethvert nyt forsøg.
    print(f"Ukendt resultat for {e.operation}: {e.code()} {e.details()}")
```
