# Dokumentacja kodów zwrotnych MT5 (RetCodes) - Python

## 🛡️ Czym jest RetCode?

**RetCode** (kod zwrotny) to kod statusu, który terminal MT5 zwraca po wykonaniu operacji handlowej. Kod wskazuje sukces lub powód niepowodzenia.

RetCodes **pojawiają się tylko w metodach handlowych**, ponieważ tylko operacje handlowe przechodzą przez brokera i mogą zostać odrzucone z różnych powodów (niewystarczający depozyt, nieprawidłowa cena, zamknięty rynek itp.).

### Szybki przykład: Prawidłowa obsługa RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Złóż zlecenie
result = await service.place_order(request)

# ✅ ZAWSZE sprawdzaj returned_code jawnie
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Transakcja udana! Zlecenie #{result.order}")
else:
    print(f"✗ Transakcja nieudana: {get_retcode_message(result.returned_code)}")
    # Przykład: "Insufficient funds" (10019) lub "Market closed" (10018)
```

**Kluczowa kwestia:** Brak wyjątku = API zadziałało, ale **sprawdź RetCode**, aby wiedzieć, czy **transakcja się powiodła**.

---

## Źródło RetCode

RetCodes to **standardowe kody MQL5** zdefiniowane w oficjalnej dokumentacji MetaQuotes:

**Dokumentacja MQL5**: [Kody wyników transakcji (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Te kody są:

- **Ujednolicone we wszystkich językach** (C#, Python, Java, Node.js, Go, PHP)
- **Ujednolicone z terminalem MT5** - zwracane bezpośrednio z serwera handlowego
- **Zdefiniowane w protobuf** - zwracane jako pole `uint32` `returned_code` w strukturach wyników handlowych
- **Dostępne jako stałe Pythona** - zdefiniowane w `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Gdzie RetCode jest używany w API?

RetCode jest zwracany we **wszystkich operacjach handlowych**, które modyfikują pozycje lub zlecenia:

### 1. OrderSend (otwieranie zleceń)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Użycie Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Zlecenie otwarte: #{ticket}")
except ApiError as e:
    # Sprawdź, czy to błąd handlowy z RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Opis: {e.mql_error_trade_description()}")

# Użycie Service API (średni poziom)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Zlecenie otwarte! Ticket: {result.order}")
else:
    print(f"[X] Zlecenie nieudane: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (modyfikowanie SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Użycie Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP zmodyfikowane pomyślnie")
except ApiError as e:
    print(f"[X] Modyfikacja nieudana: {e.mql_error_trade_description()}")

# Użycie Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP zmodyfikowane pomyślnie")
else:
    print(f"[X] Modyfikacja nieudana: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (zamykanie pozycji)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Użycie Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Pozycja zamknięta")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Pozycja już zamknięta")
    else:
        print(f"[X] Zamknięcie nieudane: {e}")

# Użycie Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Pozycja zamknięta")
```

---

## 👁️ Dlaczego RetCode tylko w metodach handlowych?

**Metody informacyjne** (pobieranie cen, symboli, salda) **NIE zwracają RetCode**, ponieważ:

- Nie przechodzą przez brokera
- Nie można ich „odrzucić” - albo dane istnieją, albo występuje błąd gRPC
- Działają na lokalnych danych terminala

**Metody handlowe** zwracają RetCode, ponieważ:

- Żądanie jest wysyłane do brokera przez serwer handlowy
- Broker waliduje: depozyt, reguły symbolu, godziny handlu, limity
- Broker może odrzucić żądanie z dziesiątek powodów
- Każdy powód ma swój unikalny kod

---

## Pełna lista RetCode

### Kody sukcesu

| Kod | Stała Python | Opis | Kiedy zwracany |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Żądanie zakończone pomyślnie** | Zlecenie rynkowe otwarte/zamknięte |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Realizacja częściowa** | Zrealizowano tylko część wolumenu |
| **10008** | `TRADE_RETCODE_PLACED` | **Zlecenie oczekujące złożone** | Zlecenie Limit/Stop złożone |

### Kody Requote (zalecane ponowienie)

| Kod | Stała Python | Opis | Akcja |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Cena się zmieniła, ponów żądanie |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Cena się zmieniła** | Podobnie do requote, ponów |

**Funkcja pomocnicza:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Ponów z zaktualizowaną ceną
    pass
```

