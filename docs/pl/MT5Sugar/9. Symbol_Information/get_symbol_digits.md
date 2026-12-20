# Pobierz liczbę cyfr symbolu (`get_symbol_digits`)

> **Metoda Sugar:** zwraca liczbę miejsc dziesiętnych w cenie symbolu.

**Informacje o API:**

* **Metoda:** `sugar.get_symbol_digits(symbol)`
* **Zwraca:** liczbę cyfr po przecinku dziesiętnym (liczba całkowita)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | Liczba miejsc dziesiętnych (np. 5 dla EURUSD, 3 dla USDJPY, 2 dla XAUUSD) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera precyzję dziesiętną cen symbolu
- Niezbędne do formatowania cen
- Używane w obliczeniach cen
- Wartość zależna od brokera

**Kluczowe zachowania:**

- Główne pary forex zwykle 5 cyfr (EURUSD: 1.08432)
- Pary JPY zwykle 3 cyfry (USDJPY: 149.385)
- Metale zwykle 2 cyfry (XAUUSD: 2043.50)
- Wymagane do poprawnego wyświetlania ceny
- Używane w obliczeniach zaokrągleń

---

## ⚡ Pod maską

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_symbol_integer() z właściwością SYMBOL_DIGITS
2. Service przekazuje do Account.symbol_info_integer()
3. Account wysyła żądanie gRPC z enumem właściwości
4. Terminal pobiera wartość digits dla symbolu
5. Zwraca liczbę całkowitą (liczbę miejsc dziesiętnych)

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Kiedy używać

**Użyj `get_symbol_digits()`, gdy:**

- Formatujesz ceny do wyświetlenia
- Zaokrąglasz ceny do poprawnej precyzji
- Obliczasz różnice cen
- Logujesz wartości cen
- Budujesz walidację wprowadzanych cen

**Nie używaj, gdy:**

- Masz już SymbolInfo (użyj info.digits)
- Masz zakodowane na stałe symbole o znanej liczbie cyfr
- Nie potrzebujesz precyzyjnego formatowania
- Pracujesz z wolumenami (nie cenami)

---

## 🔗 Przykłady

### Przykład 1: poprawne formatowanie cen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Pobierz liczbę cyfr
        digits = await sugar.get_symbol_digits(symbol)

        # Pobierz bieżącą cenę
        bid = await sugar.get_bid(symbol)

        # Sformatuj z poprawną precyzją
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} cyfr)")

# Wynik:
# EURUSD: 1.08432 (5 cyfr)
# USDJPY: 149.385 (3 cyfr)
# XAUUSD: 2043.50 (2 cyfr)
```

### Przykład 2: zaokrąglanie ceny do poprawnej precyzji

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Użytkownik oblicza niestandardową cenę
    calculated_price = 1.084567890123  # Zbyt wiele miejsc dziesiętnych

    # Pobierz poprawną precyzję
    digits = await sugar.get_symbol_digits(symbol)

    # Zaokrąglij do poprawnej precyzji
    valid_price = round(calculated_price, digits)

    print(f"Obliczona: {calculated_price}")
    print(f"Zaokrąglona ({digits} cyfr): {valid_price:.{digits}f}")

    # Teraz można bezpiecznie użyć w zleceniu
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Wynik:
# Obliczona: 1.084567890123
# Zaokrąglona (5 cyfr): 1.08457
```

### Przykład 3: obliczanie wartości pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Pobierz dwie ceny
    price1 = 1.08432
    price2 = 1.08567

    # Pobierz liczbę cyfr, aby ustalić rozmiar pip
    digits = await sugar.get_symbol_digits(symbol)

    # Oblicz różnicę
    diff = abs(price2 - price1)

    # Przelicz na pips na podstawie liczby cyfr
    if digits == 5 or digits == 3:
        # Notowanie 5-cyfrowe: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Notowanie 4-cyfrowe: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} cyfr):")
    print(f"Cena 1: {price1:.{digits}f}")
    print(f"Cena 2: {price2:.{digits}f}")
    print(f"Różnica: {pips:.1f} pips")

# Wynik:
# EURUSD (5 cyfr):
# Cena 1: 1.08432
# Cena 2: 1.08567
# Różnica: 13.5 pips
```

---

## Częste pułapki

**Pułapka 1: zakodowanie liczby cyfr na stałe**
```python
# BŁĄD: liczba cyfr może różnić się zależnie od brokera
price = 1.08432
formatted = f"{price:.5f}"  # Zakłada 5 cyfr

# Działa u niektórych brokerów, zawodzi u innych
```

**Rozwiązanie:** zawsze pobieraj dynamicznie
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Pułapka 2: mylenie digits z point**
```python
# BŁĄD: digits != wartość point
digits = await sugar.get_symbol_digits("EURUSD")  # Zwraca 5

# To NIE jest to samo co point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Rozwiązanie:** użyj SymbolInfo dla point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Pułapka 3: użycie złego separatora dziesiętnego**
```python
# Lokalizacja systemu może używać przecinka
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # W niektórych lokalizacjach może wypisać "1,08432"

# MT5 oczekuje kropki, nie przecinka
```

**Rozwiązanie:** wymuś separator w postaci kropki
```python
# Zawsze używaj kropki dla MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Lub użyj jawnego formatowania
formatted = "{:.{}f}".format(price, digits)
```

---

## Wskazówki

**Wskazówka 1: funkcja pomocnicza do formatowania ceny**
```python
async def format_price(sugar, symbol, price):
    """Sformatuj cenę z poprawną precyzją dla symbolu."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Użycie
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Wskazówka 2: walidator ceny**
```python
async def validate_price_precision(sugar, symbol, price):
    """Sprawdź, czy cena ma poprawną precyzję."""
    digits = await sugar.get_symbol_digits(symbol)

    # Zaokrąglij do poprawnej precyzji
    rounded = round(price, digits)

    # Sprawdź, czy się zmieniła
    if rounded != price:
        print(f"Uwaga: cena {price} zaokrąglona do {rounded:.{digits}f}")
        return rounded

    return price

# Użycie
price = 1.084567890  # Zbyt wiele miejsc dziesiętnych
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Wskazówka 3: tabela cen dla wielu symboli**
```python
async def price_table(sugar, symbols):
    """Wyświetl sformatowane ceny dla wielu symboli."""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Użycie
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Wynik:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Zobacz także

- [get_symbol_info](get_symbol_info.md) - pobranie pełnych informacji o symbolu (zawiera digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - pobranie bieżącej ceny BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - pobranie bieżącej ceny ASK
