# Coduri de rezultat MT5 (RetCodes) în Python

## 🛡️ Ce este un RetCode?

Un **RetCode** este codul pe care terminalul MT5 îl returnează după o operațiune de tranzacționare. El indică dacă operațiunea a reușit sau din ce motiv a eșuat.

Codurile apar în metodele de tranzacționare, deoarece cererile ajung la broker, care le poate respinge din motive precum marja insuficientă, prețul nevalid sau închiderea pieței.

### Exemplu rapid de verificare a codului de rezultat

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Plasează ordinul
result = await service.place_order(request)

# ✅ Verifică explicit codul returned_code
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Tranzacție reușită. Ordinul nr. {result.order}")
else:
    print(f"✗ Tranzacția a eșuat: {get_retcode_message(result.returned_code)}")
    # De exemplu: „Fonduri insuficiente” (10019) sau „Piață închisă” (10018)
```

Un apel API poate primi un răspuns chiar dacă ordinul a fost respins. Verifică **RetCode** pentru a afla rezultatul tranzacției.

---

## De unde provin codurile de rezultat

Codurile de rezultat urmează standardul MQL5 publicat de MetaQuotes.

**Documentația MQL5:** [Coduri de rezultat ale tranzacțiilor (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Aceste coduri au aceeași semnificație în terminal și în SDK-uri:

- Se folosesc în toate limbajele acceptate (C#, Python, Java, Node.js, Go și PHP).
- Serverul de tranzacționare le trimite terminalului MT5.
- În Protobuf, apar în câmpul `returned_code`, de tip `uint32`, din rezultatele operațiunilor.
- În Python, sunt definite ca valori constante în `package/MetaRpcMT5/helpers/errors.py`.

---

## 📥 Unde apare RetCode în API?

Operațiunile de tranzacționare care modifică poziții sau ordine returnează un cod RetCode.

### 1. OrderSend (plasarea ordinelor)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Cu API-ul MT5Sugar
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Ordin plasat: nr. {ticket}")
except ApiError as e:
    # Citește codul de rezultat al erorii de tranzacționare
    retcode = e.mql_error_trade_int_code()
    print(f"Cod de rezultat: {retcode}")
    print(f"Descriere: {e.mql_error_trade_description()}")

# Cu API-ul MT5Service, la nivel intermediar
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Ordin plasat: nr. {result.order}")
else:
    print(f"[X] Ordinul a eșuat: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (modificarea SL și TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Cu API-ul MT5Sugar
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL și TP au fost actualizate")
except ApiError as e:
    print(f"[X] Modificarea a eșuat: {e.mql_error_trade_description()}")

# Cu API-ul MT5Service
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL și TP au fost actualizate")
else:
    print(f"[X] Modificarea a eșuat: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (închiderea pozițiilor)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Cu API-ul MT5Sugar
try:
    await sugar.close_position(ticket)
    print("[OK] Poziție închisă")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[ATENȚIE] Poziția este deja închisă")
    else:
        print(f"[X] Închiderea poziției a eșuat: {e}")

# Cu API-ul MT5Service
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Poziție închisă")
```

---

## 👁️ De ce apare RetCode doar în metodele de tranzacționare?

**Metodele de informare**, care citesc prețuri, simboluri sau soldul, lucrează cu datele terminalului.

- Cererea se oprește la terminal.
- Rezultatul este fie o valoare, fie o eroare gRPC.
- Datele sunt citite din terminalul local.

**Metodele de tranzacționare** primesc un RetCode:

- Cererea este transmisă brokerului prin serverul de tranzacționare.
- Brokerul verifică marja, regulile instrumentului, programul și limitele de tranzacționare.
- Oricare dintre aceste verificări poate duce la respingerea cererii.
- Codul arată motivul respingerii.

---

## Lista completă a codurilor de rezultat

### Operațiuni reușite

| Cod | Constantă Python | Descriere | Când se returnează |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Cerere finalizată** | Ordinul la piață a fost executat |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Execuție parțială** | S-a executat doar o parte din volum |
| **10008** | `TRADE_RETCODE_PLACED` | **Ordin în așteptare plasat** | Ordinul Limit sau Stop a fost plasat |

