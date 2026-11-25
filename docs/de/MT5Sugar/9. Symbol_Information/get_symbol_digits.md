# Symbol-Nachkommastellen abrufen (`get_symbol_digits`)

> **Sugar-Methode:** Gibt die Anzahl der Dezimalstellen im Kurs eines Symbols zurück.

**API-Informationen:**

* **Methode:** `sugar.get_symbol_digits(symbol)`
* **Gibt zurück:** Anzahl der Stellen nach dem Dezimalpunkt (Ganzzahl)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (z. B. "EURUSD") |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `int` | Anzahl der Dezimalstellen (z. B. 5 für EURUSD, 3 für USDJPY, 2 für XAUUSD) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ermittelt die Dezimalgenauigkeit für die Kurse eines Symbols
- Unverzichtbar für die Kursformatierung
- Wird in Kursberechnungen verwendet
- Broker-spezifischer Wert

**Wichtige Verhaltensweisen:**

- Forex-Majors haben typischerweise 5 Stellen (EURUSD: 1.08432)
- JPY-Paare haben typischerweise 3 Stellen (USDJPY: 149.385)
- Metalle haben typischerweise 2 Stellen (XAUUSD: 2043.50)
- Erforderlich für die korrekte Kursanzeige
- Wird in Rundungsberechnungen verwendet

---

## ⚡ Unter der Haube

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

**Aufrufkette:**

1. Sugar ruft Service.get_symbol_integer() mit der Eigenschaft SYMBOL_DIGITS auf
2. Service leitet an Account.symbol_info_integer() weiter
3. Account sendet die gRPC-Anfrage mit dem Eigenschafts-Enum
4. Das Terminal ruft den digits-Wert für das Symbol ab
5. Gibt eine Ganzzahl zurück (Anzahl der Dezimalstellen)

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Wann zu verwenden

**Verwenden Sie `get_symbol_digits()`, wenn:**

- Sie Kurse zur Anzeige formatieren
- Sie Kurse auf gültige Genauigkeit runden
- Sie Kursdifferenzen berechnen
- Sie Kurswerte protokollieren
- Sie eine Eingabevalidierung für Kurse aufbauen

**Nicht verwenden, wenn:**

- Sie bereits SymbolInfo haben (verwenden Sie info.digits)
- Symbole fest einprogrammiert sind und die Stellen bekannt sind
- Sie keine präzise Formatierung benötigen
- Sie mit Volumen arbeiten (nicht mit Kursen)

---

## 🔗 Beispiele

### Beispiel 1: Kurse korrekt formatieren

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
        # Anzahl der Stellen abrufen
        digits = await sugar.get_symbol_digits(symbol)

        # Aktuellen Kurs abrufen
        bid = await sugar.get_bid(symbol)

        # Mit korrekter Genauigkeit formatieren
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} Nachkommastellen)")

# Ausgabe:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### Beispiel 2: Kurs auf gültige Genauigkeit runden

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

    # Benutzer berechnet einen eigenen Kurs
    calculated_price = 1.084567890123  # Zu viele Dezimalstellen

    # Gültige Genauigkeit abrufen
    digits = await sugar.get_symbol_digits(symbol)

    # Auf gültige Genauigkeit runden
    valid_price = round(calculated_price, digits)

    print(f"Berechnet: {calculated_price}")
    print(f"Gerundet ({digits} Nachkommastellen): {valid_price:.{digits}f}")

    # Jetzt sicher in einer Order verwendbar
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Ausgabe:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```

### Beispiel 3: Pip-Wert berechnen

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

    # Zwei Kurse abrufen
    price1 = 1.08432
    price2 = 1.08567

    # Anzahl der Stellen abrufen, um die Pip-Größe zu bestimmen
    digits = await sugar.get_symbol_digits(symbol)

    # Differenz berechnen
    diff = abs(price2 - price1)

    # Anhand der Stellenzahl in Pips umrechnen
    if digits == 5 or digits == 3:
        # 5-stellige Kursbildung: 1 Pip = 10 Points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-stellige Kursbildung: 1 Pip = 1 Point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} Nachkommastellen):")
    print(f"Preis 1: {price1:.{digits}f}")
    print(f"Preis 2: {price2:.{digits}f}")
    print(f"Differenz: {pips:.1f} pips")

# Ausgabe:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```

---

## Häufige Fallstricke

**Fallstrick 1: Stellenzahl fest einprogrammieren**
```python
# FEHLER: Die Stellenzahl kann je nach Broker variieren
price = 1.08432
formatted = f"{price:.5f}"  # Nimmt 5 Stellen an

# Funktioniert bei manchen Brokern, schlägt bei anderen fehl
```

**Lösung:** Immer dynamisch abrufen
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Fallstrick 2: digits mit point verwechseln**
```python
# FEHLER: digits != point-Wert
digits = await sugar.get_symbol_digits("EURUSD")  # Gibt 5 zurück

# Das ist NICHT dasselbe wie point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Lösung:** SymbolInfo für point verwenden
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Fallstrick 3: Falsches Dezimaltrennzeichen verwenden**
```python
# Die System-Locale verwendet möglicherweise ein Komma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Gibt in manchen Locales möglicherweise "1,08432" aus

# MT5 erwartet einen Punkt, kein Komma
```

**Lösung:** Punkt als Trennzeichen erzwingen
```python
# Für MT5 immer einen Punkt verwenden
formatted = f"{price:.{digits}f}".replace(',', '.')

# Oder explizite Formatierung verwenden
formatted = "{:.{}f}".format(price, digits)
```

---

## Profi-Tipps

**Tipp 1: Helfer zur Kursformatierung**
```python
async def format_price(sugar, symbol, price):
    """Format price with correct precision for symbol."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Verwendung
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Tipp 2: Kursvalidierung**
```python
async def validate_price_precision(sugar, symbol, price):
    """Check if price has valid precision."""
    digits = await sugar.get_symbol_digits(symbol)

    # Auf gültige Genauigkeit runden
    rounded = round(price, digits)

    # Prüfen, ob sich der Kurs geändert hat
    if rounded != price:
        print(f"Warnung: Preis {price} gerundet auf {rounded:.{digits}f}")
        return rounded

    return price

# Verwendung
price = 1.084567890  # Zu viele Dezimalstellen
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Tipp 3: Kurstabelle über mehrere Symbole**
```python
async def price_table(sugar, symbols):
    """Display formatted prices for multiple symbols."""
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

# Verwendung
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Ausgabe:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Siehe auch

- [get_symbol_info](get_symbol_info.md) - Vollständige Symbolinformationen abrufen (enthält digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Aktuellen BID-Kurs abrufen
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Aktuellen ASK-Kurs abrufen
