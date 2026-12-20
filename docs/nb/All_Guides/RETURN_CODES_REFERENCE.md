# Returkoder

## 🛡️ Hva er RetCode?

**RetCode** (returkode) er en statuskode som MT5-terminalen returnerer etter at en handelsoperasjon er utført. Koden viser om operasjonen lyktes, eller hvorfor den feilet.

RetCodes **dukker bare opp i handelsmetoder**, fordi bare handelsoperasjoner går via broker og kan bli avvist av ulike grunner (for lite margin, ugyldig pris, markedet er stengt, og så videre).

### Hurtig eksempel: riktig håndtering av RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Legg inn ordre
result = await service.place_order(request)

# ✅ SJEKK ALLTID returned_code eksplisitt
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Handelen lyktes! Ordre #{result.order}")
else:
    print(f"✗ Handelen mislyktes: {get_retcode_message(result.returned_code)}")
    # Eksempel: "Ikke nok penger" (10019) eller "Markedet er stengt" (10018)
```

**Viktig poeng:** Ingen unntak betyr at API-et virket, men **sjekk RetCode** for å vite om **handelen lyktes**.

---

## Kilde for RetCode

RetCodes er **standard MQL5-koder** definert i den offisielle MetaQuotes-dokumentasjonen:

**MQL5-dokumentasjon**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Disse kodene er:

- **Felles for alle språk** (C#, Python, Java, Node.js, Go, PHP)
- **Felles med MT5-terminalen** – returneres direkte fra handelsserveren
- **Definert i protobuf** – returneres som `uint32`-feltet `returned_code` i handelsresultatstrukturer
- **Tilgjengelige som Python-konstanter** – definert i `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Hvor brukes RetCode i API-et?

RetCode returneres i **alle handelsoperasjoner** som endrer posisjoner eller ordrer:

### 1. OrderSend (åpne ordrer)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Med Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Ordre åpnet: #{ticket}")
except ApiError as e:
    # Sjekk om det er en handelsfeil med RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Beskrivelse: {e.mql_error_trade_description()}")

# Med Service API (mellomnivå)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Ordre åpnet! Ticket: {result.order}")
else:
    print(f"[X] Ordre mislyktes: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (endre SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Med Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP endret")
except ApiError as e:
    print(f"[X] Endringen mislyktes: {e.mql_error_trade_description()}")

# Med Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP endret")
else:
    print(f"[X] Endringen mislyktes: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (lukke posisjoner)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Med Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Posisjon lukket")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posisjonen er allerede lukket")
    else:
        print(f"[X] Lukking mislyktes: {e}")

# Med Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Posisjon lukket")
```

---

## 👁️ Hvorfor RetCode bare i handelsmetoder?

**Informasjonsmetoder** (hente priser, symboler, saldo) **returnerer IKKE RetCode** fordi:

- De går ikke via broker
- De kan ikke «avvises» – enten finnes dataene, eller så er det en gRPC-feil
- De arbeider med lokale terminaldata

**Handelsmetoder** returnerer RetCode fordi:

- Forespørselen sendes til broker via handelsserveren
- Broker validerer: margin, symbolregler, handelstider, grenser
- Broker kan avvise forespørselen av dusinvis av grunner
- Hver grunn har sin egen unike kode

---

## Full liste over RetCodes

### Suksesskoder

| Kode | Python-konstant | Beskrivelse | Når den returneres |
|------|-----------------|-------------|-------------------|
| **10009** | `TRADE_RETCODE_DONE` | **Forespørselen ble fullført** | Markedsordre åpnet/lukket |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Delvis utførelse** | Bare en del av volumet ble utført |
| **10008** | `TRADE_RETCODE_PLACED` | **Ventende ordre lagt inn** | Limit/Stop-ordre lagt inn |

### Requote-koder (prøv på nytt)

| Kode | Python-konstant | Beskrivelse | Handling |
|------|-----------------|-------------|----------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Prisen endret seg, send forespørselen på nytt |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Prisen endret seg** | Ligner requote, prøv på nytt |

**Hjelpefunksjon:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Prøv på nytt med oppdatert pris
    pass
```

### ⚠️ Valideringsfeil i forespørselen