### Recotări (se poate reîncerca)

| Cod | Constantă Python | Descriere | Acțiune |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Recotare** | Prețul s-a schimbat. Reîncearcă la prețul actualizat. |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Preț modificat** | Actualizează prețul și reîncearcă. |

**Funcție auxiliară:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Reîncearcă la prețul actualizat
    pass
```

### ⚠️ Erori de validare

| Cod | Constantă Python | Descriere | Cauză frecventă |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Cerere nevalidă** | Parametri incorecți |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Volum nevalid** | Volumul este sub MinVolume sau peste MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Preț nevalid** | Prețul nu respectă regulile instrumentului |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Praguri SL sau TP nevalide** | Sunt prea aproape de preț. Verifică StopLevel. |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Expirare nevalidă** | Termenul de expirare este incorect |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Politică de executare nevalidă** | Politica de executare nu este permisă |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Tip de ordin nevalid** | Instrumentul nu acceptă acest tip de ordin |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Volum de închidere nevalid** | Volumul cerut depășește volumul poziției |

### 🚫 Restricții de tranzacționare

| Cod | Constantă Python | Descriere | Motiv |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Tranzacționare dezactivată** | Tranzacționarea este dezactivată pentru acest instrument |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Piață închisă** | Cererea a fost trimisă în afara orelor de tranzacționare |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Tranzacționare automată dezactivată de server** | Serverul a dezactivat tranzacționarea automată |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Tranzacționare automată dezactivată de client** | Terminalul a dezactivat tranzacționarea automată |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Doar conturi reale** | Operațiunea nu este disponibilă pe conturi demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Doar poziții long** | Pozițiile short sunt interzise |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Doar poziții short** | Pozițiile long sunt interzise |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Doar închiderea pozițiilor** | Deschiderea de poziții noi este interzisă |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Închidere în ordinea FIFO** | Pozițiile se închid în ordinea în care au fost deschise |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Poziții opuse interzise** | Hedgingul este dezactivat |

### 💰 Limite de resurse

| Cod | Constantă Python | Descriere | Soluție |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Fonduri insuficiente** | Verifică marja disponibilă |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limită de ordine în așteptare** | Anulează câteva ordine în așteptare |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Limită de volum** | Redu volumul poziției |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Limită de poziții** | Închide câteva poziții |

### 🔄 Probleme tehnice

| Cod | Constantă Python | Descriere | Se poate reîncerca? |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Eroare de procesare** | Nu |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Cerere expirată** | Da |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Cotații indisponibile** | Da |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Prea multe cereri** | Da, după o pauză |
| **10028** | `TRADE_RETCODE_LOCKED` | **Cerere blocată pentru procesare** | Da |
| **10029** | `TRADE_RETCODE_FROZEN` | **Ordin sau poziție blocată** | Da |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Conexiune indisponibilă** | Da |

**Funcție auxiliară:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Reîncearcă cu o pauză care crește exponențial
    await asyncio.sleep(2)
    # Repetă operațiunea
```

### Starea ordinelor și a pozițiilor

| Cod | Constantă Python | Descriere | Semnificație |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Starea ordinului s-a schimbat** | Ordinul a fost deja modificat sau închis |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Nicio modificare** | Parametrii noi coincid cu cei existenți |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Poziție închisă** | Poziția nu mai există |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Există deja un ordin de închidere** | Volumul cumulat de închidere nu poate depăși volumul poziției |

### ❌ Cereri respinse sau anulate

| Cod | Constantă Python | Descriere | Motiv |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Cerere respinsă** | Brokerul a respins cererea |
| **10007** | `TRADE_RETCODE_CANCEL` | **Cerere anulată** | Cererea a fost anulată de trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Activarea ordinului în așteptare a fost respinsă** | Ordinul a fost anulat după respingere |

---

## Tratarea centralizată a erorilor (`package/MetaRpcMT5/helpers/errors.py`)

PyMT5 oferă un modul comun pentru interpretarea codurilor de rezultat și tratarea erorilor.

