# Referens för MT5-returkoder (RetCodes) - Python

## 🛡️ Vad är en RetCode?

**RetCode** (Return Code, returkod) är en statuskod som MT5-terminalen returnerar efter att en trading-operation har utförts. Koden anger om operationen lyckades eller orsaken till att den misslyckades.

RetCodes **förekommer endast i trading-metoder** eftersom endast trading-operationer går genom brokern och kan avvisas av olika skäl (otillräcklig marginal, ogiltigt pris, stängd marknad osv.).

### Snabbexempel: korrekt hantering av RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Lägg order
result = await service.place_order(request)

# ✅ Kontrollera ALLTID returned_code explicit
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade lyckades! Order #{result.order}")
else:
    print(f"✗ Trade misslyckades: {get_retcode_message(result.returned_code)}")
    # Exempel: "Insufficient funds" (10019) eller "Market closed" (10018)
```

**Viktig poäng:** Inget undantag = API fungerade, men **kontrollera RetCode** för att veta om **traden lyckades**.

---

## RetCode-källa

RetCodes är **standardiserade MQL5-koder** som definieras i MetaQuotes officiella dokumentation:

**MQL5-dokumentation**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Dessa koder är:

- **Enhetliga över alla språk** (C#, Python, Java, Node.js, Go, PHP)
- **Enhetliga med MT5-terminalen** - returneras direkt från trading-servern
- **Definierade i protobuf** - returneras som `uint32`-fältet `returned_code` i trading-resultatstrukturer
- **Tillgängliga som Python-konstanter** - definierade i `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Var används RetCode i API:et?

RetCode returneras i **alla trading-operationer** som ändrar positioner eller ordrar:

### 1. OrderSend (öppna ordrar)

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
    print(f"[OK] Order öppnad: #{ticket}")
except ApiError as e:
    # Kontrollera om det är ett trade-fel med RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Beskrivning: {e.mql_error_trade_description()}")

# Med Service API (mellannivå)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order öppnad! Ticket: {result.order}")
else:
    print(f"[X] Order misslyckades: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (ändra SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Med Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP ändrades utan problem")
except ApiError as e:
    print(f"[X] Ändringen misslyckades: {e.mql_error_trade_description()}")

# Med Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP ändrades utan problem")
else:
    print(f"[X] Ändringen misslyckades: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (stänga positioner)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Med Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Position stängd")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Positionen är redan stängd")
    else:
        print(f"[X] Stängningen misslyckades: {e}")

# Med Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position stängd")
```

---

## 👁️ Varför finns RetCode bara i trading-metoder?

**Informationsmetoder** (hämta priser, symboler, saldo) **returnerar INTE RetCode** eftersom:

- De går inte genom brokern
- De kan inte "avvisas" - antingen finns data eller så uppstår ett gRPC-fel
- De arbetar med lokala terminaldata

**Trading-metoder** returnerar RetCode eftersom:

- Begäran skickas till brokern via trading-servern
- Brokern validerar: marginal, symbolregler, handelstider, gränser
- Brokern kan avvisa begäran av dussintals skäl
- Varje skäl har sin egen unika kod

---

## Komplett RetCode-lista

### Framgångskoder

| Code | Python Constant | Beskrivning | När den returneras |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Begäran slutförd utan problem** | Marknadsorder öppnad/stängd |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Partiell exekvering** | Endast en del av volymen exekverades |
| **10008** | `TRADE_RETCODE_PLACED` | **Pending order lagd** | Limit/Stop-order lagd |

### Requote-koder (nytt försök rekommenderas)

| Code | Python Constant | Beskrivning | Åtgärd |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Priset ändrades, skicka begäran på nytt |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Priset ändrades** | Liknar requote, försök igen |

**Hjälpfunktion:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Försök igen med uppdaterat pris
    pass
```

### ⚠️ Valideringsfel för begäran

