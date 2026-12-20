# Získání počtu digits symbolu (`get_symbol_digits`)

> **Sugar metoda:** Vrací počet desetinných míst v ceně symbolu.

**Informace o API:**

* **Metoda:** `sugar.get_symbol_digits(symbol)`
* **Vrací:** Počet číslic za desetinnou čárkou (celé číslo)
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ano | - | Obchodní symbol (např. "EURUSD") |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `int` | Počet desetinných míst (např. 5 pro EURUSD, 3 pro USDJPY, 2 pro XAUUSD) |

---

## 🏛️ Jen to podstatné

**Co dělá:**

- Získává desetinnou přesnost cen symbolu
- Nezbytné pro formátování ceny
- Používá se při cenových výpočtech
- Hodnota specifická pro brokera

**Klíčové chování:**

- Forexové majors obvykle 5 digits (EURUSD: 1.08432)
- JPY páry obvykle 3 digits (USDJPY: 149.385)
- Kovy obvykle 2 digits (XAUUSD: 2043.50)
- Vyžadováno pro správné zobrazení ceny
- Používá se při výpočtech zaokrouhlení

---

## ⚡ Pod kapotou

```
MT5Sugar.get_symbol_digits()
    ↓ volá
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ volá
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ terminál MT5
    ↓ vrací hodnotu digits
```

**Řetězec volání:**

1. Sugar volá Service.get_symbol_integer() s vlastností SYMBOL_DIGITS
2. Service předává volání Account.symbol_info_integer()
3. Account odesílá gRPC požadavek s enum vlastnosti
4. Terminál získá hodnotu digits pro symbol
5. Vrací celé číslo (počet desetinných míst)

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Kdy použít

**Použijte `get_symbol_digits()`, když:**

- Formátujete ceny pro zobrazení
- Zaokrouhlujete ceny na platnou přesnost
- Počítáte cenové rozdíly
- Logujete cenové hodnoty
- Vytváříte ověřování vstupu ceny

**Nepoužívejte, když:**

- Už máte SymbolInfo (použijte info.digits)
- Napevno zadané symboly se známými digits
- Nepotřebujete přesné formátování
- Pracujete s objemy (ne s cenami)

---

## 🔗 Příklady

### Příklad 1: Správné formátování cen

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
        # Získání digits
        digits = await sugar.get_symbol_digits(symbol)

        # Získání aktuální ceny
        bid = await sugar.get_bid(symbol)

        # Formátování se správnou přesností
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Výstup:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### Příklad 2: Zaokrouhlení ceny na platnou přesnost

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

    # Uživatel vypočítá vlastní cenu
    calculated_price = 1.084567890123  # Příliš mnoho desetinných míst

    # Získání platné přesnosti
    digits = await sugar.get_symbol_digits(symbol)

    # Zaokrouhlení na platnou přesnost
    valid_price = round(calculated_price, digits)

    print(f"Vypočítáno: {calculated_price}")
    print(f"Zaokrouhleno ({digits} digits): {valid_price:.{digits}f}")

    # Nyní bezpečné použít v pokynu
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Výstup:
# Vypočítáno: 1.084567890123
# Zaokrouhleno (5 digits): 1.08457
```

### Příklad 3: Výpočet hodnoty pipu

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

    # Získání dvou cen
    price1 = 1.08432
    price2 = 1.08567

    # Získání digits pro určení velikosti pipu
    digits = await sugar.get_symbol_digits(symbol)

    # Výpočet rozdílu
    diff = abs(price2 - price1)

    # Převod na pips na základě digits
    if digits == 5 or digits == 3:
        # 5místné cenování: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4místné cenování: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"Cena 1: {price1:.{digits}f}")
    print(f"Cena 2: {price2:.{digits}f}")
    print(f"Rozdíl: {pips:.1f} pips")

# Výstup:
# EURUSD (5 digits):
# Cena 1: 1.08432
# Cena 2: 1.08567
# Rozdíl: 13.5 pips
```

---

## Časté chyby

**Úskalí 1: Napevno zadané digits**
```python
# CHYBA: digits se mohou lišit podle brokera
price = 1.08432
formatted = f"{price:.5f}"  # Předpokládá 5 digits

# Funguje pro některé brokery, pro jiné selže
```

**Řešení:** Vždy načítejte dynamicky
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Úskalí 2: Záměna digits a point**
```python
# CHYBA: digits != hodnota point
digits = await sugar.get_symbol_digits("EURUSD")  # Vrací 5

# Toto NENÍ totéž co point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Řešení:** Pro point použijte SymbolInfo
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Úskalí 3: Použití špatného oddělovače desetinných míst**
```python
# Systémové národní prostředí může používat čárku
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # V některých národních prostředích může vytisknout "1,08432"

# MT5 očekává tečku, ne čárku
```

**Řešení:** Vynuťte tečku jako oddělovač
```python
# Pro MT5 vždy používejte tečku
formatted = f"{price:.{digits}f}".replace(',', '.')

# Nebo použijte explicitní formátování
formatted = "{:.{}f}".format(price, digits)
```

---

## Pro tipy

**Tip 1: Pomocná metoda pro formátování ceny**
```python
async def format_price(sugar, symbol, price):
    """Zformátuje cenu se správnou přesností pro symbol."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Použití
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Tip 2: Validátor ceny**
```python
async def validate_price_precision(sugar, symbol, price):
    """Zkontroluje, zda má cena platnou přesnost."""
    digits = await sugar.get_symbol_digits(symbol)

    # Zaokrouhlení na platnou přesnost
    rounded = round(price, digits)

    # Kontrola, zda se změnila
    if rounded != price:
        print(f"Upozornění: Cena {price} zaokrouhlena na {rounded:.{digits}f}")
        return rounded

    return price

# Použití
price = 1.084567890  # Příliš mnoho desetinných míst
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Tip 3: Cenová tabulka pro více symbolů**
```python
async def price_table(sugar, symbols):
    """Zobrazí zformátované ceny pro více symbolů."""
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

# Použití
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Výstup:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Viz také

- [get_symbol_info](get_symbol_info.md) - Získání úplných informací o symbolu (včetně digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Získání aktuální ceny BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Získání aktuální ceny ASK
