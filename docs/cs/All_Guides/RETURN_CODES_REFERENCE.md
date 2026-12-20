# Reference návratových kódů MT5 (RetCodes) - Python

## 🛡️ Co je RetCode?

**RetCode** (návratový kód) je stavový kód, který terminál MT5 vrací po provedení obchodní operace. Kód udává úspěch, nebo důvod selhání.

RetCody se **objevují pouze v obchodních metodách**, protože jedině obchodní operace procházejí přes brokera a mohou být z různých důvodů odmítnuty (nedostatečná marže, neplatná cena, zavřený trh atd.).

### Rychlý příklad: Správné zpracování RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Zadání příkazu
result = await service.place_order(request)

# ✅ VŽDY kontrolujte returned_code explicitně
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Obchod úspěšný! Příkaz #{result.order}")
else:
    print(f"✗ Obchod selhal: {get_retcode_message(result.returned_code)}")
    # Příklad: "Insufficient funds" (10019) nebo "Market closed" (10018)
```

**Klíčový bod:** Žádná výjimka = API fungovalo, ale **zkontrolujte RetCode**, abyste věděli, zda **obchod uspěl**.

---

## Zdroj RetCode

RetCody jsou **standardní kódy MQL5** definované v oficiální dokumentaci MetaQuotes:

**Dokumentace MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Tyto kódy jsou:

- **Jednotné napříč všemi jazyky** (C#, Python, Java, Node.js, Go, PHP)
- **Jednotné s terminálem MT5** - vracené přímo z obchodního serveru
- **Definované v protobufu** - vracené jako pole `uint32` `returned_code` ve strukturách výsledků obchodů
- **Dostupné jako konstanty Pythonu** - definované v `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Kde se RetCode v API používá?

RetCode je vracen ve **všech obchodních operacích**, které mění pozice nebo příkazy:

### 1. OrderSend (otevírání příkazů)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Pomocí Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Příkaz otevřen: #{ticket}")
except ApiError as e:
    # Zkontrolujte, zda jde o obchodní chybu s RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Popis: {e.mql_error_trade_description()}")

# Pomocí Service API (střední úroveň)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Příkaz otevřen! Ticket: {result.order}")
else:
    print(f"[X] Příkaz selhal: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (úprava SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Pomocí Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP úspěšně upraveny")
except ApiError as e:
    print(f"[X] Úprava selhala: {e.mql_error_trade_description()}")

# Pomocí Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP úspěšně upraveny")
else:
    print(f"[X] Úprava selhala: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (zavírání pozic)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Pomocí Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Pozice zavřena")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Pozice je již zavřená")
    else:
        print(f"[X] Zavření selhalo: {e}")

# Pomocí Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Pozice zavřena")
```

---

## 👁️ Proč je RetCode pouze v obchodních metodách?

**Informační metody** (získání cen, symbolů, zůstatku) **NEVRACEJÍ RetCode**, protože:

- Neprocházejí přes brokera
- Nemohou být „odmítnuty" - data buď existují, nebo dojde k chybě gRPC
- Pracují s lokálními daty terminálu

**Obchodní metody** vracejí RetCode, protože:

- Požadavek je odeslán brokerovi přes obchodní server
- Broker ověřuje: marži, pravidla symbolu, obchodní hodiny, limity
- Broker může požadavek odmítnout z desítek důvodů
- Každý důvod má svůj vlastní jedinečný kód

---

## Kompletní seznam RetCode

### Kódy úspěchu

| Code | Python Constant | Description | When Returned |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Požadavek úspěšně dokončen** | Tržní příkaz otevřen/zavřen |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Částečné provedení** | Provedena pouze část objemu |
| **10008** | `TRADE_RETCODE_PLACED` | **Čekající příkaz zadán** | Zadán příkaz LIMIT/STOP |

### Kódy requote (doporučeno opakování)

| Code | Python Constant | Description | Action |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Cena se změnila, zopakujte požadavek |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Cena se změnila** | Podobné jako requote, zopakujte |

**Pomocná funkce:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Zopakování s aktualizovanou cenou
    pass
```

### ⚠️ Chyby validace požadavku