Funcțiile auxiliare din `package/MetaRpcMT5/helpers/errors.py` verifică aceste coduri și furnizează mesaje gata de afișat.

### Ce conține modulul

În modul găsești:

- **Constantele codurilor de rezultat**, de exemplu `TRADE_RETCODE_DONE` și `TRADE_RETCODE_NO_MONEY`.

- **Funcții auxiliare** de verificare, precum `is_retcode_success` și `is_retcode_requote`.

- **Descrieri ale erorilor** pentru toate codurile de rezultat.

- **Funcții pentru tratarea erorilor** în situații frecvente.

### Avantaje

✅ **Constante cu nume explicite**, precum cele pentru codurile `10009` și `10019`.

✅ **Descrieri ușor de citit** pentru toate codurile.

✅ **Identificarea rapidă** a recotărilor și a erorilor pentru care se poate reîncerca.

✅ **Tratarea consecventă** a erorilor în întregul proiect.

### Când trebuie să verifici explicit RetCode?

Verifică **`returned_code`** după fiecare operațiune de tranzacționare.

```python
# ❌ Incomplet: tratează doar excepțiile
try:
    result = await service.place_order(request)
    print(f"Ordin plasat: {result.order}")  # Mesajul poate apărea și dacă brokerul a respins ordinul
except ApiError as e:
    print(f"Eroare: {e}")

# ✅ Corect: verifică întotdeauna returned_code
try:
    result = await service.place_order(request)

    # Verifică explicit codul de rezultat
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Ordin plasat: {result.order}")
    else:
        print(f"✗ Ordinul a eșuat: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Eroare API: {e}")
```

**De ce contează verificarea?**

- Dacă apelul nu ridică o excepție, înseamnă că terminalul a răspuns.

- Răspunsul poate conține o respingere din partea brokerului.

- Citește `returned_code` pentru a afla rezultatul efectiv al tranzacției.

---

## Funcții auxiliare pentru Python

Funcțiile de mai jos sunt disponibile în `package/MetaRpcMT5/helpers/errors.py`.

### is_retcode_success()

Verifică dacă acest cod indică finalizarea cu succes a tranzacției.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Exemplu de utilizare
if is_retcode_success(result.returned_code):
    print("Tranzacție reușită")

# Returnează True doar pentru retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Verifică dacă s-a schimbat prețul. În cazul unei recotări, poți reîncerca imediat cu prețul actualizat.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Exemplu de utilizare
if is_retcode_requote(result.returned_code):
    print("Prețul s-a schimbat. Reîncerc...")
    # Reîncearcă la prețul actualizat

# Returnează True pentru 10004 sau 10020
```

### is_retcode_retryable()

Verifică dacă este vorba de o eroare temporară, pentru care se poate reîncerca după o pauză.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Exemplu de utilizare
if is_retcode_retryable(result.returned_code):
    # Pentru erorile temporare, așteaptă înainte să reîncerci
    await asyncio.sleep(2)
    # Repetă operațiunea

# Returnează True la expirare, lipsă conexiune, blocare, prea multe cereri sau lipsă cotații
```

### get_retcode_message()

Returnează o descriere ușor de citit pentru codul dat.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Exemplu de utilizare
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Eroare: {get_retcode_message(result.returned_code)}")

# Returnează descrierea codului de rezultat
```

### check_retcode()

Afișează un mesaj formatat, cu indicații, și returnează `True` dacă operațiunea a reușit.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Exemplu de utilizare
result = await service.place_order(request)
if check_retcode(result.returned_code, "Plasarea ordinului"):
    print(f"Numărul ordinului: {result.order}")

# Afișează un mesaj formatat și indicații pentru erorile frecvente
```

---

## Exemple de utilizare

