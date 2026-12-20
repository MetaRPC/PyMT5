# Szimbólum tizedesjegyei (`get_symbol_digits`)

> **Sugar metódus:** A szimbólum árának tizedesjegyeinek számát adja vissza.

**API információk:**

* **Metódus:** `sugar.get_symbol_digits(symbol)`
* **Visszatér:** Tizedesjegyek száma (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Igen | - | Kereskedési szimbólum (pl. `"EURUSD"`) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `int` | Tizedesjegyek száma (pl. 5 EURUSD-nél, 3 USDJPY-nél, 2 XAUUSD-nél) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Lekéri az ár tizedes pontosságát
- Formázáshoz elengedhetetlen
- Árszámításokban hasznos
- Bróker-specifikus érték

**Kulcsviselkedések:**

- Fő devizapárok jellemzően 5 jegy (EURUSD: 1.08432)
- JPY párok jellemzően 3 jegy (USDJPY: 149.385)
- Fémek jellemzően 2 jegy (XAUUSD: 2043.50)
- Helyes megjelenítéshez kell
- Kerekítéshez is használható

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. A Sugar `Service.get_symbol_integer()`-t hív `SYMBOL_DIGITS` tulajdonsággal
2. A Service továbbítja az `Account.symbol_info_integer()`-nek
3. Az Account gRPC kérést küld
4. A terminál visszaadja a jegyszámot
5. Egész számot ad vissza (tizedesjegyek száma)

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Mikor használd

**Használd a `get_symbol_digits()`-t, ha:**

- Árakat formázol megjelenítéshez
- Kerekítesz érvényes pontosságra
- Árkülönbséget számolsz
- Naplózol árakat
- Árbeviteli validációt építesz

**Ne használd, ha:**

- Már van `SymbolInfo` (`info.digits`)
- Ismert szimbólum, fix jegyszám
- Nem kell precíz formázás
- Volumennel dolgozol, nem árral

---

## 🔗 Példák

### 1. példa: Helyes árformázás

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
        digits = await sugar.get_symbol_digits(symbol)

        bid = await sugar.get_bid(symbol)

        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### 2. példa: Kerekítés érvényes pontosságra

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

    calculated_price = 1.084567890123

    digits = await sugar.get_symbol_digits(symbol)

    valid_price = round(calculated_price, digits)

    print(f"Calculated: {calculated_price}")
    print(f"Rounded ({digits} digits): {valid_price:.{digits}f}")

    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```

### 3. példa: Pip számítás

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

    price1 = 1.08432
    price2 = 1.08567

    digits = await sugar.get_symbol_digits(symbol)

    diff = abs(price2 - price1)

    if digits == 5 or digits == 3:
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"Price 1: {price1:.{digits}f}")
    print(f"Price 2: {price2:.{digits}f}")
    print(f"Difference: {pips:.1f} pips")

# Output:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```

---

## Gyakori buktatók

**1. buktató: Hardkódolt jegyszám**
```python
price = 1.08432
formatted = f"{price:.5f}"  # Feltételezi az 5 jegyet
```

**Megoldás:** Dinamikusan kérd le
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**2. buktató: Jegyszám és point összekeverése**
```python
digits = await sugar.get_symbol_digits("EURUSD")  # 5

# Ez NEM ugyanaz, mint a point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Megoldás:** `SymbolInfo` a pointhoz
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**3. buktató: Rossz tizedeselválasztó**
```python
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Locale-tól függően vessző

# Az MT5 pontot vár
```

**Megoldás:** Pont kényszerítése
```python
formatted = f"{price:.{digits}f}".replace(',', '.')

formatted = "{:.{}f}".format(price, digits)
```

---

## Pro tippek

**1. tipp: Árformázó segéd**
```python
async def format_price(sugar, symbol, price):
    """Ár a szimbólumhoz illő pontossággal."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**2. tipp: Árpontosság-validátor**
```python
async def validate_price_precision(sugar, symbol, price):
    """Érvényes pontosság ellenőrzése."""
    digits = await sugar.get_symbol_digits(symbol)

    rounded = round(price, digits)

    if rounded != price:
        print(f"Warning: Price {price} rounded to {rounded:.{digits}f}")
        return rounded

    return price

price = 1.084567890
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**3. tipp: Több szimbólum ártáblázat**
```python
async def price_table(sugar, symbols):
    """Formázott árak több szimbólumhoz."""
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

await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Lásd még

- [get_symbol_info](get_symbol_info.md) – Teljes szimbóluminfó (jegyszám is benne)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) – Aktuális BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) – Aktuális ASK