| Code | Python Constant | Description | Common Cause |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Neplatný požadavek** | Nesprávné parametry |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Neplatný objem** | Objem < MinVolume nebo > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Neplatná cena** | Cena neodpovídá pravidlům symbolu |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Neplatné stopy** | SL/TP příliš blízko ceny (zkontrolujte StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Neplatná expirace** | Nesprávný čas expirace |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Neplatný typ plnění příkazu** | Typ plnění není povolen |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Neplatný typ příkazu** | Typ příkazu je pro symbol zakázán |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Neplatný objem zavření** | Objem zavření přesahuje objem pozice |

### 🚫 Obchodní omezení

| Code | Python Constant | Description | Reason |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Obchodování zakázáno** | Obchodování je pro symbol zakázáno |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Trh zavřen** | Mimo obchodní hodiny |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Automatické obchodování zakázáno serverem** | Server zakázal automatické obchodování |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Automatické obchodování zakázáno klientem** | Terminál zakázal automatické obchodování |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Pouze reálné účty** | Akce není na demu dostupná |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Povoleny pouze long pozice** | Short pozice zakázány |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Povoleny pouze short pozice** | Long pozice zakázány |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Povoleno pouze zavírání pozic** | Otevírání nových pozic zakázáno |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Zavření pozice pouze podle pravidla FIFO** | Vynucováno pravidlo FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Opačné pozice zakázány** | Hedging zakázán |

### 💰 Limity zdrojů

| Code | Python Constant | Description | Solution |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Nedostatek prostředků** | Zkontrolujte volnou marži |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limit čekajících příkazů** | Zavřete některé čekající příkazy |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Limit objemu** | Snižte objem pozice |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Limit pozic** | Zavřete některé pozice |

### 🔄 Technické problémy (lze opakovat)

| Code | Python Constant | Description | Retryable |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Chyba zpracování** | Ne |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Vypršení času požadavku** | Ano |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Žádné kotace** | Ano |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Omezení frekvence (rate limiting)** | Ano (se zpožděním) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Požadavek uzamčen ke zpracování** | Ano |
| **10029** | `TRADE_RETCODE_FROZEN` | **Příkaz nebo pozice zmrazeny** | Ano |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Žádné připojení** | Ano |

**Pomocná funkce:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Bezpečné zopakovat s exponenciálním odstupem (backoff)
    await asyncio.sleep(2)
    # Zopakování operace...
```

### Správa stavu

| Code | Python Constant | Description | Meaning |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Stav příkazu se změnil** | Příkaz již upraven/zavřen |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Žádné změny** | Nové parametry = aktuální parametry |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Pozice zavřena** | Pozice neexistuje |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Existuje zavírací příkaz** | Nelze zavřít více než objem pozice |

### ❌ Kódy odmítnutí

| Code | Python Constant | Description | Reason |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Požadavek odmítnut** | Broker odmítl |
| **10007** | `TRADE_RETCODE_CANCEL` | **Požadavek zrušen** | Zrušeno obchodníkem |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Aktivace čekajícího příkazu odmítnuta** | Aktivace odmítnuta a zrušena |

---

## Centralizovaný handler chyb (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 poskytuje centralizovaný modul pro zpracování chyb**, který zjednodušuje práci s RetCody.

Místo ručního kontrolování návratových kódů a psaní vlastních chybových zpráv můžete použít vestavěné pomocné funkce z `package/MetaRpcMT5/helpers/errors.py`:

### Co je uvnitř

Modul obsahuje:

- **Všechny konstanty RetCode** (např. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Pomocné funkce** pro kontrolu návratových kódů (`is_retcode_success`, `is_retcode_requote` atd.)

- **Chybové zprávy čitelné pro člověka** pro všechny RetCody

- **Předpřipravenou logiku zpracování chyb** pro běžné scénáře

### Proč jej používat?

✅ **Žádná magická čísla** - používejte pojmenované konstanty místo `10009`, `10019`

✅ **Automatické popisy chyb** - získejte zprávy čitelné pro člověka pro libovolný RetCode

✅ **Chytrá kategorizace** - snadno rozpoznáte requoty, opakovatelné chyby atd.

✅ **Konzistentní zpracování chyb** - používejte stejnou logiku v celém svém projektu

### Kdy explicitně kontrolovat RetCode

**KRITICKÉ:** Po každé obchodní operaci **MUSÍTE explicitně zkontrolovat** `returned_code`:

```python
# ❌ ŠPATNĚ - zachytávání pouze výjimek NESTAČÍ!
try:
    result = await service.place_order(request)
    print(f"Příkaz zadán: {result.order}")  # ← To neznamená úspěch!
except ApiError as e:
    print(f"Chyba: {e}")

# ✅ SPRÁVNĚ - vždy kontrolujte returned_code
try:
    result = await service.place_order(request)

    # RetCode MUSÍ být zkontrolován explicitně
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Příkaz zadán: {result.order}")
    else:
        print(f"✗ Příkaz selhal: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Chyba API: {e}")
```

**Proč?** Protože:

- Žádná výjimka znamená, že **volání API uspělo** (připojení v pořádku, terminál odpověděl)

- Ale **NEZNAMENÁ** to, že **obchod uspěl** (broker jej mohl odmítnout)

- Pro zjištění **skutečného výsledku obchodu** musíte zkontrolovat `returned_code`

---

## Pomocné funkce Pythonu

Modul `package/MetaRpcMT5/helpers/errors.py` poskytuje pomocné funkce pro práci s RetCody:

### is_retcode_success()

Kontroluje, zda RetCode označuje úspěšné provedení obchodu.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Použití
if is_retcode_success(result.returned_code):
    print("Obchod úspěšný!")

# Vrací True pouze pro retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Kontroluje, zda RetCode označuje změnu ceny (requote) - lze bezpečně okamžitě zopakovat.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Použití
if is_retcode_requote(result.returned_code):
    print("Cena se změnila, opakuji...")
    # Zopakování s aktualizovanou cenou

# Vrací True pro 10004 nebo 10020
```

### is_retcode_retryable()

Kontroluje, zda RetCode označuje dočasnou chybu - lze bezpečně zopakovat se zpožděním.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Použití
if is_retcode_retryable(result.returned_code):
    # Tyto chyby jsou dočasné, zopakujte se zpožděním
    await asyncio.sleep(2)
    # Zopakování operace

# Vrací True pro: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Vrací popis čitelný pro člověka pro libovolný RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Použití
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Chyba: {get_retcode_message(result.returned_code)}")

# Vrací popis čitelný pro člověka pro libovolný RetCode
```

### check_retcode()

Vytiskne naformátovanou zprávu s nápovědami a vrací `True` při úspěchu.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Použití
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket příkazu: {result.order}")

# Vytiskne naformátovanou zprávu a užitečné nápovědy pro běžné chyby
```

---

## Příklady použití

### Příklad 1: Základní zadání příkazu s kontrolou RetCode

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
    # Vytvoření instance MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Připojení k serveru MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Vytvoření service a sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Zadání tržního příkazu BUY
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Tržní příkaz
        )

        result = await service.place_order(request)

        # Kontrola RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Příkaz úspěšně otevřen!")
            print(f"   Ticket: #{result.order}")
            print(f"   Objem: {result.volume:.2f} lotů")
            print(f"   Cena: {result.price:.5f}")
        else:
            print(f"[X] Příkaz selhal!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Popis: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Příklad 2: Zpracování běžných chyb (konstrukce if/elif)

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
    print(f"[OK] Příkaz #{ticket} otevřen")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Nedostatek prostředků!")
        print("   Řešení: Snižte objem nebo doplňte marži")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Trh zavřen")
        print("   Řešení: Zkuste to během obchodních hodin")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP příliš blízko tržní ceny")
        print("   Řešení: Zvětšete vzdálenost (zkontrolujte StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Neplatný objem")
        # Získání limitů symbolu
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Cena se změnila, opakuji...")
        await asyncio.sleep(0.1)
        # Zopakování příkazu

    else:
        print(f"[X] Chyba: {e.mql_error_trade_description()}")
```

### Příklad 3: Logika opakování pro dočasné chyby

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
    """Zadání příkazu s automatickou logikou opakování."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Úspěch
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - okamžité zopakování
            if is_retcode_requote(retcode):
                print(f"Requote při pokusu {attempt}, opakuji...")
                await asyncio.sleep(0.1)
                continue

            # Opakovatelná chyba - exponenciální odstup (backoff)
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Dočasná chyba při pokusu {attempt}, "
                      f"čekám {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Trvalá chyba - ukončení opakování
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Jiná chyba (síť atd.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Použití
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Příkaz zadán: #{ticket}")
except Exception as e:
    print(f"Nepodařilo se zadat příkaz: {e}")
```

### Příklad 4: Použití check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode vytiskne naformátovanou zprávu a vrátí True při úspěchu
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket příkazu: {result.order}")

# Výstup při úspěchu:
#   [OK] Order placement successful (RetCode: 10009)

# Výstup při selhání (např. zavřený trh):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### Příklad 5: Úprava SL/TP s validací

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
    print("[OK] SL/TP úspěšně aktualizovány")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Nové SL/TP jsou stejné jako aktuální - žádná akce neprovedena")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Pozice již zavřena přes SL/TP nebo ručně")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Neplatná vzdálenost SL/TP")
        # Získání stop levelu symbolu
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimální vzdálenost: {symbol_info.spread} bodů")

    else:
        print(f"[X] Úprava selhala: {get_retcode_message(retcode)}")
