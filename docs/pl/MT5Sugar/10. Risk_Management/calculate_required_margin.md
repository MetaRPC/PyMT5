# Oblicz wymagany depozyt (`calculate_required_margin`)

> **Metoda Sugar:** oblicza depozyt wymagany do otwarcia pozycji o wskazanych parametrach.

**Informacje o API:**

* **Metoda:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Zwraca:** wymagany depozyt w walucie konta (float)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy (np. "EURUSD") |
| `volume` | `float` | Tak | - | Wolumen pozycji w lots |
| `order_type` | `Optional[int]` | Nie | `None` | Enum typu zlecenia (domyślnie BUY) |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `float` | Wymagany depozyt w walucie konta (np. USD) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Oblicza depozyt potrzebny do otwarcia pozycji
- Używa wbudowanego w MT5 obliczania depozytu
- Uwzględnia dźwignię i specyfikację symbolu
- Zwraca kwotę w walucie konta

**Kluczowe zachowania:**

- Domyślnie zlecenie BUY, jeśli nie podano typu
- Używa bieżącej ceny rynkowej (ASK dla BUY, BID dla SELL)
- Obliczenie: `margin = (volume × contract_size × price) / leverage`
- Pomija warstwę Service, wywołuje Account bezpośrednio
- Zwraca rzeczywisty wymóg depozytu z MT5

**Wzór:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Pod maską

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_symbol_tick() dla bieżącej ceny
2. Sugar ustala cenę na podstawie order_type (ASK dla BUY, BID dla SELL)
3. Sugar tworzy OrderCalcMarginRequest z symbolem, typem, wolumenem, ceną
4. Sugar pobiera instancję Account z Service
5. Sugar wywołuje Account.order_calc_margin() bezpośrednio
6. Account wysyła żądanie gRPC obliczenia depozytu
7. Terminal oblicza dokładny wymóg depozytu
8. Zwraca wartość depozytu jako float

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Kiedy używać

**Użyj `calculate_required_margin()`, gdy:**

- Sprawdzasz, czy jest wystarczający depozyt przed handlem
- Obliczasz maksymalną możliwą do opłacenia wielkość pozycji
- Prowadzisz obliczenia zarządzania ryzykiem
- Walidujesz przed transakcją
- Monitorujesz poziom depozytu

**Nie używaj, gdy:**

- Nie potrzebujesz dokładnego depozytu (użyj szacunku)
- Znasz już przybliżony depozyt
- Nie masz ograniczeń depozytu
- Wydajność jest krytyczna

---

## 🔗 Przykłady

### Przykład 1: sprawdzenie depozytu przed handlem

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Oblicz wymagany depozyt
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Pobierz dostępny depozyt
    free_margin = await sugar.get_free_margin()

    print(f"Wymagany depozyt: ${margin_needed:.2f}")
    print(f"Dostępny depozyt: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Wystarczający depozyt - otwieranie pozycji")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Zlecenie otwarte: {ticket}")
    else:
        print("Niewystarczający depozyt")
        shortage = margin_needed - free_margin
        print(f"Brakuje: ${shortage:.2f}")

# Wynik:
# Wymagany depozyt: $1084.32
# Dostępny depozyt: $5000.00
# Wystarczający depozyt - otwieranie pozycji
# Zlecenie otwarte: 123456789
```

### Przykład 2: oblicz maksymalny możliwy do opłacenia wolumen

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Pobierz dostępny depozyt
    free_margin = await sugar.get_free_margin()

    print(f"Dostępny depozyt: ${free_margin:.2f}")

    # Wyszukiwanie binarne maksymalnego wolumenu
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Zaokrąglij do kroku symbolu
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Maksymalny możliwy do opłacenia wolumen: {best_volume} lots")
    print(f"Wymagany depozyt: ${margin_for_best:.2f}")

# Wynik:
# Dostępny depozyt: $5000.00
# Maksymalny możliwy do opłacenia wolumen: 4.61 lots
# Wymagany depozyt: $4998.23
```

### Przykład 3: porównanie depozytu dla różnych symboli

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Wymagany depozyt dla {volume} lota:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Pobierz dostępny depozyt
    free_margin = await sugar.get_free_margin()
    print(f"\nDostępny depozyt: ${free_margin:.2f}")

    # Znajdź najtańszy symbol
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nNajtańszy w handlu: {cheapest} (${margins[cheapest]:.2f})")

# Wynik:
# Wymagany depozyt dla 1.0 lota:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Dostępny depozyt: $5000.00
#
# Najtańszy w handlu: EURUSD ($1084.32)
```

---

## Częste pułapki

**Pułapka 1: brak uwzględnienia istniejących pozycji**
```python
# BŁĄD: wolny depozyt już uwzględnia otwarte pozycje
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# To jest poprawne - free_margin jest już pomniejszony o otwarte pozycje
if margin_needed <= free_margin:
    # Można bezpiecznie otworzyć
```

**Pułapka 2: używanie starego obliczenia depozytu**
```python
# BŁĄD: cena się zmienia, depozyt się zmienia
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Obliczenie depozytu jest teraz nieaktualne
if margin <= free_margin:  # Stara wartość depozytu
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Rozwiązanie:** obliczaj bezpośrednio przed handlem
```python
# Oblicz świeży depozyt tuż przed transakcją
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Wykonaj natychmiast
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Pułapka 3: ignorowanie parametru order_type**
```python
# W większości przypadków depozyt BUY/SELL jest taki sam
# Ale niektóre symbole mogą mieć różnice depozytu zależne od kierunku

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Domyślnie BUY
```

**Rozwiązanie:** podaj typ zlecenia, jeśli to potrzebne
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Dla BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Dla SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Wskazówki

**Wskazówka 1: funkcja pomocnicza do sprawdzania depozytu**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Sprawdź, czy jest wystarczający depozyt na pozycję."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Niewystarczający depozyt: potrzeba ${margin_needed:.2f}, "
            f"jest ${free_margin:.2f}, brakuje ${shortage:.2f}"
        )

    return True

# Użycie
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Nie można otworzyć: {e}")
```

**Wskazówka 2: oblicz poziom depozytu po transakcji**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Pokaż, jak zmieniłby się poziom depozytu po transakcji."""
    # Bieżący stan
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Oblicz dodatkowy potrzebny depozyt
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Symulowany stan po transakcji
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Bieżący stan:")
    print(f"  Depozyt: ${margin:.2f}")
    print(f"  Wolny depozyt: ${free_margin:.2f}")
    print(f"  Poziom depozytu: {margin_level:.2f}%")

    print(f"\nPo otwarciu {volume} lots {symbol}:")
    print(f"  Depozyt: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Wolny depozyt: ${new_free_margin:.2f}")
    print(f"  Poziom depozytu: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nUWAGA: poziom depozytu spadłby poniżej 100%!")

# Użycie
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Wskazówka 3: znajdź optymalny wolumen dla docelowego poziomu depozytu**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Oblicz wolumen utrzymujący docelowy poziom depozytu."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Oblicz maksymalny dozwolony dodatkowy depozyt
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Już poniżej docelowego poziomu depozytu")
        return 0.0

    # Wyszukiwanie binarne wolumenu
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Zaokrąglij do kroku symbolu
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Użycie
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Bezpieczny wolumen do utrzymania poziomu depozytu 200%: {volume} lots")
```

---

## 📚 Zobacz także

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - pobranie dostępnego depozytu
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - pobranie procentowego poziomu depozytu
- [can_open_position](can_open_position.md) - walidacja, czy pozycję można otworzyć
- [calculate_position_size](calculate_position_size.md) - obliczenie wielkości pozycji według ryzyka