### Exemplul 1: Plasarea unui ordin și verificarea codului de rezultat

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
    # Creează o instanță MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Conectează-te la serverul MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Inițializează MT5Service și MT5Sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Plasează un ordin de cumpărare la piață
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Ordin la piață
        )

        result = await service.place_order(request)

        # Verifică rezultatul tranzacției
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Ordin plasat cu succes")
            print(f"   Numărul ordinului: {result.order}")
            print(f"   Volum: {result.volume:.2f} loturi")
            print(f"   Preț: {result.price:.5f}")
        else:
            print(f"[X] Ordinul a eșuat")
            print(f"   Cod de rezultat: {result.returned_code}")
            print(f"   Descriere: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Exemplul 2: Tratarea erorilor frecvente cu if/elif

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
    print(f"[OK] Ordinul nr. {ticket} a fost plasat")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[ATENȚIE] Fonduri insuficiente")
        print("   Redu volumul sau mărește marja disponibilă")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[ATENȚIE] Piața este închisă")
        print("   Reîncearcă în timpul orelor de tranzacționare")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[ATENȚIE] SL sau TP prea aproape de prețul pieței")
        print("   Mărește distanța și verifică StopLevel")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[ATENȚIE] Volum nevalid")
        # Citește limitele de volum ale instrumentului
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Minim: {symbol_info.volume_min:.2f}, "
              f"maxim: {symbol_info.volume_max:.2f}, "
              f"pas: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[ATENȚIE] Prețul s-a schimbat. Reîncerc...")
        await asyncio.sleep(0.1)
        # Retrimite ordinul cu date actualizate

    else:
        print(f"[X] Eroare: {e.mql_error_trade_description()}")
```

### Exemplul 3: Reîncercarea după erori temporare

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
    """Plasează un ordin, cu reîncercare automată pentru erorile temporare."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Operațiunea a reușit
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # La recotare, reîncearcă imediat
            if is_retcode_requote(retcode):
                print(f"Recotare la încercarea {attempt}. Reîncerc...")
                await asyncio.sleep(0.1)
                continue

            # Pentru o eroare temporară, mărește pauza dintre încercări
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1 s, 2 s, 3 s
                print(f"Eroare temporară la încercarea {attempt}. "
                      f"Reîncerc după {wait_time} s...")
                await asyncio.sleep(wait_time)
                continue

            # La o eroare persistentă, oprește încercările
            raise RuntimeError(
                f"Eroare persistentă: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Altă eroare, de exemplu de rețea
            raise

    raise RuntimeError(f"Ordinul a eșuat după {max_retries} încercări")

# Exemplu de utilizare
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Ordin plasat: nr. {ticket}")
except Exception as e:
    print(f"Ordinul nu a putut fi plasat: {e}")
```

### Exemplul 4: Utilizarea funcției check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode afișează mesajul formatat și returnează True la succes
if check_retcode(result.returned_code, "Plasarea ordinului"):
    print(f"Numărul ordinului: {result.order}")

# Rezultat la succes (traducerea mesajului din bibliotecă):
#   [OK] Ordin plasat cu succes (cod de rezultat: 10009)

# Rezultat la eșec (de exemplu, când piața este închisă):
#   [FAIL] Ordinul nu a putut fi plasat (cod de rezultat: 10018)
#      Piața este închisă
#      Indicație: verifică programul de tranzacționare
```

### Exemplul 5: Modificarea și validarea SL și TP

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
    print("[OK] SL și TP au fost actualizate")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[ATENȚIE] Nivelurile SL și TP coincid cu cele curente. Nu s-a modificat nimic.")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[ATENȚIE] Poziția a fost deja închisă manual sau prin SL ori TP")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Distanță nevalidă pentru SL sau TP")
        # Citește limita de distanță pentru instrument
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Distanță minimă: {symbol_info.spread} puncte")

    else:
        print(f"[X] Modificarea a eșuat: {get_retcode_message(retcode)}")
```

---

## Bune practici

### Ce să faci

1. **Verifică întotdeauna `returned_code`** după operațiunile de tranzacționare.
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Operațiunea a reușit
       pass
   ```

2. **Folosește funcțiile auxiliare** pentru a păstra codul ușor de citit.
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Reîncearcă la recotare** (10004, 10020).
   ```python
   if is_retcode_requote(retcode):
       # Reîncearcă la prețul actualizat
       pass
   ```

4. **Verifică marja înainte de tranzacționare** pentru a evita eroarea 10019.
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Marjă insuficientă")
   ```