### ⚠️ Błędy walidacji żądania

| Kod | Stała Python | Opis | Częsta przyczyna |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Nieprawidłowe żądanie** | Niepoprawne parametry |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Nieprawidłowy wolumen** | Volume < MinVolume lub > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Nieprawidłowa cena** | Cena nie pasuje do reguł symbolu |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Nieprawidłowe stopy** | SL/TP zbyt blisko ceny (sprawdź StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Nieprawidłowe wygaśnięcie** | Niepoprawny czas wygaśnięcia |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Nieprawidłowy typ realizacji zlecenia** | Typ realizacji niedozwolony |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Nieprawidłowy typ zlecenia** | Typ zlecenia zabroniony dla symbolu |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Nieprawidłowy wolumen zamknięcia** | Wolumen zamknięcia przekracza wolumen pozycji |

### 🚫 Ograniczenia handlu

| Kod | Stała Python | Opis | Powód |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Handel wyłączony** | Handel wyłączony dla symbolu |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Rynek zamknięty** | Poza godzinami handlu |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading wyłączony przez serwer** | Serwer wyłączył autotrading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading wyłączony przez klienta** | Terminal wyłączył autotrading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Tylko konta rzeczywiste** | Akcja niedostępna na demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Dozwolone tylko pozycje długie** | Pozycje krótkie zabronione |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Dozwolone tylko pozycje krótkie** | Pozycje długie zabronione |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Dozwolone tylko zamykanie pozycji** | Otwieranie nowych pozycji zabronione |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Zamykanie pozycji tylko według reguły FIFO** | Wymuszona reguła FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Przeciwne pozycje zabronione** | Hedging wyłączony |

### 💰 Limity zasobów

| Kod | Stała Python | Opis | Rozwiązanie |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Niewystarczające środki** | Sprawdź wolny depozyt |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limit zleceń oczekujących** | Zamknij niektóre zlecenia oczekujące |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Limit wolumenu** | Zmniejsz wolumen pozycji |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Limit pozycji** | Zamknij niektóre pozycje |

### 🔄 Problemy techniczne (możliwe ponowienie)

| Kod | Stała Python | Opis | Możliwe ponowienie |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Błąd przetwarzania** | Nie |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Przekroczenie czasu żądania** | Tak |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Brak notowań** | Tak |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Ograniczanie częstotliwości** | Tak (z opóźnieniem) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Żądanie zablokowane do przetwarzania** | Tak |
| **10029** | `TRADE_RETCODE_FROZEN` | **Zlecenie lub pozycja zamrożone** | Tak |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Brak połączenia** | Tak |

**Funkcja pomocnicza:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Bezpieczne ponowienie z wykładniczym backoffem
    await asyncio.sleep(2)
    # Ponów operację...
```

### Zarządzanie stanem

| Kod | Stała Python | Opis | Znaczenie |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Stan zlecenia zmieniony** | Zlecenie już zmodyfikowane/zamknięte |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Brak zmian** | Nowe parametry = bieżące parametry |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Pozycja zamknięta** | Pozycja nie istnieje |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Istnieje zlecenie zamknięcia** | Nie można zamknąć więcej niż wolumen pozycji |

### ❌ Kody odrzucenia

| Kod | Stała Python | Opis | Powód |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Żądanie odrzucone** | Broker odrzucił |
| **10007** | `TRADE_RETCODE_CANCEL` | **Żądanie anulowane** | Anulowane przez tradera |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Aktywacja zlecenia oczekującego odrzucona** | Aktywacja odrzucona i anulowana |

---

## Scentralizowany handler błędów (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 udostępnia scentralizowany moduł obsługi błędów**, który upraszcza pracę z RetCodes.

Zamiast ręcznie sprawdzać kody zwrotne i pisać własne komunikaty błędów, możesz użyć wbudowanych funkcji pomocniczych z `package/MetaRpcMT5/helpers/errors.py`:

### Co jest w środku

Moduł zawiera:

- **Wszystkie stałe RetCode** (np. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Funkcje pomocnicze** do sprawdzania kodów zwrotnych (`is_retcode_success`, `is_retcode_requote` itp.)

- **Czytelne komunikaty błędów** dla wszystkich RetCodes

- **Gotowa logika obsługi błędów** dla częstych scenariuszy

### Dlaczego z tego korzystać?

✅ **Bez magicznych liczb** - Używaj nazwanych stałych zamiast `10009`, `10019`

✅ **Automatyczne opisy błędów** - Uzyskaj czytelne komunikaty dla dowolnego RetCode

✅ **Inteligentna kategoryzacja** - Łatwo rozpoznawaj requote, błędy do ponowienia itp.

✅ **Spójna obsługa błędów** - Używaj tej samej logiki w całym projekcie

### Kiedy jawnie sprawdzać RetCode

**KRYTYCZNE:** **MUSISZ jawnie sprawdzać** `returned_code` po każdej operacji handlowej:

```python
# ❌ ŹLE - Samo przechwytywanie wyjątków NIE wystarczy!
try:
    result = await service.place_order(request)
    print(f"Zlecenie złożone: {result.order}")  # ← To nie oznacza sukcesu!
except ApiError as e:
    print(f"Błąd: {e}")

# ✅ DOBRZE - Zawsze sprawdzaj returned_code
try:
    result = await service.place_order(request)

    # MUSISZ jawnie sprawdzić RetCode
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Zlecenie złożone: {result.order}")
    else:
        print(f"✗ Zlecenie nieudane: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Błąd API: {e}")
```

**Dlaczego?** Ponieważ:

- Brak wyjątku oznacza, że **wywołanie API się powiodło** (połączenie OK, terminal odpowiedział)

- Ale **NIE** oznacza, że **transakcja się powiodła** (broker mógł ją odrzucić)

- Musisz sprawdzić `returned_code`, aby poznać **rzeczywisty wynik transakcji**

---

## Funkcje pomocnicze w Pythonie

Moduł `package/MetaRpcMT5/helpers/errors.py` udostępnia funkcje pomocnicze do pracy z RetCodes:

### is_retcode_success()

Sprawdza, czy RetCode wskazuje pomyślne wykonanie transakcji.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Użycie
if is_retcode_success(result.returned_code):
    print("Transakcja udana!")

# Zwraca True tylko dla retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Sprawdza, czy RetCode wskazuje zmianę ceny (requote) - bezpieczne natychmiastowe ponowienie.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Użycie
if is_retcode_requote(result.returned_code):
    print("Cena się zmieniła, ponawianie...")
    # Ponów z zaktualizowaną ceną

# Zwraca True dla 10004 lub 10020
```

### is_retcode_retryable()

Sprawdza, czy RetCode wskazuje błąd tymczasowy - bezpieczne ponowienie z opóźnieniem.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Użycie
if is_retcode_retryable(result.returned_code):
    # Te błędy są tymczasowe, ponów z opóźnieniem
    await asyncio.sleep(2)
    # Ponów operację

# Zwraca True dla: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Zwraca czytelny opis dla dowolnego RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Użycie
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Błąd: {get_retcode_message(result.returned_code)}")

# Zwraca czytelny opis dla dowolnego RetCode
```

### check_retcode()

Wyświetla sformatowany komunikat z podpowiedziami i zwraca `True` w razie sukcesu.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Użycie
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Wyświetla sformatowany komunikat i pomocne podpowiedzi dla częstych błędów
```

---

## Przykłady użycia

### Przykład 1: Podstawowe składanie zlecenia ze sprawdzeniem RetCode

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
    # Utwórz instancję MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Połącz z serwerem MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Utwórz service i sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Złóż rynkowe zlecenie kupna
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Zlecenie rynkowe
        )

        result = await service.place_order(request)

        # Sprawdź RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Zlecenie otwarte pomyślnie!")
            print(f"   Ticket: #{result.order}")
            print(f"   Wolumen: {result.volume:.2f} lots")
            print(f"   Cena: {result.price:.5f}")
        else:
            print(f"[X] Zlecenie nieudane!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Opis: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Przykład 2: Obsługa częstych błędów (instrukcja if/elif)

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
    print(f"[OK] Zlecenie #{ticket} otwarte")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Niewystarczające środki!")
        print("   Rozwiązanie: Zmniejsz wolumen lub dodaj depozyt")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Rynek zamknięty")
        print("   Rozwiązanie: Spróbuj w godzinach handlu")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP zbyt blisko ceny rynkowej")
        print("   Rozwiązanie: Zwiększ odległość (sprawdź StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Nieprawidłowy wolumen")
        # Pobierz limity symbolu
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Cena się zmieniła, ponawianie...")
        await asyncio.sleep(0.1)
        # Ponów zlecenie

    else:
        print(f"[X] Błąd: {e.mql_error_trade_description()}")
```

### Przykład 3: Logika ponawiania dla błędów tymczasowych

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
    """Złóż zlecenie z automatyczną logiką ponawiania."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Sukces
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - ponów natychmiast
            if is_retcode_requote(retcode):
                print(f"Requote przy próbie {attempt}, ponawianie...")
                await asyncio.sleep(0.1)
                continue

            # Błąd do ponowienia - wykładniczy backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Błąd tymczasowy przy próbie {attempt}, "
                      f"oczekiwanie {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Błąd trwały - przerwij ponawianie
            raise RuntimeError(
                f"Błąd trwały: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Inny błąd (sieć itp.)
            raise

    raise RuntimeError(f"Niepowodzenie po {max_retries} próbach")

# Użycie
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Zlecenie złożone: #{ticket}")
except Exception as e:
    print(f"Nie udało się złożyć zlecenia: {e}")
```

### Przykład 4: Użycie check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode wyświetla sformatowany komunikat i zwraca True w razie sukcesu
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Wynik przy sukcesie:
#   [OK] Złożenie zlecenia powiodło się (RetCode: 10009)

# Wynik przy niepowodzeniu (np. rynek zamknięty):
#   [FAIL] Złożenie zlecenia nie powiodło się (RetCode: 10018)
#      Rynek jest zamknięty
#      Podpowiedź: Rynek jest zamknięty - sprawdź godziny handlu
```

### Przykład 5: Modyfikowanie SL/TP z walidacją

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
    print("[OK] SL/TP zaktualizowane pomyślnie")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Nowe SL/TP takie same jak bieżące - brak akcji")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Pozycja już zamknięta przez SL/TP lub ręcznie")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Nieprawidłowa odległość SL/TP")
        # Pobierz poziom stopu symbolu
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimalna odległość: {symbol_info.spread} points")

    else:
        print(f"[X] Modyfikacja nieudana: {get_retcode_message(retcode)}")
```

---

## Dobre praktyki

### RÓB:

1. **Zawsze sprawdzaj returned_code** po operacjach handlowych
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Sukces
       pass
   ```

2. **Używaj funkcji pomocniczych** dla czystszego kodu
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Ponawiaj requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Ponów z zaktualizowaną ceną
       pass
   ```

4. **Sprawdzaj depozyt przed handlem**, aby uniknąć 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Niewystarczający depozyt!")
   ```

### ❌ NIE RÓB:

1. **Nie ignoruj returned_code** - samo przechwytywanie wyjątków NIE wystarczy!
   ```python
   # ❌ ŹLE - Niebezpieczne! Wygląda na sukces, ale transakcja mogła się nie powieść!
   try:
       result = await service.place_order(request)
       print(f"Zlecenie: {result.order}")  # ← NIE! To może być 0, jeśli transakcja się nie powiodła
       # Brak sprawdzenia RetCode = ciche błędy!
   except ApiError:
       pass

   # ✅ DOBRZE - Zawsze sprawdzaj returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Teraz WIEMY, że transakcja się powiodła
           print(f"Zlecenie: {result.order}")
       else:
           # Transakcja nieudana - obsłuż błąd
           print(f"Niepowodzenie: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Obsłuż błąd API/połączenia
       print(f"Błąd API: {e}")
   ```

2. **Nie używaj magicznych liczb** - używaj stałych
   ```python
   # ŹLE:
   if retcode == 10009: ...

   # DOBRZE:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Nie ponawiaj błędów trwałych** (niewystarczający depozyt, rynek zamknięty)
   ```python
   # Użyj is_retcode_retryable(), aby sprawdzić
   if is_retcode_retryable(retcode):
       # Bezpieczne ponowienie
       pass
   ```

4. **Nie zakładaj, że brak wyjątku = sukces**
   ```python
   # Trzeba sprawdzić zarówno wyjątek, JAK I RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Transakcja nieudana: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Obsłuż błąd
       pass
   ```

---

## ℹ️ Tabela szybkiego przeglądu

| Kategoria | RetCodes | Akcja |
|----------|----------|--------|
| **Sukces** | 10008, 10009, 10010 | Kontynuuj normalnie |
| **Requote** | 10004, 10020 | Ponów natychmiast |
| **Tymczasowe** | 10012, 10021, 10024, 10028, 10029, 10031 | Ponów z opóźnieniem |
| **Walidacja** | 10013-10016, 10022, 10030, 10035, 10038 | Popraw parametry |
| **Ograniczenia** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Sprawdź warunki handlu |
| **Limity** | 10019, 10033, 10034, 10040 | Zmniejsz wolumen/pozycje |
| **Stan** | 10023, 10025, 10036, 10039 | Sprawdź bieżący stan |
| **Odrzucenie** | 10006, 10007, 10041 | Sprawdź żądanie |
| **Techniczne** | 10011 | Skontaktuj się ze wsparciem |

---

## Dokumentacja stałych

Wszystkie stałe RetCode są zdefiniowane w `package/MetaRpcMT5/helpers/errors.py`:

```python
# Kody sukcesu
TRADE_RETCODE_SUCCESS = 0           # Sukces (ogólny, rzadko używany - preferuj DONE)
TRADE_RETCODE_DONE = 10009          # Żądanie zakończone pomyślnie
TRADE_RETCODE_DONE_PARTIAL = 10010  # Wykonano tylko część żądania
TRADE_RETCODE_PLACED = 10008        # Zlecenie złożone (zlecenie oczekujące aktywowane)

# Kody Requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (cena się zmieniła, trzeba ponowić)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Ceny się zmieniły (to samo co requote)

# Kody odrzucenia żądania
TRADE_RETCODE_REJECT = 10006        # Żądanie odrzucone przez serwer
TRADE_RETCODE_CANCEL = 10007        # Żądanie anulowane przez tradera
TRADE_RETCODE_INVALID_REQUEST = 10013       # Nieprawidłowe żądanie
TRADE_RETCODE_INVALID_VOLUME = 10014        # Nieprawidłowy wolumen w żądaniu
TRADE_RETCODE_INVALID_PRICE = 10015         # Nieprawidłowa cena w żądaniu
TRADE_RETCODE_INVALID_STOPS = 10016         # Nieprawidłowe stopy (SL/TP zbyt blisko ceny)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Nieprawidłowa data wygaśnięcia zlecenia
TRADE_RETCODE_INVALID_FILL = 10030          # Nieprawidłowy typ realizacji zlecenia
TRADE_RETCODE_INVALID_ORDER = 10035         # Niepoprawny lub zabroniony typ zlecenia
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Nieprawidłowy wolumen zamknięcia

# Alias zgodności wstecznej
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Kody ograniczeń handlu
TRADE_RETCODE_TRADE_DISABLED = 10017    # Handel jest wyłączony
TRADE_RETCODE_MARKET_CLOSED = 10018     # Rynek jest zamknięty
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading wyłączony przez serwer
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading wyłączony przez terminal klienta
TRADE_RETCODE_ONLY_REAL = 10032         # Operacja dozwolona tylko dla kont rzeczywistych
TRADE_RETCODE_LONG_ONLY = 10042         # Dozwolone tylko pozycje długie
TRADE_RETCODE_SHORT_ONLY = 10043        # Dozwolone tylko pozycje krótkie
TRADE_RETCODE_CLOSE_ONLY = 10044        # Dozwolone tylko operacje zamykania pozycji
TRADE_RETCODE_FIFO_CLOSE = 10045        # Zamykanie pozycji tylko według reguły FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Przeciwne pozycje zabronione (hedging wyłączony)

# Kody limitów zasobów
TRADE_RETCODE_NO_MONEY = 10019          # Za mało środków (niewystarczający depozyt)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Liczba zleceń oczekujących osiągnęła limit
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Wolumen zleceń i pozycji osiągnął limit
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Liczba otwartych pozycji osiągnęła limit

# Kody problemów technicznych
TRADE_RETCODE_ERROR = 10011             # Błąd przetwarzania żądania
TRADE_RETCODE_TIMEOUT = 10012           # Żądanie anulowane z powodu przekroczenia czasu
TRADE_RETCODE_NO_QUOTES = 10021         # Brak notowań do przetworzenia żądania
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Zbyt częste żądania
TRADE_RETCODE_LOCKED = 10028            # Żądanie zablokowane do przetwarzania
TRADE_RETCODE_FROZEN = 10029            # Zlecenie lub pozycja zamrożone
TRADE_RETCODE_NO_CONNECTION = 10031     # Brak połączenia z serwerem handlowym

# Aliasy zgodności wstecznej
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Kody zarządzania stanem
TRADE_RETCODE_ORDER_CHANGED = 10023     # Stan zlecenia zmienił się podczas żądania
TRADE_RETCODE_NO_CHANGES = 10025        # Brak zmian w żądaniu
TRADE_RETCODE_POSITION_CLOSED = 10036   # Pozycja o podanym ID już zamknięta
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Dla pozycji już istnieje zlecenie zamknięcia
TRADE_RETCODE_REJECT_CANCEL = 10041     # Aktywacja zlecenia oczekującego odrzucona i anulowana
```


## Nieznany wynik transakcji (awaria transportu)

Wywołanie handlowe — `order_send`, `order_modify`, `order_close` — może zawieść na poziomie **transportu** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` lub `INTERNAL`) **po tym, jak żądanie mogło już dotrzeć do terminala**. Ponowne wysłanie mogłoby złożyć **zduplikowaną** transakcję, więc SDK **nie** ponawia go automatycznie — zamiast tego zgłasza `TradeOutcomeUnknownError`. Wywołania niehandlowe (tylko do odczytu) są nadal przezroczyście ponawiane/łączone ponownie.

`TradeOutcomeUnknownError` jest jednocześnie `ApiError` (jego `error_code` to `"TRADE_OUTCOME_UNKNOWN"`) oraz `grpc.aio.AioRpcError`, którego `code()` / `details()` niosą oryginalny status transportu, więc łapie go zarówno `except ApiError`, jak i `except grpc.RpcError`. Jego atrybut `operation` nazywa wywołanie, które zawiodło.

**Nie wysyłaj ponownie na ślepo.** Zlecenie mogło zostać wykonane lub nie. Najpierw uzgodnij z rzeczywistym stanem (`order_history`, `opened_orders`) i wyślij ponownie tylko, jeśli potwierdzisz, że transakcja nie przeszła.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport zawiódł PO tym, jak żądanie mogło dotrzeć do terminala - NIE wysyłaj ponownie.
    # Uzgodnij z order_history / opened_orders przed jakimkolwiek ponowieniem.
    print(f"Nieznany wynik dla {e.operation}: {e.code()} {e.details()}")
```
