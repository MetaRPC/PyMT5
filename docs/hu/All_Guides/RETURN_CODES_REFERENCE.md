# MT5 visszatérési kódok (RetCode) referenciája – Python

## 🛡️ Mi a RetCode?

A **RetCode** (visszatérési kód) az az állapotkód, amelyet az MT5 terminál egy kereskedési művelet végrehajtása után ad. A kód a sikert vagy a kudarc okát jelzi.

A RetCode-ok **csak a kereskedési metódusokban** jelennek meg, mert csak a kereskedési műveletek mennek át a brókeren, és sok okból elutasíthatók (kevés margin, érvénytelen ár, zárt piac stb.).

### Rövid példa: helyes RetCode-kezelés

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Megbízás elhelyezése
result = await service.place_order(request)

# A returned_code-ot MINDIG ellenőrizd explicit módon
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade successful! Order #{result.order}")
else:
    print(f"✗ Trade failed: {get_retcode_message(result.returned_code)}")
    # Példa: "Insufficient funds" (10019) vagy "Market closed" (10018)
```

**A lényeg:** ha nincs kivétel, az API lefutott, de a **RetCode-ot ellenőrizni kell**, hogy tudd, **az ügylet sikerült-e**.

---

## A RetCode forrása

A RetCode-ok **szabványos MQL5 kódok**, a hivatalos MetaQuotes dokumentációban:

**MQL5 dokumentáció**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Ezek a kódok:

- **Minden nyelven egységesek** (C#, Python, Java, Node.js, Go, PHP)
- **Az MT5 terminállal egységesek** – közvetlenül a kereskedési szerver adja vissza őket
- **Protobufban vannak definiálva** – `uint32` típusú `returned_code` mező a kereskedési eredmény struktúrákban
- **Python konstansként elérhetők** – a `package/MetaRpcMT5/helpers/errors.py` fájlban

---

## 📥 Hol használja az API a RetCode-ot?

A RetCode **minden olyan kereskedési műveletben** visszajön, amely pozíciót vagy megbízást módosít:

### 1. OrderSend (megbízás nyitása)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order opened: #{ticket}")
except ApiError as e:
    # Kereskedési hiba-e, RetCode-dal
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Description: {e.mql_error_trade_description()}")

# Service API (középszint)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order opened! Ticket: {result.order}")
else:
    print(f"[X] Order failed: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP módosítása)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP modified successfully")
except ApiError as e:
    print(f"[X] Modification failed: {e.mql_error_trade_description()}")

# Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP modified successfully")
else:
    print(f"[X] Modification failed: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (pozíció zárása)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Position closed")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position already closed")
    else:
        print(f"[X] Close failed: {e}")

# Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position closed")
```

---

## 👁️ Miért csak a kereskedési metódusokban van RetCode?

Az **információs metódusok** (ár, szimbólum, egyenleg lekérése) **NEM adnak RetCode-ot**, mert:

- Nem mennek át a brókeren
- Nem „utasíthatók el” – vagy van adat, vagy gRPC hiba keletkezik
- A terminál helyi adataival dolgoznak

A **kereskedési metódusok** RetCode-ot adnak, mert:

- A kérés a kereskedési szerveren át megy a brókerhez
- A bróker ellenőriz: margint, szimbólumszabályokat, kereskedési időt, limiteket
- A bróker tucatnyi okból utasíthatja el a kérést
- Minden oknak saját, egyedi kódja van

---

## A RetCode-ok teljes listája

### Siker kódok

| Kód | Python konstans | Leírás | Mikor érkezik |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **A kérés sikeresen lefutott** | Piaci megbízás nyílt vagy zárult |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Részleges teljesülés** | A volumennek csak egy része teljesült |
| **10008** | `TRADE_RETCODE_PLACED` | **Függő megbízás elhelyezve** | Limit/Stop megbízás bekerült |

### Requote kódok (újrapróbálás ajánlott)

| Kód | Python konstans | Leírás | Teendő |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Az ár változott, küldd újra a kérést |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Az ár megváltozott** | Hasonló a requote-hoz, próbáld újra |

**Segédfüggvény:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Újrapróbálás frissített árral
    pass