```

---

## Osvědčené postupy

### CO DĚLAT:

1. **Vždy kontrolujte returned_code** po obchodních operacích
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Úspěch
       pass
   ```

2. **Používejte pomocné funkce** pro čistší kód
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Opakujte requoty** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Zopakování s aktualizovanou cenou
       pass
   ```

4. **Kontrolujte marži před obchodováním**, abyste se vyhnuli 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Nedostatek marže!")
   ```

### ❌ CO NEDĚLAT:

1. **Neignorujte returned_code** - zachytávat pouze výjimky NESTAČÍ!
   ```python
   # ❌ ŠPATNĚ - nebezpečné! Vypadá to jako úspěch, ale obchod mohl selhat!
   try:
       result = await service.place_order(request)
       print(f"Příkaz: {result.order}")  # ← NE! Při selhání obchodu to může být 0
       # Chybějící kontrola RetCode = tichá selhání!
   except ApiError:
       pass

   # ✅ SPRÁVNĚ - vždy kontrolujte returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Nyní VÍME, že obchod uspěl
           print(f"Příkaz: {result.order}")
       else:
           # Obchod selhal - zpracujte chybu
           print(f"Selhalo: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Zpracování chyby API/připojení
       print(f"Chyba API: {e}")
   ```

2. **Nepoužívejte magická čísla** - používejte konstanty
   ```python
   # ŠPATNĚ:
   if retcode == 10009: ...

   # SPRÁVNĚ:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Neopakujte trvalé chyby** (nedostatečná marže, zavřený trh)
   ```python
   # Pro kontrolu použijte is_retcode_retryable()
   if is_retcode_retryable(retcode):
       # Bezpečné zopakovat
       pass
   ```

4. **Nepředpokládejte, že žádná výjimka = úspěch**
   ```python
   # Je třeba zkontrolovat jak výjimku, TAK RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Zpracování chyby
       pass
   ```

---

## ℹ️ Rychlá referenční tabulka

| Category | RetCodes | Action |
|----------|----------|--------|
| **Úspěch** | 10008, 10009, 10010 | Pokračujte normálně |
| **Requote** | 10004, 10020 | Zopakujte okamžitě |
| **Dočasné** | 10012, 10021, 10024, 10028, 10029, 10031 | Zopakujte se zpožděním |
| **Validace** | 10013-10016, 10022, 10030, 10035, 10038 | Opravte parametry |
| **Omezení** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Zkontrolujte obchodní podmínky |
| **Limity** | 10019, 10033, 10034, 10040 | Snižte objem/pozice |
| **Stav** | 10023, 10025, 10036, 10039 | Zkontrolujte aktuální stav |
| **Odmítnutí** | 10006, 10007, 10041 | Zkontrolujte požadavek |
| **Technické** | 10011 | Kontaktujte podporu |

---

## Reference konstant

Všechny konstanty RetCode jsou definovány v `package/MetaRpcMT5/helpers/errors.py`:

```python
# Kódy úspěchu
TRADE_RETCODE_SUCCESS = 0           # Úspěch (obecný, zřídka používaný - preferujte DONE)
TRADE_RETCODE_DONE = 10009          # Požadavek úspěšně dokončen
TRADE_RETCODE_DONE_PARTIAL = 10010  # Dokončena pouze část požadavku
TRADE_RETCODE_PLACED = 10008        # Příkaz zadán (čekající příkaz aktivován)

