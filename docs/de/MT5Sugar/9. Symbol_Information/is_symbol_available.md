# Ist das Symbol verfügbar (`is_symbol_available`)

> **Sugar-Methode:** Prüft, ob ein Handelssymbol existiert und verfügbar ist.

**API-Informationen:**

* **Methode:** `sugar.is_symbol_available(symbol)`
* **Gibt zurück:** Boolescher Wert, der angibt, ob das Symbol existiert
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Zu prüfendes Handelssymbol (z. B. "EURUSD") |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `bool` | `True`, wenn das Symbol existiert und verfügbar ist, andernfalls `False` |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Prüft, ob das Symbol beim Broker existiert
- Überprüft, ob das Symbol aktuell verfügbar ist
- Schnelle Validierung vor dem Handel
- Gibt einen booleschen Wert zurück (True/False)

**Wichtige Verhaltensweisen:**

- Gibt False zurück, wenn das Symbol nicht existiert
- Gibt False zurück, wenn das Symbol deaktiviert ist
- Der Symbolname unterscheidet Groß- und Kleinschreibung
- Schnelle Einzelabfrage (kein Batch)
- Prüft NICHT, ob das Symbol handelbar ist (nur, ob es existiert)

---

## ⚡ Unter der Haube

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**Aufrufkette:**

1. Sugar ruft Service.symbol_exist() mit dem Symbolnamen auf
2. Service leitet an Account.symbol_exist() weiter
3. Account sendet die gRPC-Anfrage an das Terminal
4. Das Terminal prüft, ob das Symbol existiert
5. Gibt ein Tupel (exists: bool, unknown) zurück
6. Sugar extrahiert und gibt den booleschen Wert exists zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Wann zu verwenden

**Verwenden Sie `is_symbol_available()`, wenn:**

- Sie Benutzereingaben vor dem Handel validieren
- Sie die Existenz eines Symbols vor dem Abruf von Informationen prüfen
- Sie Fehler in Handelsschleifen verhindern
- Sie Symbole in der Konfiguration validieren
- Sie sichere Handelsanwendungen erstellen

**Nicht verwenden, wenn:**

- Bereits bekannt ist, dass das Symbol existiert (Prüfung überspringen)
- Sie vollständige Symbolinformationen benötigen (verwenden Sie `get_symbol_info()`)
- Sie alle Symbole auflisten (verwenden Sie `get_all_symbols()`)
- Das Symbol fest einprogrammiert und bekanntermaßen gültig ist

---

## 🔗 Beispiele

### Beispiel 1: Symbol vor dem Handel validieren

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # Prüfen, ob das Symbol existiert
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} ist verfügbar")

        # Der Handel ist sicher
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Order platziert: {ticket}")
    else:
        print(f"{symbol} bei diesem Broker nicht verfügbar")

# Ausgabe:
# EURUSD is available
# Order placed: 123456789
```

### Beispiel 2: Benutzereingabe validieren

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Benutzer gibt ein Symbol ein
    user_symbol = input("Enter symbol: ").upper()

    # Validieren
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Fehler: '{user_symbol}' ist nicht verfügbar")
        print("Bitte prüfen Sie den Symbolnamen und versuchen Sie es erneut")
        return

    # Mit gültigem Symbol fortfahren
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Beispielinteraktion:
# Enter symbol: FAKEUSD
# Error: 'FAKEUSD' is not available
# Please check the symbol name and try again
```

### Beispiel 3: Symbolliste validieren

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Watchlist des Benutzers
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Alle Symbole validieren
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Gültige Symbole ({len(valid_symbols)}): {valid_symbols}")
    print(f"Ungültige Symbole ({len(invalid_symbols)}): {invalid_symbols}")

# Ausgabe:
# Valid symbols (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```

---

## Häufige Fallstricke

**Fallstrick 1: Groß-/Kleinschreibung**
```python
# FEHLER: Die Groß-/Kleinschreibung des Symbols ist relevant
exists = await sugar.is_symbol_available("eurusd")
# Gibt False zurück, wenn der Broker "EURUSD" verwendet
```

**Lösung:** Immer Großbuchstaben verwenden
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Fallstrick 2: Annehmen, dass verfügbar gleich handelbar bedeutet**
```python
# Das Symbol existiert, ist aber möglicherweise gerade nicht handelbar
if await sugar.is_symbol_available("EURUSD"):
    # Das Symbol existiert, aber möglicherweise:
    # - Markt geschlossen
    # - Handel deaktiviert
    # - Unzureichende Margin
    await sugar.buy_market("EURUSD", volume=0.1)  # Kann trotzdem fehlschlagen
```

**Lösung:** Handelsfehler separat behandeln
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trade fehlgeschlagen: {e}")
```

**Fallstrick 3: Prüfung vor jeder Operation**
```python
# Redundante Prüfungen
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Validiert bereits

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Validiert ebenfalls
```

**Lösung:** Einmal prüfen, dann fortfahren
```python
# Einzelne Validierung
if await sugar.is_symbol_available("EURUSD"):
    # Alle nachfolgenden Aufrufe funktionieren
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Profi-Tipps

**Tipp 1: Validierung mit Fallback**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Try primary symbol, fall back if unavailable."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} nicht verfügbar, nutze {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# Verwendung
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Tipp 2: Helfer zur Batch-Validierung**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validate multiple symbols efficiently."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Verwendung
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Gültig: {valid}")
print(f"Ungültig: {invalid}")
```

**Tipp 3: Sicherer Symbol-Getter**
```python
async def get_symbol_info_safe(symbol: str):
    """Get symbol info with existence check."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# Verwendung
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Info erhalten: {info.name}")
except ValueError as e:
    print(f"Fehler: {e}")
```

---

## 📚 Siehe auch

- [get_symbol_info](get_symbol_info.md) - Vollständige Symbolinformationen abrufen
- [get_all_symbols](get_all_symbols.md) - Alle verfügbaren Symbole auflisten
- [get_symbol_digits](get_symbol_digits.md) - Dezimalstellen abrufen
