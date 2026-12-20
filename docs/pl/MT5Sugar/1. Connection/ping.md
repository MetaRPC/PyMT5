# Ping serwera MT5 (`ping`)

> **Metoda Sugar:** Testuje responsywność serwera lekkim żądaniem.

**Informacje o API:**

* **Metoda:** `sugar.ping(timeout: float = 5.0)`
* **Zwraca:** `True`, jeśli serwer odpowiada, `False` w przeciwnym razie
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślny | Opis |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Nie | `5.0` | Limit czasu w sekundach na próbę pingu |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `bool` | `True`, jeśli serwer odpowie w ramach limitu czasu, `False` w przeciwnym razie |

---

## 🏛️ Podstawy

**Co robi:**

- Wysyła lekkie żądanie do serwera MT5
- Czeka na odpowiedź w ramach limitu czasu
- Testuje faktyczną kondycję serwera (nie tylko stan kanału)
- Zwraca False przy przekroczeniu limitu czasu lub dowolnym błędzie

**Kluczowe zachowania:**

- Używa get_symbols_total() jako żądania pingu
- Domyślny limit czasu 5 sekund
- Przechwytuje TimeoutError i wszystkie wyjątki
- Nie modyfikuje żadnego stanu

---

## ⚡ Pod maską

```
MT5Sugar.ping()
    ↓ opakowuje w asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ wywołuje
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar opakowuje żądanie w kontekst asyncio.timeout
2. Wywołuje Service.get_symbols_total() z selected_only=True
3. Service przekazuje do Account.symbols_total()
4. Account wysyła żądanie gRPC do terminala
5. Jeśli odpowiedź nadejdzie w ramach limitu czasu, zwraca True
6. Jeśli nastąpi przekroczenie limitu czasu lub wyjątek, zwraca False

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Kiedy używać

**Używaj `ping()`, gdy:**

- Testujesz faktyczną responsywność serwera
- Walidujesz połączenie po przekroczeniu limitu czasu
- Wykonujesz sprawdzenia kondycji w systemach monitorujących
- Przed krytycznymi operacjami

**Nie używaj, gdy:**

- Potrzebujesz tylko stanu kanału (użyj `is_connected()`)
- Wykonujesz faktyczne operacje (nie trzeba najpierw pingować)
- Wykonujesz sprawdzenia o wysokiej częstotliwości (zbyt duży narzut)

---

## 🔗 Przykłady

### Przykład 1: Podstawowy ping serwera

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping serwera
    responsive = await sugar.ping()

    if responsive:
        print("Serwer jest responsywny")
    else:
        print("Serwer nie odpowiada")

# Output:
# Serwer jest responsywny
```

### Przykład 2: Ping z własnym limitem czasu

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Szybki ping z limitem czasu 2 sekund
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Serwer odpowiedział w ciągu 2 sekund")
    else:
        print("Serwer wolny lub nie odpowiada")
```

### Przykład 3: Monitor kondycji połączenia

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Sprawdzenie zarówno kanału, jak i serwera
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Kondycja: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Kondycja: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Ponawianie połączenia...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Częste pułapki

**Pułapka 1: Używanie przy każdej operacji**
```python
# ŹLE: Pingowanie przed każdą operacją
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Zbyt duży narzut!
```

**Rozwiązanie:** Pinguj okresowo, nie przed każdą operacją
```python
# Ping raz na początku
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Następnie wykonuj operacje bez pingowania
for _ in range(100):
    balance = await sugar.get_balance()
```

**Pułapka 2: Zbyt krótki limit czasu**
```python
# BŁĄD: Limit czasu 0.1 sekundy jest zbyt krótki
responsive = await sugar.ping(timeout=0.1)
# Może zawieść nawet przy dobrym połączeniu
```

**Rozwiązanie:** Użyj rozsądnego limitu czasu (2-5 sekund)
```python
# Daj wystarczająco czasu na podróż sieciową w obie strony
responsive = await sugar.ping(timeout=3.0)
```

**Pułapka 3: Nieobsłużenie wyniku False**
```python
# Brak działania przy nieudanym pingu
if not await sugar.ping():
    pass  # Co teraz?
```

**Rozwiązanie:** Zaimplementuj logikę odzyskiwania
```python
if not await sugar.ping():
    print("Ping nieudany - próba ponownego połączenia")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Ponowne połączenie nieudane: {e}")
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Połącz z is_connected dla pełnego sprawdzenia**

```python
# Kompletne sprawdzenie połączenia
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Szybkie sprawdzenie kanału
    server_ok = await sugar.ping()     # Faktyczny test serwera

    return channel_ok and server_ok

# Użyj przed krytycznymi operacjami
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Wskazówka 2: Używaj progresywnych limitów czasu**
```python
# Najpierw spróbuj szybkiego pingu, potem dłuższego
async def smart_ping(sugar):
    # Szybka próba (1 sekunda)
    if await sugar.ping(timeout=1.0):
        return True

    # Wolniejsza próba (5 sekund)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Wskazówka 3: Loguj opóźnienie pingu**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 Zobacz także

- [is_connected](is_connected.md) - Sprawdzenie stanu kanału
- [quick_connect](quick_connect.md) - Łączenie z klastrem MT5
