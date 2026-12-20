# Pobranie kompletnych informacji o cenie (`get_price_info`)

> **Metoda Sugar:** Zwraca kompletne dane cenowe (BID, ASK, spread, znacznik czasu) w jednym wywołaniu.

**Informacje o API:**

* **Metoda:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Zwraca:** Dataclass `PriceInfo` z bid, ask, spread, time, symbol
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślny | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nie | `None` | Nazwa symbolu (używa domyślnego, jeśli nie podano) |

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

- Pobiera kompletne dane ticku z terminala MT5
- Automatycznie oblicza spread
- Zwraca ustrukturyzowaną dataclass PriceInfo
- Używa domyślnego symbolu, jeśli nie podano

**Kluczowe zachowania:**

- Zgłasza `ValueError`, jeśli nie podano symbolu i nie ustawiono domyślnego
- Zwraca dane rynkowe w czasie rzeczywistym
- Spread jest obliczany (nie z pola spread terminala)

---

## ⚡ Pod maską

```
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

1. Sugar waliduje symbol (używa domyślnego lub zgłasza błąd)
2. Service pobiera tick przez warstwę Account
3. Account wysyła żądanie gRPC do terminala
4. Sugar opakowuje wynik w dataclass PriceInfo z obliczonym spreadem

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Kiedy używać

**Używaj `get_price_info()`, gdy:**

- Potrzebujesz kompletnej migawki ceny ze znacznikiem czasu
- Budujesz systemy monitorowania cen
- Musisz logować dane cenowe z dokładnym czasem
- Chcesz ustrukturyzowane dane zamiast osobnych wywołań

**Nie używaj, gdy:**

- Potrzebujesz tylko BID lub ASK (użyj `get_bid()` lub `get_ask()`)
- Potrzebujesz tylko spreadu (użyj `get_spread()`)
- Potrzebujesz aktualizacji strumieniowych (użyj zamiast tego streamingu zysku pozycji)

---

## 🔗 Przykłady

### Przykład 1: Podstawowe informacje o cenie

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pobranie kompletnych informacji o cenie
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Czas: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Czas: 2026-02-03 14:23:15
```

### Przykład 2: Cena dla konkretnego symbolu

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Pobranie cen dla wielu symboli
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Przykład 3: System logowania cen

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Logowanie cen co 5 sekund
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Częste pułapki

**Pułapka 1: Brak ustawionego domyślnego symbolu**
```python
# BŁĄD: Nie podano symbolu
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Zgłasza ValueError
```

**Rozwiązanie:** Zawsze podawaj symbol lub ustaw domyślny
```python
# Opcja 1: Ustaw domyślny
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Opcja 2: Przekaż jawnie
price = await sugar.get_price_info("EURUSD")
```

**Pułapka 2: Używanie nieaktualnych danych cenowych**
```python
# Cena to migawka, nie aktualizuje się na żywo
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Pokazuje starą cenę sprzed 60 sekund
```

**Rozwiązanie:** Zawsze pobieraj świeże dane przed użyciem
```python
# Pobierz nową migawkę, gdy potrzeba
price = await sugar.get_price_info()
print(price.bid)  # Bieżąca cena
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Ustrukturyzowane dane dla łatwego dostępu**

```python
price = await sugar.get_price_info()

# Czysty dostęp do wszystkich pól
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Wskazówka 2: Użyj do walidacji ceny**

```python
price = await sugar.get_price_info()

# Sprawdź, czy spread nie jest zbyt szeroki
if price.spread > 0.0005:  # 5 pips dla EURUSD
    print(f"Ostrzeżenie: Wykryto szeroki spread ({price.spread})")
```

**Wskazówka 3: Połącz z informacjami o symbolu**

```python
# Pobierz cenę i oblicz w walucie konta
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Użyj ceny z liczbą cyfr symbolu do właściwego formatowania
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Zobacz także

- [get_bid](get_bid.md) - Pobranie tylko ceny BID
- [get_ask](get_ask.md) - Pobranie tylko ceny ASK
- [get_spread](get_spread.md) - Pobranie tylko spreadu
- [wait_for_price](wait_for_price.md) - Oczekiwanie na aktualizację ceny z limitem czasu