### ❌ Ce să eviți

1. **Verificarea exclusivă a excepțiilor.** Citește și `returned_code`.
   ```python
   # ❌ Greșit: mesajul pare să confirme o tranzacție care poate să fi eșuat
   try:
       result = await service.place_order(request)
       print(f"Ordin: {result.order}")  # Ordinul poate avea valoarea 0 dacă tranzacția a eșuat
       # Fără verificarea codului de rezultat, eroarea poate trece neobservată
   except ApiError:
       pass

   # ✅ Corect: verifică întotdeauna returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Codul confirmă că tranzacția a reușit
           print(f"Ordin: {result.order}")
       else:
           # Tranzacția a eșuat. Tratează eroarea.
           print(f"Operațiunea a eșuat: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Tratează eroarea de API sau de conexiune
       print(f"Eroare API: {e}")
   ```

2. **Codurile numerice scrise direct în condiții.** Folosește constantele.
   ```python
   # Greșit:
   if retcode == 10009: ...

   # Corect:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Retrimiterea unei cereri cât timp cauza erorii persistă**, de exemplu când marja este insuficientă sau piața este închisă.
   ```python
   # Verifică dacă eroarea permite o nouă încercare
   if is_retcode_retryable(retcode):
       # Poți reîncerca
       pass
   ```

4. **Presupunerea că orice răspuns înseamnă o tranzacție reușită.**
   ```python
   # Tratează atât excepțiile, cât și codurile de rezultat
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Tranzacția a eșuat: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Tratează eroarea
       pass
   ```

---

## ℹ️ Tabel de referință rapidă

| Categorie | Coduri de rezultat | Acțiune |
|----------|----------|--------|
| **Succes** | 10008, 10009, 10010 | Continuă procesarea |
| **Recotare** | 10004, 10020 | Reîncearcă imediat |
| **Eroare temporară** | 10012, 10021, 10024, 10028, 10029, 10031 | Reîncearcă după o pauză |
| **Validare** | 10013-10016, 10022, 10030, 10035, 10038 | Corectează parametrii |
| **Restricții** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Verifică regulile de tranzacționare |
| **Limite** | 10019, 10033, 10034, 10040 | Redu volumul sau numărul de poziții |
| **Stare** | 10023, 10025, 10036, 10039 | Verifică starea curentă |
| **Respingere** | 10006, 10007, 10041 | Verifică cererea |
| **Eroare tehnică** | 10011 | Contactează serviciul de asistență |

---

## Referința constantelor

Toate constantele codurilor de rezultat sunt definite în `package/MetaRpcMT5/helpers/errors.py`.

```python
# Coduri de succes
TRADE_RETCODE_SUCCESS = 0           # Succes generic, folosit rar. Preferă DONE.
TRADE_RETCODE_DONE = 10009          # Cerere finalizată cu succes
TRADE_RETCODE_DONE_PARTIAL = 10010  # Cerere executată parțial
TRADE_RETCODE_PLACED = 10008        # Ordin în așteptare plasat

# Coduri de recotare
TRADE_RETCODE_REQUOTE = 10004       # Recotare: prețul s-a schimbat, reîncearcă
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prețul s-a schimbat, ca la recotare

# Coduri de respingere a cererilor
TRADE_RETCODE_REJECT = 10006        # Cerere respinsă de server
TRADE_RETCODE_CANCEL = 10007        # Cerere anulată de trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Cerere nevalidă
TRADE_RETCODE_INVALID_VOLUME = 10014        # Volum nevalid în cerere
TRADE_RETCODE_INVALID_PRICE = 10015         # Preț nevalid în cerere
TRADE_RETCODE_INVALID_STOPS = 10016         # SL sau TP prea aproape de preț
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Expirarea ordinului este nevalidă
TRADE_RETCODE_INVALID_FILL = 10030          # Politică de executare nevalidă
TRADE_RETCODE_INVALID_ORDER = 10035         # Tip de ordin incorect sau interzis
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Volum de închidere nevalid