```

### ⚠️ Kérés-ellenőrzési hibák

| Kód | Python konstans | Leírás | Gyakori ok |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Érvénytelen kérés** | Hibás paraméterek |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Érvénytelen volume** | A volume < MinVolume vagy > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Érvénytelen ár** | Az ár nem felel meg a szimbólum szabályainak |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Érvénytelen stopok** | Az SL/TP túl közel van az árhoz (ellenőrizd a StopLevelt) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Érvénytelen lejárat** | A lejárati idő hibás |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Érvénytelen kitöltési típus** | A fill típus nem engedélyezett |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Érvénytelen megbízástípus** | A megbízástípus tiltott a szimbólumra |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Érvénytelen zárási volume** | A zárási volume nagyobb, mint a pozíció volumene |

### 🚫 Kereskedési korlátozások

| Kód | Python konstans | Leírás | Ok |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **A kereskedés le van tiltva** | A szimbólumon nincs kereskedés |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **A piac zárva** | Kereskedési időn kívül |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Az automatikus kereskedést a szerver tiltja** | A szerver kikapcsolta az auto-tradinget |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Az automatikus kereskedést a kliens tiltja** | A terminál kikapcsolta az auto-tradinget |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Csak valódi számlák** | A művelet demón nem elérhető |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Csak long pozíció engedélyezett** | A short pozíció tiltott |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Csak short pozíció engedélyezett** | A long pozíció tiltott |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Csak pozíciózárás engedélyezett** | Új pozíció nyitása tiltott |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Pozíciózárás csak FIFO szabály szerint** | A FIFO szabály kötelező |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Az ellentétes pozíció tiltott** | A hedging ki van kapcsolva |

### 💰 Erőforrás-limitek

| Kód | Python konstans | Leírás | Megoldás |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Nincs elég fedezet** | Ellenőrizd a szabad margint |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Függő megbízások limitje** | Zárj be néhány függő megbízást |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volume-limit** | Csökkentsd a pozíció volumenét |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Pozíciók limitje** | Zárj be néhány pozíciót |

### 🔄 Technikai problémák (újrapróbálhatók)

| Kód | Python konstans | Leírás | Újrapróbálható |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Feldolgozási hiba** | Nem |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **A kérés időtúllépése** | Igen |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Nincs árajánlat** | Igen |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Sebességkorlát** | Igen (késleltetéssel) |
| **10028** | `TRADE_RETCODE_LOCKED` | **A kérés feldolgozásra zárolva** | Igen |
| **10029** | `TRADE_RETCODE_FROZEN` | **A megbízás vagy a pozíció befagyott** | Igen |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Nincs kapcsolat** | Igen |

**Segédfüggvény:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Biztonságos újrapróbálás exponenciális backofffal
    await asyncio.sleep(2)
    # A művelet újrapróbálása...
```

### Állapotkezelés

| Kód | Python konstans | Leírás | Jelentés |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **A megbízás állapota megváltozott** | A megbízás már módosult vagy lezárult |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Nincs változás** | Az új paraméterek megegyeznek a jelenlegiekkel |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **A pozíció zárva** | A pozíció nem létezik |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Már van záró megbízás** | A pozíció volumenénél többet nem lehet zárni |

### ❌ Elutasítási kódok

| Kód | Python konstans | Leírás | Ok |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **A kérés elutasítva** | A bróker elutasította |
| **10007** | `TRADE_RETCODE_CANCEL` | **A kérés visszavonva** | A kereskedő vonta vissza |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **A függő megbízás aktiválása elutasítva** | Az aktiválás elutasítva és visszavonva |

---

## Központi hibakezelő (`package/MetaRpcMT5/helpers/errors.py`)

**A PyMT5 központi hibakezelő modult ad**, amely egyszerűsíti a RetCode-okkal való munkát.

A visszatérési kódok kézi ellenőrzése és a saját hibaüzenetek helyett a `package/MetaRpcMT5/helpers/errors.py` beépített segédfüggvényeit használhatod:

### Mi van benne

A modul tartalmazza:

- **Az összes RetCode konstanst** (pl. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Segédfüggvényeket** a visszatérési kódok ellenőrzéséhez (`is_retcode_success`, `is_retcode_requote` stb.)

- **Ember által olvasható hibaüzeneteket** minden RetCode-hoz

- **Előre megírt hibakezelő logikát** a gyakori esetekre

### Miért használd

✅ **Nincsenek mágikus számok** – nevesített konstansok a `10009`, `10019` helyett

✅ **Automatikus hibaleírás** – ember által olvasható üzenet bármely RetCode-hoz

✅ **Okos csoportosítás** – a requote-ok, az újrapróbálható hibák és a többi könnyen felismerhető

✅ **Következetes hibakezelés** – ugyanaz a logika az egész projektben

### Mikor kell explicit ellenőrizni a RetCode-ot

**KRITIKUS:** minden kereskedési művelet után **explicit ellenőrizned kell** a `returned_code`-ot:

```python
# ROSSZ – csak a kivételek elkapása NEM elég
try:
    result = await service.place_order(request)
    print(f"Order placed: {result.order}")  # Ez még nem jelent sikert
except ApiError as e:
    print(f"Error: {e}")

# HELYES – a returned_code-ot mindig ellenőrizd
try:
    result = await service.place_order(request)

    # A RetCode-ot explicit ellenőrizni kell
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order placed: {result.order}")
    else:
        print(f"✗ Order failed: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API Error: {e}")
```

**Miért?** Mert:

- Ha nincs kivétel, az **API-hívás sikerült** (a kapcsolat rendben, a terminál válaszolt)

- Ez **NEM** jelenti azt, hogy **az ügylet sikerült** (a bróker elutasíthatta)

- A `returned_code`-ból derül ki az **ügylet tényleges eredménye**

---

## Python segédfüggvények

A `package/MetaRpcMT5/helpers/errors.py` modul segédfüggvényeket ad a RetCode-okhoz:

### is_retcode_success()

Ellenőrzi, hogy a RetCode sikeres ügylet-végrehajtást jelez-e.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Használat
if is_retcode_success(result.returned_code):
    print("Trade successful!")

# Csak akkor igaz, ha retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Ellenőrzi, hogy a RetCode árváltozást (requote) jelez-e – azonnal újrapróbálható.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Használat
if is_retcode_requote(result.returned_code):
    print("Price changed, retrying...")
    # Újrapróbálás frissített árral

# Igaz a 10004 és a 10020 kódra
```

### is_retcode_retryable()

Ellenőrzi, hogy a RetCode átmeneti hibát jelez-e – késleltetéssel biztonságosan újrapróbálható.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Használat
if is_retcode_retryable(result.returned_code):
    # Ezek átmeneti hibák, késleltetéssel próbáld újra
    await asyncio.sleep(2)
    # A művelet újrapróbálása

# Igaz ezekre: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Ember által olvasható leírást ad bármely RetCode-hoz.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Használat
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")

# Bármely RetCode-hoz ember által olvasható leírást ad
```

### check_retcode()

Formázott üzenetet ír ki tippekkel, és `True`-t ad, ha a művelet sikeres.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Használat
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Formázott üzenetet és hasznos tippeket ír a gyakori hibákhoz
```

---

## Használati példák

### 1. példa: egyszerű megbízás-elhelyezés RetCode-ellenőrzéssel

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
    # MT5Account példány
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Csatlakozás az MT5 szerverhez
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Service és sugar létrehozása
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Buy piaci megbízás
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Piaci megbízás
        )

        result = await service.place_order(request)

        # RetCode ellenőrzése
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order opened successfully!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   Price: {result.price:.5f}")
        else:
            print(f"[X] Order failed!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Description: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### 2. példa: gyakori hibák kezelése (if/elif)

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
    print(f"[OK] Order #{ticket} opened")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Insufficient funds!")
        print("   Solution: Reduce volume or add margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Market closed")
        print("   Solution: Try during trading hours")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP too close to market price")
        print("   Solution: Increase distance (check StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Invalid volume")
        # A szimbólum limitei
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Price changed, retrying...")
        await asyncio.sleep(0.1)
        # A megbízás újrapróbálása

    else:
        print(f"[X] Error: {e.mql_error_trade_description()}")
```

### 3. példa: újrapróbálás átmeneti hibáknál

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
    """Megbízás elhelyezése automatikus újrapróbálással."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Siker
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote – azonnali újrapróbálás
            if is_retcode_requote(retcode):
                print(f"Requote on attempt {attempt}, retrying...")
                await asyncio.sleep(0.1)
                continue

            # Újrapróbálható hiba – exponenciális backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Temporary error on attempt {attempt}, "
                      f"waiting {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Végleges hiba – nincs több újrapróbálás
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Más hiba (hálózat stb.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Használat
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order placed: #{ticket}")
except Exception as e:
    print(f"Failed to place order: {e}")
```

### 4. példa: a check_retcode() használata

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# A check_retcode formázott üzenetet ír, és siker esetén True-t ad
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Kimenet siker esetén:
#   [OK] Order placement successful (RetCode: 10009)

# Kimenet kudarc esetén (pl. zárt piac):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### 5. példa: SL/TP módosítása ellenőrzéssel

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
    print("[OK] SL/TP updated successfully")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] New SL/TP same as current - no action taken")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position already closed by SL/TP or manually")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Invalid SL/TP distance")
        # A szimbólum stop szintje
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimum distance: {symbol_info.spread} points")

    else:
        print(f"[X] Modification failed: {get_retcode_message(retcode)}")
```

---

## Jó gyakorlatok

### Ezt tedd:

1. **Mindig ellenőrizd a `returned_code`-ot** kereskedési művelet után
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Siker
       pass
   ```

2. **Használj segédfüggvényeket**, hogy a kód tisztább legyen
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **A requote-okat próbáld újra** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Újrapróbálás frissített árral
       pass
   ```

4. **Kereskedés előtt ellenőrizd a margint**, hogy elkerüld a 10019-et
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Insufficient margin!")
   ```

### Ezt kerüld:

1. **Ne hagyd figyelmen kívül a `returned_code`-ot** – csak a kivételek elkapása NEM elég
   ```python
   # ROSSZ – veszélyes. Sikernek látszik, de az ügylet elbukhatott
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # NEM: ez 0 lehet, ha az ügylet elbukott
       # Hiányzó RetCode-ellenőrzés = csendes kudarc
   except ApiError:
       pass

   # HELYES – a returned_code-ot mindig ellenőrizd
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Most már tudjuk, hogy az ügylet sikerült
           print(f"Order: {result.order}")
       else:
           # Az ügylet elbukott – kezeld a hibát
           print(f"Failed: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API- vagy kapcsolati hiba
       print(f"API Error: {e}")
   ```

2. **Ne használj mágikus számokat** – konstansokat használj
   ```python
   # ROSSZ:
   if retcode == 10009: ...

   # HELYES:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Végleges hibát ne próbálj újra** (kevés margin, zárt piac)
   ```python
   # Az is_retcode_retryable() mondja meg
   if is_retcode_retryable(retcode):
       # Biztonságos újrapróbálni
       pass
   ```

4. **Ne tételezd fel, hogy a kivétel hiánya siker**
   ```python
   # A kivételt ÉS a RetCode-ot is ellenőrizni kell
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # A hiba kezelése
       pass
   ```

---

## ℹ️ Gyors referencia

| Kategória | RetCode-ok | Teendő |
|----------|----------|--------|
| **Siker** | 10008, 10009, 10010 | Folytasd a szokásos módon |
| **Requote** | 10004, 10020 | Azonnal próbáld újra |
| **Átmeneti** | 10012, 10021, 10024, 10028, 10029, 10031 | Próbáld újra késleltetéssel |
| **Ellenőrzés** | 10013-10016, 10022, 10030, 10035, 10038 | Javítsd a paramétereket |
| **Korlátozás** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Ellenőrizd a kereskedési feltételeket |
| **Limitek** | 10019, 10033, 10034, 10040 | Csökkentsd a volument / a pozíciók számát |
| **Állapot** | 10023, 10025, 10036, 10039 | Nézd meg a jelenlegi állapotot |
| **Elutasítás** | 10006, 10007, 10041 | Ellenőrizd a kérést |
| **Technikai** | 10011 | Fordulj a támogatáshoz |

---

## Konstansok referenciája

Minden RetCode konstans a `package/MetaRpcMT5/helpers/errors.py` fájlban van:

```python
# Siker kódok
TRADE_RETCODE_SUCCESS = 0           # Siker (általános, ritkán használt – inkább a DONE)
TRADE_RETCODE_DONE = 10009          # A kérés sikeresen lefutott
TRADE_RETCODE_DONE_PARTIAL = 10010  # A kérésnek csak egy része teljesült
TRADE_RETCODE_PLACED = 10008        # Megbízás elhelyezve (függő megbízás aktiválva)

# Requote kódok
TRADE_RETCODE_REQUOTE = 10004       # Requote (az ár változott, újra kell próbálni)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Az árak változtak (ugyanaz, mint a requote)

# Kérés-elutasítási kódok
TRADE_RETCODE_REJECT = 10006        # A szerver elutasította a kérést
TRADE_RETCODE_CANCEL = 10007        # A kereskedő visszavonta a kérést
TRADE_RETCODE_INVALID_REQUEST = 10013       # Érvénytelen kérés
TRADE_RETCODE_INVALID_VOLUME = 10014        # Érvénytelen volume a kérésben
TRADE_RETCODE_INVALID_PRICE = 10015         # Érvénytelen ár a kérésben
TRADE_RETCODE_INVALID_STOPS = 10016         # Érvénytelen stopok (az SL/TP túl közel van az árhoz)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Érvénytelen megbízás-lejárat
TRADE_RETCODE_INVALID_FILL = 10030          # Érvénytelen megbízás-kitöltési típus
TRADE_RETCODE_INVALID_ORDER = 10035         # Hibás vagy tiltott megbízástípus
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Érvénytelen zárási volume

# Visszafelé kompatibilis alias
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Kereskedési korlátozás kódok
TRADE_RETCODE_TRADE_DISABLED = 10017    # A kereskedés le van tiltva
TRADE_RETCODE_MARKET_CLOSED = 10018     # A piac zárva
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Az automatikus kereskedést a szerver tiltja
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Az automatikus kereskedést a kliens terminál tiltja
TRADE_RETCODE_ONLY_REAL = 10032         # A művelet csak élő számlán engedélyezett
TRADE_RETCODE_LONG_ONLY = 10042         # Csak long pozíció engedélyezett
TRADE_RETCODE_SHORT_ONLY = 10043        # Csak short pozíció engedélyezett
TRADE_RETCODE_CLOSE_ONLY = 10044        # Csak pozíciózárás engedélyezett
TRADE_RETCODE_FIFO_CLOSE = 10045        # Pozíciózárás csak FIFO szabály szerint
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Ellentétes pozíció tiltott (a hedging ki van kapcsolva)

# Erőforrás-limit kódok
TRADE_RETCODE_NO_MONEY = 10019          # Nincs elég pénz (kevés margin)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # A függő megbízások száma elérte a limitet
TRADE_RETCODE_LIMIT_VOLUME = 10034      # A megbízások és pozíciók volumene elérte a limitet
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # A nyitott pozíciók száma elérte a limitet

# Technikai probléma kódok
TRADE_RETCODE_ERROR = 10011             # Hiba a kérés feldolgozásakor
TRADE_RETCODE_TIMEOUT = 10012           # A kérés időtúllépés miatt megszakadt
TRADE_RETCODE_NO_QUOTES = 10021         # Nincs árajánlat a kérés feldolgozásához
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Túl gyakori kérések
TRADE_RETCODE_LOCKED = 10028            # A kérés feldolgozásra zárolva
TRADE_RETCODE_FROZEN = 10029            # A megbízás vagy a pozíció befagyott
TRADE_RETCODE_NO_CONNECTION = 10031     # Nincs kapcsolat a kereskedési szerverrel

# Visszafelé kompatibilis aliasok
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Állapotkezelési kódok
TRADE_RETCODE_ORDER_CHANGED = 10023     # A megbízás állapota a kérés alatt megváltozott
TRADE_RETCODE_NO_CHANGES = 10025        # A kérésben nincs változás
TRADE_RETCODE_POSITION_CLOSED = 10036   # A megadott azonosítójú pozíció már zárva van
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # A pozícióhoz már létezik záró megbízás
TRADE_RETCODE_REJECT_CANCEL = 10041     # A függő megbízás aktiválása elutasítva és visszavonva
```


## Ismeretlen ügylet-kimenet (szállítási hiba)

Egy kereskedési hívás – `order_send`, `order_modify`, `order_close` – **szállítási** szinten is elbukhat (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` vagy `INTERNAL`) **azután, hogy a kérés már eljuthatott a terminálhoz**. Újraküldése **dupla** ügyletet nyithat, ezért az SDK **nem** próbálja automatikusan újra – helyette `TradeOutcomeUnknownError`-t dob. A nem kereskedési (csak olvasó) hívások továbbra is átlátszóan újrapróbálódnak és újracsatlakoznak.

A `TradeOutcomeUnknownError` egyszerre `ApiError` (az `error_code` értéke `"TRADE_OUTCOME_UNKNOWN"`) és `grpc.aio.AioRpcError`, amelynek a `code()` / `details()` metódusa az eredeti szállítási állapotot hordozza, így az `except ApiError` és az `except grpc.RpcError` is elkapja. Az `operation` attribútuma megnevezi az elbukott hívást.

**Ne küldd újra vakon.** A megbízás teljesülhetett, vagy nem. Előbb egyeztesd a valós állapottal (`order_history`, `opened_orders`), és csak akkor küldd újra, ha meggyőződtél róla, hogy az ügylet nem ment át.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # A szállítás AZUTÁN bukott el, hogy a kérés már eljuthatott a terminálhoz – NE küldd újra.
    # Újrapróbálás előtt egyeztesd az order_history / opened_orders állapottal.
    print(f"Unknown outcome for {e.operation}: {e.code()} {e.details()}")
```
