# Pobierz maksymalną wielkość lota (`get_max_lot_size`)

> **Metoda Sugar:** zwraca maksymalną dozwoloną wielkość pozycji dla symbolu handlowego.

**Informacje o API:**

* **Metoda:** `sugar.get_max_lot_size(symbol)`
* **Zwraca:** maksymalny wolumen w lots (float)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy (np. "EURUSD") |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `float` | Maksymalny wolumen w lots (np. 100.0 dla większości par forex) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera maksymalną dozwoloną przez brokera wielkość lota
- Ograniczenie zależne od symbolu
- Niezbędne do walidacji wolumenu
- Część parametrów handlowych symbolu

**Kluczowe zachowania:**

- Zwraca maksimum zdefiniowane przez brokera
- Zwykle 100.0 lots dla głównych par forex
- Może różnić się w zależności od typu symbolu
- Przekroczenie tego limitu powoduje odrzucenie zlecenia
- To samo co SymbolInfo.volume_max

---

## ⚡ Pod maską

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_symbol_double() z właściwością SYMBOL_VOLUME_MAX
2. Service przekazuje do Account.symbol_info_double()
3. Account wysyła żądanie gRPC z enumem właściwości
4. Terminal pobiera maksymalny wolumen dla symbolu
5. Zwraca wartość float (maksymalna liczba lots)

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Kiedy używać

**Użyj `get_max_lot_size()`, gdy:**

- Walidujesz duże wielkości pozycji
- Budujesz walidatory wielkości pozycji
- Sprawdzasz limity handlowe
- Ograniczasz obliczone wolumeny
- Budujesz systemy zarządzania ryzykiem

**Nie używaj, gdy:**

- Masz już SymbolInfo (użyj info.volume_max)
- Handlujesz małymi pozycjami (mało prawdopodobne osiągnięcie limitu)
- Maksimum jest zakodowane na stałe i znane
- Nie walidujesz wolumenów

---

## 🔗 Przykłady

### Przykład 1: sprawdzenie maksymalnej wielkości lota

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Maksymalne wielkości lota:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Wynik:
# Maksymalne wielkości lota:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Przykład 2: walidacja wolumenu przed handlem

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Zbyt duży

    # Pobierz maksimum
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"BŁĄD: {desired_volume} lots przekracza maksimum {max_volume}")
        print(f"Redukcja do maksimum: {max_volume}")
        desired_volume = max_volume

    # Teraz handel jest bezpieczny
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Zlecenie złożone: {ticket} ({desired_volume} lots)")

# Wynik:
# BŁĄD: 150.0 lots przekracza maksimum 100.0
# Redukcja do maksimum: 100.0
# Zlecenie złożone: 123456789 (100.0 lots)
```

### Przykład 3: ograniczenie obliczonego wolumenu

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Oblicz wielkość pozycji na podstawie ryzyka
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Wysokie ryzyko
        sl_pips=10  # Ciasny SL
    )

    print(f"Obliczony wolumen: {calculated_volume} lots")

    # Pobierz limity
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Ogranicz do zakresu
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Wolumen ograniczony do: {final_volume} lots")

    # Handluj z bezpiecznym wolumenem
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Zlecenie złożone: {ticket}")

# Wynik:
# Obliczony wolumen: 200.0 lots
# Wolumen ograniczony do: 100.0 lots
# Zlecenie złożone: 123456789
```

---

## Częste pułapki

**Pułapka 1: założenie tego samego maksimum dla wszystkich symboli**
```python
# BŁĄD: maksimum różni się w zależności od symbolu
max_forex = 100.0  # Zakodowane na stałe dla forex

# Krypto może mieć inne maksimum
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Może się nie udać
```

**Rozwiązanie:** zawsze pobieraj dynamicznie
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Pułapka 2: brak sprawdzenia również minimum**
```python
# Sprawdzanie tylko maksimum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Ale minimum może wynosić 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Niepowodzenie
```

**Rozwiązanie:** sprawdzaj zarówno min, jak i max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Pułapka 3: przekroczenie o mały błąd zaokrąglenia**
```python
# Obliczenie może nieznacznie przekroczyć z powodu zmiennoprzecinkowości
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Ścisłe porównanie zawodzi
if calculated > max_vol:
    # Niepotrzebnie zaokrągla w dół
```

**Rozwiązanie:** najpierw zaokrąglij do kroku wolumenu
```python
info = await sugar.get_symbol_info("EURUSD")

# Zaokrąglij do kroku
volume = round(calculated / info.volume_step) * info.volume_step

# Następnie ogranicz
volume = min(volume, info.volume_max)
```

---

## Wskazówki

**Wskazówka 1: funkcja pomocnicza do walidacji wolumenu**
```python
async def validate_volume(sugar, symbol, volume):
    """Zwaliduj i dostosuj wolumen do ograniczeń."""
    info = await sugar.get_symbol_info(symbol)

    # Zaokrąglij do kroku
    volume = round(volume / info.volume_step) * info.volume_step

    # Ogranicz do zakresu
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Użycie
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Dostosowano z {desired} do {safe_volume}")
```

**Wskazówka 2: pobierz wszystkie ograniczenia wolumenu**
```python
async def get_volume_constraints(sugar, symbol):
    """Pobierz wszystkie ograniczenia związane z wolumenem."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Użycie
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Zakres wolumenu: {constraints['range']}")
print(f"Krok: {constraints['step']}")
print(f"Możliwe wartości: {constraints['step_count']}")

# Wynik:
# Zakres wolumenu: 0.01 - 100.0
# Krok: 0.01
# Możliwe wartości: 9991
```

**Wskazówka 3: kalkulator bezpiecznego wolumenu**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Oblicz wolumen z zachowaniem wszystkich ograniczeń."""
    info = await sugar.get_symbol_info(symbol)

    # Zaokrąglij do kroku
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Ogranicz do zakresu
    if volume < info.volume_min:
        print(f"Wolumen {desired_volume} poniżej minimum {info.volume_min}, używam minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Wolumen {desired_volume} powyżej maksimum {info.volume_max}, używam maksimum")
        volume = info.volume_max

    # Ostateczna walidacja
    if volume != desired_volume:
        print(f"Dostosowany wolumen: {desired_volume} → {volume}")

    return volume

# Użycie
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Wynik: Wolumen 150.0 powyżej maksimum 100.0, używam maksimum
# Wynik: Dostosowany wolumen: 150.0 → 100.0
```

---

## 📚 Zobacz także

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - pobranie pełnych informacji o symbolu (zawiera volume_max)
- [calculate_position_size](calculate_position_size.md) - obliczenie wielkości pozycji z ryzykiem
- [can_open_position](can_open_position.md) - walidacja, czy pozycję można otworzyć