| Code | Python Constant | Beskrivning | Vanlig orsak |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Ogiltig begäran** | Felaktiga parametrar |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Ogiltig volym** | Volym < MinVolume eller > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Ogiltigt pris** | Priset matchar inte symbolens regler |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Ogiltiga stops** | SL/TP för nära priset (kontrollera StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Ogiltig förfallotid** | Förfallotiden är felaktig |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Ogiltig fyllnadstyp för order** | Fyllnadstypen är inte tillåten |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Ogiltig ordertyp** | Ordertypen är otillåten för symbolen |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Ogiltig stängningsvolym** | Stängningsvolymen överstiger positionens volym |

### 🚫 Trading-restriktioner

| Code | Python Constant | Beskrivning | Orsak |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Trading inaktiverad** | Trading är inaktiverad för symbolen |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Marknad stängd** | Utanför handelstider |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading inaktiverad av servern** | Servern inaktiverade autotrading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading inaktiverad av klienten** | Terminalen inaktiverade autotrading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Endast riktiga konton** | Åtgärden är inte tillgänglig på demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Endast långa positioner tillåtna** | Korta positioner är otillåtna |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Endast korta positioner tillåtna** | Långa positioner är otillåtna |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Endast stängning av positioner tillåten** | Att öppna nya positioner är otillåtet |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Position stängs endast enligt FIFO-regeln** | FIFO-regeln tillämpas |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Motsatta positioner otillåtna** | Hedging inaktiverad |

### 💰 Resursgränser

| Code | Python Constant | Beskrivning | Lösning |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Otillräckliga medel** | Kontrollera fri marginal |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Gräns för pending orders** | Stäng några pending orders |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volymgräns** | Minska positionens volym |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Positionsgräns** | Stäng några positioner |

### 🔄 Tekniska problem (kan göras om)

| Code | Python Constant | Beskrivning | Kan göras om |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Bearbetningsfel** | Nej |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Timeout för begäran** | Ja |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Inga noteringar** | Ja |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Hastighetsbegränsning** | Ja (med fördröjning) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Begäran låst för bearbetning** | Ja |
| **10029** | `TRADE_RETCODE_FROZEN` | **Order eller position fryst** | Ja |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Ingen anslutning** | Ja |

**Hjälpfunktion:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Säkert att försöka igen med exponentiell backoff
    await asyncio.sleep(2)
    # Försök operationen igen...
```

### Tillståndshantering

| Code | Python Constant | Beskrivning | Betydelse |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Orderns tillstånd ändrades** | Ordern har redan ändrats/stängts |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Inga ändringar** | Nya parametrar = nuvarande parametrar |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Position stängd** | Positionen finns inte |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Stängningsorder finns** | Kan inte stänga mer än positionens volym |

### ❌ Avvisningskoder

| Code | Python Constant | Beskrivning | Orsak |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Begäran avvisad** | Brokern avvisade den |
| **10007** | `TRADE_RETCODE_CANCEL` | **Begäran avbruten** | Avbruten av tradern |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Aktivering av pending order avvisad** | Aktiveringen avvisades och avbröts |

---

## Centraliserad felhanterare (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 tillhandahåller en centraliserad modul för felhantering** som förenklar arbetet med RetCodes.

I stället för att manuellt kontrollera returkoder och skriva egna felmeddelanden kan du använda de inbyggda hjälpfunktionerna från `package/MetaRpcMT5/helpers/errors.py`:

### Vad som finns inuti

Modulen innehåller:

- **Alla RetCode-konstanter** (t.ex. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Hjälpfunktioner** för att kontrollera returkoder (`is_retcode_success`, `is_retcode_requote` osv.)

- **Läsbara felmeddelanden** för alla RetCodes

- **Färdig felhanteringslogik** för vanliga scenarier

### Varför använda den?

✅ **Inga magiska tal** - använd namngivna konstanter i stället för `10009`, `10019`

✅ **Automatiska felbeskrivningar** - få läsbara meddelanden för valfri RetCode

✅ **Smart kategorisering** - identifiera enkelt requotes, fel som kan göras om osv.

✅ **Konsekvent felhantering** - använd samma logik i hela ditt projekt

### När du bör kontrollera RetCode explicit

**KRITISKT:** Du **MÅSTE kontrollera** `returned_code` **explicit** efter varje trading-operation:

```python
# ❌ FEL - Att bara fånga undantag räcker INTE!
try:
    result = await service.place_order(request)
    print(f"Order lagd: {result.order}")  # ← Detta betyder inte att det lyckades!
except ApiError as e:
    print(f"Fel: {e}")

# ✅ RÄTT - Kontrollera alltid returned_code
try:
    result = await service.place_order(request)

    # MÅSTE kontrollera RetCode explicit
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order lagd: {result.order}")
    else:
        print(f"✗ Order misslyckades: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API-fel: {e}")
```

**Varför?** Eftersom:

- Inget undantag betyder att **API-anropet lyckades** (anslutning OK, terminalen svarade)

- Men det betyder **INTE** att **traden lyckades** (brokern kan ha avvisat den)

- Du måste kontrollera `returned_code` för att veta det **verkliga trade-resultatet**

---

## Python-hjälpfunktioner

Modulen `package/MetaRpcMT5/helpers/errors.py` tillhandahåller hjälpfunktioner för att arbeta med RetCodes:

### is_retcode_success()

Kontrollerar om RetCode anger att traden exekverades utan problem.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Användning
if is_retcode_success(result.returned_code):
    print("Trade lyckades!")

# Returnerar True endast för retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Kontrollerar om RetCode anger en prisändring (requote) - säkert att försöka igen omedelbart.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Användning
if is_retcode_requote(result.returned_code):
    print("Priset ändrades, försöker igen...")
    # Försök igen med uppdaterat pris

# Returnerar True för 10004 eller 10020
```

### is_retcode_retryable()

Kontrollerar om RetCode anger ett tillfälligt fel - säkert att försöka igen med fördröjning.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Användning
if is_retcode_retryable(result.returned_code):
    # Dessa fel är tillfälliga, försök igen med fördröjning
    await asyncio.sleep(2)
    # Försök operationen igen

# Returnerar True för: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Returnerar en läsbar beskrivning för valfri RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Användning
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Fel: {get_retcode_message(result.returned_code)}")

# Returnerar en läsbar beskrivning för valfri RetCode
```

### check_retcode()

Skriver ut ett formaterat meddelande med tips och returnerar `True` om det lyckades.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Användning
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order-ticket: {result.order}")

# Skriver ut ett formaterat meddelande och användbara tips för vanliga fel
```

---

## Användningsexempel

### Exempel 1: Grundläggande orderläggning med RetCode-kontroll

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
    # Skapa en MT5Account-instans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Anslut till MT5-servern
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Skapa service och sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Lägg en köp-marknadsorder
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Marknadsorder
        )

        result = await service.place_order(request)

        # Kontrollera RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order öppnades utan problem!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volym: {result.volume:.2f} lots")
            print(f"   Pris: {result.price:.5f}")
        else:
            print(f"[X] Order misslyckades!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Beskrivning: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Exempel 2: Hantera vanliga fel (if/elif-sats)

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
    print(f"[OK] Order #{ticket} öppnad")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Otillräckliga medel!")
        print("   Lösning: Minska volymen eller tillför marginal")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Marknad stängd")
        print("   Lösning: Försök under handelstiderna")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP för nära marknadspriset")
        print("   Lösning: Öka avståndet (kontrollera StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Ogiltig volym")
        # Hämta symbolens gränser
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Priset ändrades, försöker igen...")
        await asyncio.sleep(0.1)
        # Försök ordern igen

    else:
        print(f"[X] Fel: {e.mql_error_trade_description()}")
```

### Exempel 3: Logik för nya försök vid tillfälliga fel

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
    """Lägg order med automatisk logik för nya försök."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Lyckades
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - försök igen omedelbart
            if is_retcode_requote(retcode):
                print(f"Requote vid försök {attempt}, försöker igen...")
                await asyncio.sleep(0.1)
                continue

            # Fel som kan göras om - exponentiell backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Tillfälligt fel vid försök {attempt}, "
                      f"väntar {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanent fel - sluta försöka igen
            raise RuntimeError(
                f"Permanent fel: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Annat fel (nätverk osv.)
            raise

    raise RuntimeError(f"Misslyckades efter {max_retries} försök")

# Användning
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order lagd: #{ticket}")
except Exception as e:
    print(f"Misslyckades med att lägga order: {e}")
```

### Exempel 4: Använda check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode skriver ut ett formaterat meddelande och returnerar True om det lyckas
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order-ticket: {result.order}")

# Utdata vid framgång:
#   [OK] Orderläggning lyckades (RetCode: 10009)

# Utdata vid fel (t.ex. stängd marknad):
#   [FAIL] Orderläggning misslyckades (RetCode: 10018)
#      Marknaden är stängd
#      Tips: Marknaden är stängd - kontrollera handelstiderna
```

### Exempel 5: Ändra SL/TP med validering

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
    print("[OK] SL/TP uppdaterades utan problem")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Nya SL/TP är samma som nuvarande - ingen åtgärd vidtogs")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Positionen är redan stängd av SL/TP eller manuellt")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Ogiltigt SL/TP-avstånd")
        # Hämta symbolens stop-nivå
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minsta avstånd: {symbol_info.spread} points")

    else:
        print(f"[X] Ändringen misslyckades: {get_retcode_message(retcode)}")
```

---

## Bästa praxis

### GÖR:

1. **Kontrollera alltid returned_code** efter trading-operationer
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Lyckades
       pass
   ```

2. **Använd hjälpfunktioner** för renare kod
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Försök igen vid requotes** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Försök igen med uppdaterat pris
       pass
   ```

4. **Kontrollera marginalen före trading** för att undvika 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Otillräcklig marginal!")
   ```

### ❌ GÖR INTE:

1. **Ignorera inte returned_code** - att bara fånga undantag räcker INTE!
   ```python
   # ❌ FEL - Farligt! Det här ser ut som framgång men traden kan ha misslyckats!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← NEJ! Detta kan vara 0 om traden misslyckades
       # Saknad RetCode-kontroll = tysta fel!
   except ApiError:
       pass

   # ✅ RÄTT - Kontrollera alltid returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Nu VET vi att traden lyckades
           print(f"Order: {result.order}")
       else:
           # Traden misslyckades - hantera felet
           print(f"Misslyckades: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Hantera API-/anslutningsfel
       print(f"API-fel: {e}")
   ```

2. **Använd inte magiska tal** - använd konstanter
   ```python
   # FEL:
   if retcode == 10009: ...

   # RÄTT:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Försök inte igen vid permanenta fel** (otillräcklig marginal, stängd marknad)
   ```python
   # Använd is_retcode_retryable() för att kontrollera
   if is_retcode_retryable(retcode):
       # Säkert att försöka igen
       pass
   ```

4. **Anta inte att inget undantag = framgång**
   ```python
   # Måste kontrollera både undantag OCH RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade misslyckades: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Hantera felet
       pass
   ```

---

## ℹ️ Snabbreferenstabell

| Kategori | RetCodes | Åtgärd |
|----------|----------|--------|
| **Framgång** | 10008, 10009, 10010 | Fortsätt som vanligt |
| **Requote** | 10004, 10020 | Försök igen omedelbart |
| **Tillfälligt** | 10012, 10021, 10024, 10028, 10029, 10031 | Försök igen med fördröjning |
| **Validering** | 10013-10016, 10022, 10030, 10035, 10038 | Åtgärda parametrarna |
| **Restriktioner** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Kontrollera handelsvillkoren |
| **Gränser** | 10019, 10033, 10034, 10040 | Minska volym/positioner |
| **Tillstånd** | 10023, 10025, 10036, 10039 | Kontrollera aktuellt tillstånd |
| **Avvisning** | 10006, 10007, 10041 | Kontrollera begäran |
| **Tekniskt** | 10011 | Kontakta support |

---

## Konstantreferens

Alla RetCode-konstanter definieras i `package/MetaRpcMT5/helpers/errors.py`:

```python
# Framgångskoder
TRADE_RETCODE_SUCCESS = 0           # Framgång (generisk, används sällan - föredra DONE)
TRADE_RETCODE_DONE = 10009          # Begäran slutförd utan problem
TRADE_RETCODE_DONE_PARTIAL = 10010  # Endast en del av begäran slutfördes
TRADE_RETCODE_PLACED = 10008        # Order lagd (pending order aktiverad)

# Requote-koder
TRADE_RETCODE_REQUOTE = 10004       # Requote (priset ändrades, nytt försök behövs)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Priserna ändrades (samma som requote)

# Koder för avvisning av begäran
TRADE_RETCODE_REJECT = 10006        # Begäran avvisad av servern
TRADE_RETCODE_CANCEL = 10007        # Begäran avbruten av tradern
TRADE_RETCODE_INVALID_REQUEST = 10013       # Ogiltig begäran
TRADE_RETCODE_INVALID_VOLUME = 10014        # Ogiltig volym i begäran
TRADE_RETCODE_INVALID_PRICE = 10015         # Ogiltigt pris i begäran
TRADE_RETCODE_INVALID_STOPS = 10016         # Ogiltiga stops (SL/TP för nära priset)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Ogiltigt förfallodatum för order
TRADE_RETCODE_INVALID_FILL = 10030          # Ogiltig fyllnadstyp för order
TRADE_RETCODE_INVALID_ORDER = 10035         # Felaktig eller otillåten ordertyp
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Ogiltig stängningsvolym

# Alias för bakåtkompatibilitet
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Koder för trading-restriktioner
TRADE_RETCODE_TRADE_DISABLED = 10017    # Trading är inaktiverad
TRADE_RETCODE_MARKET_CLOSED = 10018     # Marknaden är stängd
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading inaktiverad av servern
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading inaktiverad av klientterminalen
TRADE_RETCODE_ONLY_REAL = 10032         # Operationen tillåts endast för live-konton
TRADE_RETCODE_LONG_ONLY = 10042         # Endast långa positioner tillåtna
TRADE_RETCODE_SHORT_ONLY = 10043        # Endast korta positioner tillåtna
TRADE_RETCODE_CLOSE_ONLY = 10044        # Endast stängningsoperationer för positioner tillåtna
TRADE_RETCODE_FIFO_CLOSE = 10045        # Position stängs endast enligt FIFO-regeln
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Motsatta positioner otillåtna (hedging inaktiverad)

# Koder för resursgränser
TRADE_RETCODE_NO_MONEY = 10019          # Inte tillräckligt med pengar (otillräcklig marginal)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Antalet pending orders nådde gränsen
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volymen av ordrar och positioner nådde gränsen
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Antalet öppna positioner nådde gränsen

# Koder för tekniska problem
TRADE_RETCODE_ERROR = 10011             # Fel vid bearbetning av begäran
TRADE_RETCODE_TIMEOUT = 10012           # Begäran avbruten på grund av timeout
TRADE_RETCODE_NO_QUOTES = 10021         # Inga noteringar för att bearbeta begäran
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # För frekventa begäranden
TRADE_RETCODE_LOCKED = 10028            # Begäran låst för bearbetning
TRADE_RETCODE_FROZEN = 10029            # Order eller position fryst
TRADE_RETCODE_NO_CONNECTION = 10031     # Ingen anslutning till trading-servern

# Alias för bakåtkompatibilitet
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Koder för tillståndshantering
TRADE_RETCODE_ORDER_CHANGED = 10023     # Orderns tillstånd ändrades under begäran
TRADE_RETCODE_NO_CHANGES = 10025        # Inga ändringar i begäran
TRADE_RETCODE_POSITION_CLOSED = 10036   # Positionen med angivet ID är redan stängd
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # En stängningsorder finns redan för positionen
TRADE_RETCODE_REJECT_CANCEL = 10041     # Aktivering av pending order avvisad och avbruten
```


## Okänt trade-utfall (transportfel)

Ett trade-anrop - `order_send`, `order_modify`, `order_close` - kan misslyckas på **transport**-nivå (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` eller `INTERNAL`) **efter att begäran kan ha nått terminalen**. Att skicka om den kan lägga en **dubblett** av traden, så SDK:n gör **inte** om anropet automatiskt - den höjer `TradeOutcomeUnknownError` i stället. Anrop som inte är trades (skrivskyddade) görs fortfarande om / återansluts transparent.

`TradeOutcomeUnknownError` är samtidigt ett `ApiError` (dess `error_code` är `"TRADE_OUTCOME_UNKNOWN"`) och ett `grpc.aio.AioRpcError` vars `code()` / `details()` bär den ursprungliga transportstatusen, så både `except ApiError` och `except grpc.RpcError` fångar den. Dess `operation`-attribut namnger det anrop som misslyckades.

**Skicka inte om i blindo.** Ordern kan ha exekverats eller inte. Stäm av mot det verkliga tillståndet först (`order_history`, `opened_orders`) och skicka om endast om du bekräftar att traden inte gick igenom.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transporten misslyckades EFTER att begäran kan ha nått terminalen - skicka INTE om.
    # Stäm av mot order_history / opened_orders före varje nytt försök.
    print(f"Okänt utfall för {e.operation}: {e.code()} {e.details()}")
```