# Kódy requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (cena se změnila, nutno zopakovat)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Ceny se změnily (stejné jako requote)

# Kódy odmítnutí požadavku
TRADE_RETCODE_REJECT = 10006        # Požadavek odmítnut serverem
TRADE_RETCODE_CANCEL = 10007        # Požadavek zrušen obchodníkem
TRADE_RETCODE_INVALID_REQUEST = 10013       # Neplatný požadavek
TRADE_RETCODE_INVALID_VOLUME = 10014        # Neplatný objem v požadavku
TRADE_RETCODE_INVALID_PRICE = 10015         # Neplatná cena v požadavku
TRADE_RETCODE_INVALID_STOPS = 10016         # Neplatné stopy (SL/TP příliš blízko ceny)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Neplatné datum expirace příkazu
TRADE_RETCODE_INVALID_FILL = 10030          # Neplatný typ plnění příkazu
TRADE_RETCODE_INVALID_ORDER = 10035         # Nesprávný nebo zakázaný typ příkazu
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Neplatný objem zavření

# Alias pro zpětnou kompatibilitu
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Kódy obchodních omezení
TRADE_RETCODE_TRADE_DISABLED = 10017    # Obchodování je zakázáno
TRADE_RETCODE_MARKET_CLOSED = 10018     # Trh je zavřen
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Automatické obchodování zakázáno serverem
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Automatické obchodování zakázáno klientským terminálem
TRADE_RETCODE_ONLY_REAL = 10032         # Operace je povolena pouze pro živé účty
TRADE_RETCODE_LONG_ONLY = 10042         # Povoleny pouze long pozice
TRADE_RETCODE_SHORT_ONLY = 10043        # Povoleny pouze short pozice
TRADE_RETCODE_CLOSE_ONLY = 10044        # Povoleny pouze operace zavření pozic
TRADE_RETCODE_FIFO_CLOSE = 10045        # Zavření pozice pouze podle pravidla FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Opačné pozice zakázány (hedging zakázán)