| Kode | Python-konstant | Beskrivelse | Vanlig årsak |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Ugyldig forespørsel** | Feil parametere |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Ugyldig volum** | Volum < MinVolume eller > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Ugyldig pris** | Prisen matcher ikke symbolreglene |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Ugyldige stops** | SL/TP for nær prisen (sjekk StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Ugyldig utløp** | Utløpstiden er feil |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Ugyldig fyllingstype for ordre** | Fyllingstypen er ikke tillatt |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Ugyldig ordretype** | Ordretypen er forbudt for symbolet |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Ugyldig lukkevolum** | Lukkevolumet overstiger posisjonsvolumet |

### 🚫 Handelsbegrensninger

| Kode | Python-konstant | Beskrivelse | Årsak |
|------|-----------------|-------------|-------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Handel er slått av** | Handel er slått av for symbolet |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Markedet er stengt** | Utenfor handelstidene |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading slått av av serveren** | Serveren slo av autotrading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading slått av av klienten** | Terminalen slo av autotrading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Bare live-kontoer** | Handlingen er utilgjengelig på demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Bare long-posisjoner tillatt** | Short-posisjoner er forbudt |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Bare short-posisjoner tillatt** | Long-posisjoner er forbudt |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Bare lukking av posisjoner tillatt** | Åpning av nye posisjoner er forbudt |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Posisjon kan bare lukkes etter FIFO-regelen** | FIFO-regelen håndheves |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Motsatte posisjoner er forbudt** | Hedging er slått av |

### 💰 Ressursgrenser

| Kode | Python-konstant | Beskrivelse | Løsning |
|------|-----------------|-------------|---------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Ikke nok penger** | Sjekk fri margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Grense for ventende ordrer** | Lukk noen ventende ordrer |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volumgrense** | Reduser posisjonsvolumet |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Posisjonsgrense** | Lukk noen posisjoner |

### 🔄 Tekniske problemer (kan prøves på nytt)

| Kode | Python-konstant | Beskrivelse | Kan prøves på nytt |
|------|-----------------|-------------|-------------------|
| **10011** | `TRADE_RETCODE_ERROR` | **Behandlingsfeil** | Nei |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Tidsavbrudd for forespørselen** | Ja |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Ingen kurser** | Ja |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **For mange forespørsler** | Ja (med forsinkelse) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Forespørselen er låst for behandling** | Ja |
| **10029** | `TRADE_RETCODE_FROZEN` | **Ordre eller posisjon er frosset** | Ja |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Ingen tilkobling** | Ja |

**Hjelpefunksjon:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Trygt å prøve på nytt med eksponentiell backoff
    await asyncio.sleep(2)
    # Prøv operasjonen på nytt...
```

### Tilstandsstyring

| Kode | Python-konstant | Beskrivelse | Betydning |
|------|-----------------|-------------|-----------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Ordretilstanden endret seg** | Ordren er allerede endret/lukket |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Ingen endringer** | Nye parametere = gjeldende parametere |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Posisjonen er lukket** | Posisjonen finnes ikke |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Lukkeordre finnes** | Kan ikke lukke mer enn posisjonsvolumet |

### ❌ Avvisningskoder

| Kode | Python-konstant | Beskrivelse | Årsak |
|------|-----------------|-------------|-------|
| **10006** | `TRADE_RETCODE_REJECT` | **Forespørsel avvist** | Broker avviste |
| **10007** | `TRADE_RETCODE_CANCEL` | **Forespørsel kansellert** | Kansellert av trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Aktivering av ventende ordre avvist** | Aktivering avvist og kansellert |

---

## Sentralisert feilhåndtering (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 har en sentralisert modul for feilhåndtering** som gjør det enklere å arbeide med RetCodes.

I stedet for å sjekke returkoder manuelt og skrive egne feilmeldinger, kan du bruke de innebygde hjelpefunksjonene fra `package/MetaRpcMT5/helpers/errors.py`:

### Hva som ligger der

Modulen inneholder:

- **Alle RetCode-konstanter** (for eksempel `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Hjelpefunksjoner** for å sjekke returkoder (`is_retcode_success`, `is_retcode_requote`, og så videre)

- **Lesbare feilmeldinger** for alle RetCodes

- **Ferdig feilhåndteringslogikk** for vanlige scenarier

### Hvorfor bruke den?

✅ **Ingen magic-tall** – bruk navngitte konstanter i stedet for `10009`, `10019`

✅ **Automatiske feilbeskrivelser** – få lesbare meldinger for hvilken som helst RetCode

✅ **Smart kategorisering** – finn enkelt requotes, feil som kan prøves på nytt, og så videre

✅ **Konsistent feilhåndtering** – bruk samme logikk i hele prosjektet

### Når du må sjekke RetCode eksplisitt

**KRITISK:** Du **MÅ sjekke** `returned_code` **eksplisitt** etter hver handelsoperasjon:

```python
# ❌ FEIL – Å bare fange unntak er IKKE nok!
try:
    result = await service.place_order(request)
    print(f"Ordre lagt inn: {result.order}")  # ← Dette betyr ikke suksess!
except ApiError as e:
    print(f"Feil: {e}")

# ✅ RIKTIG – Sjekk alltid returned_code
try:
    result = await service.place_order(request)

    # MÅ sjekke RetCode eksplisitt
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Ordre lagt inn: {result.order}")
    else:
        print(f"✗ Ordre mislyktes: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API-feil: {e}")
```

**Hvorfor?** Fordi:

- Ingen unntak betyr at **API-kallet lyktes** (tilkoblingen er OK, terminalen svarte)

- Men det betyr **IKKE** at **handelen lyktes** (broker kan ha avvist den)

- Du må sjekke `returned_code` for å vite det **faktiske handelsresultatet**

---

## Python-hjelpefunksjoner

Modulen `package/MetaRpcMT5/helpers/errors.py` gir hjelpefunksjoner for arbeid med RetCodes:

### is_retcode_success()

Sjekker om RetCode betyr at handelen ble utført.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Bruk
if is_retcode_success(result.returned_code):
    print("Handelen lyktes!")

# Returnerer True bare for retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Sjekker om RetCode betyr prisendring (requote) – trygt å prøve på nytt med en gang.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Bruk
if is_retcode_requote(result.returned_code):
    print("Prisen endret seg, prøver på nytt...")
    # Prøv på nytt med oppdatert pris

# Returnerer True for 10004 eller 10020
```

### is_retcode_retryable()

Sjekker om RetCode betyr en midlertidig feil – trygt å prøve på nytt med forsinkelse.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Bruk
if is_retcode_retryable(result.returned_code):
    # Disse feilene er midlertidige, prøv på nytt med forsinkelse
    await asyncio.sleep(2)
    # Prøv operasjonen på nytt

# Returnerer True for: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Returnerer en lesbar beskrivelse for hvilken som helst RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Bruk
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Feil: {get_retcode_message(result.returned_code)}")

# Returnerer en lesbar beskrivelse for hvilken som helst RetCode
```

### check_retcode()

Skriver ut en formatert melding med hint og returnerer `True` ved suksess.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Bruk
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ordre-ticket: {result.order}")

# Skriver ut formatert melding og nyttige hint for vanlige feil
```

---

## Brukseksempler

### Eksempel 1: Grunnleggende ordreinnlegging med RetCode-sjekk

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
    # Opprett MT5Account-instans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Koble til MT5-serveren
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Opprett service og sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Legg inn kjøpsordre til markedspris
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Markedsordre
        )

        result = await service.place_order(request)

        # Sjekk RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Ordre åpnet!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volum: {result.volume:.2f} lot")
            print(f"   Pris: {result.price:.5f}")
        else:
            print(f"[X] Ordre mislyktes!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Beskrivelse: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Eksempel 2: Håndtere vanlige feil (if/elif)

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
    print(f"[OK] Ordre #{ticket} åpnet")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Ikke nok penger!")
        print("   Løsning: Reduser volumet eller legg til margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Markedet er stengt")
        print("   Løsning: Prøv i handelstiden")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP for nær markedsprisen")
        print("   Løsning: Øk avstanden (sjekk StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Ugyldig volum")
        # Hent symbolgrenser
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Maks: {symbol_info.volume_max:.2f}, "
              f"Steg: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Prisen endret seg, prøver på nytt...")
        await asyncio.sleep(0.1)
        # Prøv ordren på nytt

    else:
        print(f"[X] Feil: {e.mql_error_trade_description()}")
```

### Eksempel 3: Logikk for nye forsøk ved midlertidige feil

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
    """Legg inn ordre med automatisk logikk for nye forsøk."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Suksess
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote – prøv på nytt med en gang
            if is_retcode_requote(retcode):
                print(f"Requote på forsøk {attempt}, prøver på nytt...")
                await asyncio.sleep(0.1)
                continue

            # Feil som kan prøves på nytt – eksponentiell backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Midlertidig feil på forsøk {attempt}, "
                      f"venter {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanent feil – stopp nye forsøk
            raise RuntimeError(
                f"Permanent feil: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Annen feil (nettverk, og så videre)
            raise

    raise RuntimeError(f"Mislyktes etter {max_retries} forsøk")

# Bruk
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Ordre lagt inn: #{ticket}")
except Exception as e:
    print(f"Klarte ikke å legge inn ordre: {e}")
```

### Eksempel 4: Bruke check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode skriver ut formatert melding og returnerer True ved suksess
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ordre-ticket: {result.order}")

# Utskrift ved suksess:
#   [OK] Order placement successful (RetCode: 10009)

# Utskrift ved feil (for eksempel markedet er stengt):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### Eksempel 5: Endre SL/TP med validering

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
    print("[OK] SL/TP oppdatert")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Ny SL/TP er lik gjeldende – ingen handling utført")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posisjonen er allerede lukket av SL/TP eller manuelt")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Ugyldig SL/TP-avstand")
        # Hent symbolets stop-nivå
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minste avstand: {symbol_info.spread} punkter")

    else:
        print(f"[X] Endringen mislyktes: {get_retcode_message(retcode)}")
```

---

## Beste praksis

### GJØR:

1. **Sjekk alltid returned_code** etter handelsoperasjoner
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Suksess
       pass
   ```

2. **Bruk hjelpefunksjoner** for renere kode
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Prøv requotes på nytt** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Prøv på nytt med oppdatert pris
       pass
   ```

4. **Sjekk margin før handel** for å unngå 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Ikke nok margin!")
   ```

### ❌ IKKE:

1. **Ikke ignorer returned_code** – å bare fange unntak er IKKE nok!
   ```python
   # ❌ FEIL – Farlig! Dette ser ut som suksess, men handelen kan ha feilet!
   try:
       result = await service.place_order(request)
       print(f"Ordre: {result.order}")  # ← NEI! Dette kan være 0 hvis handelen feilet
       # Manglende RetCode-sjekk = stille feil!
   except ApiError:
       pass

   # ✅ RIKTIG – Sjekk alltid returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Nå VET vi at handelen lyktes
           print(f"Ordre: {result.order}")
       else:
           # Handelen feilet – håndter feilen
           print(f"Mislyktes: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Håndter API-/tilkoblingsfeil
       print(f"API-feil: {e}")
   ```

2. **Ikke bruk magic-tall** – bruk konstanter
   ```python
   # FEIL:
   if retcode == 10009: ...

   # RIKTIG:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Ikke prøv permanente feil på nytt** (for lite margin, markedet er stengt)
   ```python
   # Bruk is_retcode_retryable() for å sjekke
   if is_retcode_retryable(retcode):
       # Trygt å prøve på nytt
       pass
   ```

4. **Ikke anta at ingen unntak = suksess**
   ```python
   # Du må sjekke både unntak OG RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Handelen mislyktes: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Håndter feil
       pass
   ```

---

## ℹ️ Hurtigreferanse

| Kategori | RetCodes | Handling |
|----------|----------|----------|
| **Suksess** | 10008, 10009, 10010 | Fortsett som vanlig |
| **Requote** | 10004, 10020 | Prøv på nytt med en gang |
| **Midlertidig** | 10012, 10021, 10024, 10028, 10029, 10031 | Prøv på nytt med forsinkelse |
| **Validering** | 10013-10016, 10022, 10030, 10035, 10038 | Rett parametrene |
| **Begrensninger** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Sjekk handelsvilkårene |
| **Grenser** | 10019, 10033, 10034, 10040 | Reduser volum/posisjoner |
| **Tilstand** | 10023, 10025, 10036, 10039 | Sjekk gjeldende tilstand |
| **Avvisning** | 10006, 10007, 10041 | Sjekk forespørselen |
| **Teknisk** | 10011 | Kontakt support |

---

## Konstantreferanse

Alle RetCode-konstanter er definert i `package/MetaRpcMT5/helpers/errors.py`:

```python
# Suksesskoder
TRADE_RETCODE_SUCCESS = 0           # Suksess (generisk, sjelden brukt – foretrekk DONE)
TRADE_RETCODE_DONE = 10009          # Forespørselen ble fullført
TRADE_RETCODE_DONE_PARTIAL = 10010  # Bare en del av forespørselen ble fullført
TRADE_RETCODE_PLACED = 10008        # Ordre lagt inn (ventende ordre aktivert)

# Requote-koder
TRADE_RETCODE_REQUOTE = 10004       # Requote (prisen endret seg, må prøve på nytt)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prisene endret seg (samme som requote)

# Avvisningskoder for forespørsel
TRADE_RETCODE_REJECT = 10006        # Forespørsel avvist av serveren
TRADE_RETCODE_CANCEL = 10007        # Forespørsel kansellert av trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Ugyldig forespørsel
TRADE_RETCODE_INVALID_VOLUME = 10014        # Ugyldig volum i forespørselen
TRADE_RETCODE_INVALID_PRICE = 10015         # Ugyldig pris i forespørselen
TRADE_RETCODE_INVALID_STOPS = 10016         # Ugyldige stops (SL/TP for nær prisen)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Ugyldig utløpsdato for ordre
TRADE_RETCODE_INVALID_FILL = 10030          # Ugyldig fyllingstype for ordre
TRADE_RETCODE_INVALID_ORDER = 10035         # Feil eller forbudt ordretype
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Ugyldig lukkevolum

# Alias for bakoverkompatibilitet
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Koder for handelsbegrensninger
TRADE_RETCODE_TRADE_DISABLED = 10017    # Handel er slått av
TRADE_RETCODE_MARKET_CLOSED = 10018     # Markedet er stengt
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading slått av av serveren
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading slått av av klientterminalen
TRADE_RETCODE_ONLY_REAL = 10032         # Operasjonen er bare tillatt for live-kontoer
TRADE_RETCODE_LONG_ONLY = 10042         # Bare long-posisjoner tillatt
TRADE_RETCODE_SHORT_ONLY = 10043        # Bare short-posisjoner tillatt
TRADE_RETCODE_CLOSE_ONLY = 10044        # Bare lukking av posisjoner tillatt
TRADE_RETCODE_FIFO_CLOSE = 10045        # Posisjon kan bare lukkes etter FIFO-regelen
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Motsatte posisjoner er forbudt (hedging slått av)

# Koder for ressursgrenser
TRADE_RETCODE_NO_MONEY = 10019          # Ikke nok penger (for lite margin)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Antall ventende ordrer har nådd grensen
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volumet av ordrer og posisjoner har nådd grensen
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Antall åpne posisjoner har nådd grensen

# Koder for tekniske problemer
TRADE_RETCODE_ERROR = 10011             # Feil ved behandling av forespørselen
TRADE_RETCODE_TIMEOUT = 10012           # Forespørsel kansellert på grunn av tidsavbrudd
TRADE_RETCODE_NO_QUOTES = 10021         # Ingen kurser for å behandle forespørselen
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # For hyppige forespørsler
TRADE_RETCODE_LOCKED = 10028            # Forespørselen er låst for behandling
TRADE_RETCODE_FROZEN = 10029            # Ordre eller posisjon er frosset
TRADE_RETCODE_NO_CONNECTION = 10031     # Ingen tilkobling til handelsserveren

# Alias for bakoverkompatibilitet
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Koder for tilstandsstyring
TRADE_RETCODE_ORDER_CHANGED = 10023     # Ordretilstanden endret seg under forespørselen
TRADE_RETCODE_NO_CHANGES = 10025        # Ingen endringer i forespørselen
TRADE_RETCODE_POSITION_CLOSED = 10036   # Posisjonen med angitt ID er allerede lukket
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Det finnes allerede en lukkeordre for posisjonen
TRADE_RETCODE_REJECT_CANCEL = 10041     # Aktivering av ventende ordre avvist og kansellert
```


## Ukjent handelsutfall (transportfeil)

Et handelskall — `order_send`, `order_modify`, `order_close` — kan feile på **transportnivå** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` eller `INTERNAL`) **etter at forespørselen allerede kan ha nådd terminalen**. Å sende den på nytt kan legge inn en **duplikat** handel, så SDK-et prøver **ikke** automatisk på nytt — det kaster `TradeOutcomeUnknownError` i stedet. Kall som ikke er handel (bare lesing) prøves fortsatt på nytt / kobles til på nytt transparent.

`TradeOutcomeUnknownError` er både en `ApiError` (`error_code` er `"TRADE_OUTCOME_UNKNOWN"`) og en `grpc.aio.AioRpcError` der `code()` / `details()` bærer den opprinnelige transportstatusen, så både `except ApiError` og `except grpc.RpcError` fanger den. Attributtet `operation` navngir kallet som feilet.

**Ikke send på nytt i blinde.** Ordren kan ha blitt utført, eller ikke. Avstem først mot den faktiske tilstanden (`order_history`, `opened_orders`) og send på nytt bare hvis du bekrefter at handelen ikke gikk gjennom.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transporten feilet ETTER at forespørselen kan ha nådd terminalen – IKKE send på nytt.
    # Avstem med order_history / opened_orders før et eventuelt nytt forsøk.
    print(f"Ukjent utfall for {e.operation}: {e.code()} {e.details()}")
```
