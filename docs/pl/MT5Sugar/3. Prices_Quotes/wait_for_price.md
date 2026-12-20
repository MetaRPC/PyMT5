# Oczekiwanie na aktualizację ceny (`wait_for_price`)

> **Metoda Sugar:** Czeka na prawidłową aktualizację ceny z konfigurowalnym limitem czasu.

**Informacje o API:**

* **Metoda:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Zwraca:** Dataclass `PriceInfo`, gdy cena zostanie odebrana
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślny | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nie | `None` | Nazwa symbolu (używa domyślnego, jeśli nie podano) |
| `timeout` | `float` | Nie | `5.0` | Maksymalny czas oczekiwania w sekundach |

---

## Wartość zwracana

| Pole | Typ | Opis |
|-------|------|-------------|
| `symbol` | `str` | Nazwa symbolu |
| `bid` | `float` | Bieżąca cena BID (cena sprzedaży) |
| `ask` | `float` | Bieżąca cena ASK (cena kupna) |
| `spread` | `float` | Bieżący spread (ask - bid) |
| `time` | `datetime` | Znacznik czasu ceny |

---

## 🏛️ Podstawy

**Co robi:**

- Próbuje pobrać cenę w ramach limitu czasu
- Używa asyncio.timeout do operacji z ograniczeniem czasu
- Zgłasza TimeoutError, jeśli cena nie zostanie odebrana na czas
- Zwraca PriceInfo przy powodzeniu

**Kluczowe zachowania:**

- Zgłasza `ValueError`, jeśli nie podano symbolu i nie ustawiono domyślnego
- Zgłasza `TimeoutError`, jeśli limit czasu upłynie przed odebraniem ceny
- Domyślny limit czasu to 5 sekund
- Wewnętrznie wywołuje `get_price_info()`

---

## ⚡ Pod maską

```
MT5Sugar.wait_for_price()
    ↓ opakowuje w timeout
MT5Sugar.get_price_info()
    ↓ wywołuje
MT5Service.get_symbol_tick()
    ↓ wywołuje
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar opakowuje get_price_info() w kontekst asyncio.timeout
2. Jeśli cena zostanie odebrana w ramach limitu czasu, zwraca PriceInfo
3. Jeśli limit czasu upłynie, zgłasza TimeoutError z opisowym komunikatem
4. Mechanizm limitu czasu zapobiega bezterminowemu zawieszeniu

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Wewnętrzne wywołanie get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Kiedy używać

**Używaj `wait_for_price()`, gdy:**

- Uruchamiasz się i musisz zapewnić połączenie z rynkiem
- Walidujesz, że symbol ma notowania na żywo
- Potrzebujesz ceny z gwarancją limitu czasu
- Budujesz niezawodne sekwencje uruchamiania

**Nie używaj, gdy:**

- Wiesz, że rynek jest otwarty (użyj `get_price_info()`)
- Potrzebujesz aktualizacji strumieniowych (użyj streamingu zysku pozycji)
- Limit czasu nie jest istotny (użyj `get_price_info()`)

---

## 🔗 Przykłady

### Przykład 1: Bezpieczne uruchomienie połączenia

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Czekaj do 10 sekund na prawidłową cenę
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Połączenie zwalidowane! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Nie udało się pobrać ceny: {e}")
        await sugar.disconnect()
        return

    # Kontynuuj logikę handlową
    await sugar.disconnect()
```

### Przykład 2: Walidacja wielu symboli

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Brak dostępnych notowań")

    await sugar.disconnect()
```

### Przykład 3: Ponawianie z wykładniczym odczekiwaniem

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Sukces w próbie {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Próba {attempt + 1} nieudana, ponawianie...")
            timeout *= 2  # Wykładnicze odczekiwanie

            if attempt == max_attempts - 1:
                print("Wszystkie próby nieudane")

    await sugar.disconnect()
```

---

## Częste pułapki

**Pułapka 1: Zbyt krótki limit czasu**
```python
# BŁĄD: Limit czasu zbyt krótki dla wolnych połączeń
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Zawodzi nawet przy prawidłowym połączeniu
    pass
```

**Rozwiązanie:** Użyj rozsądnego limitu czasu (5-10 sekund)
```python
# Daj wystarczająco czasu dla sieci i terminala
price = await sugar.wait_for_price(timeout=10.0)
```

**Pułapka 2: Używanie podczas zamknięcia rynku**
```python
# Rynek zamknięty, zawsze przekroczy limit czasu
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Oczekiwane w weekendy/święta
    pass
```

**Rozwiązanie:** Najpierw sprawdź godziny handlu lub obsłuż limit czasu elegancko
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Rynek może być zamknięty lub symbol niedostępny")
```

**Pułapka 3: Nieobsłużenie TimeoutError**
```python
# BŁĄD: Nieobsłużony wyjątek powoduje awarię programu
price = await sugar.wait_for_price(timeout=3.0)  # Może zgłosić!
```

**Rozwiązanie:** Zawsze opakuj w try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Obsłuż limit czasu elegancko
    logger.error(f"Przekroczenie limitu czasu ceny: {e}")
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Zwaliduj połączenie po połączeniu**
```python
await sugar.quick_connect("YourBroker-Demo")

# Zapewnij, że połączenie jest w pełni operacyjne
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Połączenie gotowe")
except TimeoutError:
    print("Połączenie nawiązane, ale brak danych rynkowych")
```

**Wskazówka 2: Użyj do wykrywania godzin handlu**
```python
# Szybkie sprawdzenie dostępności rynku
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Rynek {'otwarty' if market_open else 'zamknięty'}")
```

**Wskazówka 3: Połącz z wyborem symbolu**
```python
# Zapewnij, że symbol jest wybrany i ma notowania
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Czekaj na cenę, aby potwierdzić, że wybór zadziałał
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} wybrany i odbiera notowania")
except TimeoutError:
    print(f"{symbol} wybór nieudany lub brak notowań")
```

---

## 📚 Zobacz także

- [get_price_info](get_price_info.md) - Pobranie ceny bez limitu czasu
- [get_bid](get_bid.md) - Pobranie tylko ceny BID
- [get_ask](get_ask.md) - Pobranie tylko ceny ASK
- [get_spread](get_spread.md) - Pobranie tylko spreadu