# Kódy limitů zdrojů
TRADE_RETCODE_NO_MONEY = 10019          # Nedostatek peněz (nedostatečná marže)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Počet čekajících příkazů dosáhl limitu
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Objem příkazů a pozic dosáhl limitu
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Počet otevřených pozic dosáhl limitu

# Kódy technických problémů
TRADE_RETCODE_ERROR = 10011             # Chyba zpracování požadavku
TRADE_RETCODE_TIMEOUT = 10012           # Požadavek zrušen kvůli vypršení času
TRADE_RETCODE_NO_QUOTES = 10021         # Žádné kotace ke zpracování požadavku
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Příliš časté požadavky
TRADE_RETCODE_LOCKED = 10028            # Požadavek uzamčen ke zpracování
TRADE_RETCODE_FROZEN = 10029            # Příkaz nebo pozice zmrazeny
TRADE_RETCODE_NO_CONNECTION = 10031     # Žádné připojení k obchodnímu serveru

# Aliasy pro zpětnou kompatibilitu
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Kódy správy stavu
TRADE_RETCODE_ORDER_CHANGED = 10023     # Stav příkazu se během požadavku změnil
TRADE_RETCODE_NO_CHANGES = 10025        # Žádné změny v požadavku
TRADE_RETCODE_POSITION_CLOSED = 10036   # Pozice se zadaným ID je již zavřená
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Pro pozici již existuje zavírací příkaz
TRADE_RETCODE_REJECT_CANCEL = 10041     # Aktivace čekajícího příkazu odmítnuta a zrušena
```


## Neznámý výsledek obchodu (selhání transportu)

Obchodní volání — `order_send`, `order_modify`, `order_close` — může selhat na úrovni **transportu** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` nebo `INTERNAL`) **poté, co se požadavek už mohl dostat k terminálu**. Jeho opětovné odeslání by mohlo zadat **duplicitní** obchod, takže jej SDK **automaticky neopakuje** — místo toho vyvolá `TradeOutcomeUnknownError`. Neobchodní volání (pouze pro čtení) jsou i nadále transparentně opakována/znovupřipojována.

`TradeOutcomeUnknownError` je zároveň `ApiError` (jeho `error_code` je `"TRADE_OUTCOME_UNKNOWN"`) i `grpc.aio.AioRpcError`, jehož `code()` / `details()` nesou původní transportní stav, takže jej zachytí jak `except ApiError`, tak `except grpc.RpcError`. Jeho atribut `operation` pojmenovává volání, které selhalo.

**Neposílejte znovu naslepo.** Příkaz se mohl, ale nemusel provést. Nejprve proveďte rekonsiliaci se skutečným stavem (`order_history`, `opened_orders`) a odešlete znovu pouze tehdy, pokud potvrdíte, že obchod neproběhl.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport selhal POTÉ, co se požadavek už mohl dostat k terminálu - NEPOSÍLEJTE znovu.
    # Před jakýmkoli opakováním proveďte rekonsiliaci s order_history / opened_orders.
    print(f"Neznámý výsledek pro {e.operation}: {e.code()} {e.details()}")
```