# Alias pentru compatibilitate cu versiunile anterioare
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Coduri pentru restricțiile de tranzacționare
TRADE_RETCODE_TRADE_DISABLED = 10017    # Tranzacționarea este dezactivată
TRADE_RETCODE_MARKET_CLOSED = 10018     # Piața este închisă
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Tranzacționarea automată e dezactivată de server
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Tranzacționarea automată e dezactivată de terminal
TRADE_RETCODE_ONLY_REAL = 10032         # Operațiune permisă doar pe conturi reale
TRADE_RETCODE_LONG_ONLY = 10042         # Sunt permise doar pozițiile long
TRADE_RETCODE_SHORT_ONLY = 10043        # Sunt permise doar pozițiile short
TRADE_RETCODE_CLOSE_ONLY = 10044        # Se pot doar închide poziții
TRADE_RETCODE_FIFO_CLOSE = 10045        # Pozițiile se închid în ordinea FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Poziții opuse interzise; hedging dezactivat

# Coduri pentru limitele de resurse
TRADE_RETCODE_NO_MONEY = 10019          # Fonduri sau marjă insuficiente
TRADE_RETCODE_LIMIT_ORDERS = 10033      # S-a atins limita de ordine în așteptare
TRADE_RETCODE_LIMIT_VOLUME = 10034      # S-a atins limita de volum a ordinelor și pozițiilor
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # S-a atins limita de poziții deschise

# Coduri pentru problemele tehnice
TRADE_RETCODE_ERROR = 10011             # Eroare la procesarea cererii
TRADE_RETCODE_TIMEOUT = 10012           # Cerere anulată la expirarea timpului de așteptare
TRADE_RETCODE_NO_QUOTES = 10021         # Lipsesc cotațiile necesare procesării
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Cereri prea frecvente
TRADE_RETCODE_LOCKED = 10028            # Cererea este blocată pentru procesare
TRADE_RETCODE_FROZEN = 10029            # Ordinul sau poziția este blocată
TRADE_RETCODE_NO_CONNECTION = 10031     # Conexiune indisponibilă la serverul de tranzacționare

# Aliasuri pentru compatibilitate cu versiunile anterioare
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Coduri privind starea ordinelor și a pozițiilor
TRADE_RETCODE_ORDER_CHANGED = 10023     # Starea ordinului s-a schimbat în timpul cererii
TRADE_RETCODE_NO_CHANGES = 10025        # Cererea nu schimbă parametrii existenți
TRADE_RETCODE_POSITION_CLOSED = 10036   # Poziția cu identificatorul dat este deja închisă
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Există deja un ordin de închidere pentru poziție
TRADE_RETCODE_REJECT_CANCEL = 10041     # Ordinul în așteptare a fost respins la activare și anulat
```


## Rezultat necunoscut după o eroare de transport

Un apel de tranzacționare precum `order_send`, `order_modify` sau `order_close` poate întâmpina la nivel de transport o eroare gRPC (`UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` sau `INTERNAL`) după ce cererea a ajuns deja la terminal. Retrimiterea ar putea duplica tranzacția. De aceea, SDK-ul ridică `TradeOutcomeUnknownError` și lasă apelantul să verifice rezultatul. Pentru apelurile de citire, SDK-ul poate restabili conexiunea sau reîncerca automat.

`TradeOutcomeUnknownError` este atât un `ApiError`, cu `error_code` setat la `"TRADE_OUTCOME_UNKNOWN"`, cât și un `grpc.aio.AioRpcError`. Metodele `code()` și `details()` păstrează starea inițială a erorii de transport. Excepția poate fi prinsă atât cu `except ApiError`, cât și cu `except grpc.RpcError`. Atributul `operation` identifică apelul afectat.

Verifică mai întâi starea reală în `order_history` sau `opened_orders`. Retrimite cererea doar după ce ai confirmat că tranzacția nu s-a executat.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transportul a eșuat după ce cererea ar fi putut ajunge la terminal
    # Înainte de a reîncerca, verifică order_history și opened_orders
    print(f"Rezultat necunoscut pentru {e.operation}: {e.code()} {e.details()}")
```
