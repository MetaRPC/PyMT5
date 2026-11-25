# Alle Symbole abrufen (`get_all_symbols`)

> **Sugar-Methode:** Gibt die vollständige Liste aller verfügbaren Handelssymbole zurück.

**API-Informationen:**

* **Methode:** `sugar.get_all_symbols()`
* **Gibt zurück:** Liste von Symbolnamen (Strings)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Eingabeparameter

Keine Parameter erforderlich.

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `List[str]` | Liste aller verfügbaren Symbolnamen (z. B. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ruft die vollständige Liste aller beim Broker verfügbaren Symbole ab
- Nutzt optimiertes Batch-Abrufen mit Paginierung
- Gibt 100 Symbole pro Seite zurück
- Effizienter als einzelne Symbolabfragen

**Wichtige Verhaltensweisen:**

- Behandelt die Paginierung automatisch
- Gibt ALLE Symbole zurück (nicht nur die sichtbaren)
- Ruft 100 Symbole pro Anfrage ab
- Kann Hunderte von Symbolen zurückgeben
- Gibt nur Symbolnamen zurück (nicht die vollständigen Informationen)

---

## ⚡ Unter der Haube

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**Aufrufkette:**

1. Sugar startet die Paginierungsschleife (page=1, size=100)
2. Sugar ruft Service.get_symbol_params_many() ohne Filter auf
3. Service leitet an Account.symbol_params_many() weiter
4. Account sendet die gRPC-Anfrage an das Terminal
5. Sugar extrahiert name aus jedem SymbolParams
6. Setzt die Paginierung fort, bis alle Symbole abgerufen sind
7. Gibt die vollständige Liste der Symbolnamen zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Wann zu verwenden

**Verwenden Sie `get_all_symbols()`, wenn:**

- Sie eine Benutzeroberfläche zur Symbolauswahl erstellen
- Sie alle Symbole nach Gelegenheiten durchsuchen
- Sie Symbollisten validieren
- Sie verfügbare Instrumente entdecken
- Sie Funktionen zur Symbol-Autovervollständigung benötigen

**Nicht verwenden, wenn:**

- Sie nur bestimmte Symbole benötigen (fest einprogrammieren)
- Sie nur Forex-Paare benötigen (gefilterten Ansatz verwenden)
- Sie vollständige Symbolinformationen benötigen (verwenden Sie `get_symbol_info()`)
- Sie prüfen, ob ein einzelnes Symbol existiert (verwenden Sie `is_symbol_available()`)

---

## 🔗 Beispiele

### Beispiel 1: Alle verfügbaren Symbole auflisten

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Alle Symbole abrufen
    symbols = await sugar.get_all_symbols()

    print(f"Verfügbare Symbole gesamt: {len(symbols)}")
    print(f"Erste 10 Symbole: {symbols[:10]}")

# Ausgabe:
# Total symbols available: 358
# First 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Beispiel 2: Nur Forex-Paare finden

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Alle Symbole abrufen
    all_symbols = await sugar.get_all_symbols()

    # Gängige Forex-Währungscodes
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Forex-Paare herausfiltern (beide Währungen in der gemeinsamen Liste)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forex-Paare: {len(forex_pairs)}")
    print(forex_pairs)

# Ausgabe:
# Forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Beispiel 3: Nach bestimmten Symbolen suchen

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Alle Symbole abrufen
    all_symbols = await sugar.get_all_symbols()

    # Gold-Symbole finden
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Gold-Symbole: {gold_symbols}")

    # EUR-Paare finden
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR-Paare ({len(eur_pairs)}): {eur_pairs}")

    # Krypto finden
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Krypto: {crypto}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Ein sortiertes Ergebnis erwarten**
```python
# Symbole sind möglicherweise nicht in alphabetischer Reihenfolge
symbols = await sugar.get_all_symbols()
# Die Reihenfolge hängt von der Antwort des Brokers ab
```

**Lösung:** Bei Bedarf manuell sortieren
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Fallstrick 2: Ergebnisse nicht zwischenspeichern**
```python
# Alle Symbole wiederholt abzurufen ist langsam
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Langsam!
    # Etwas mit den Symbolen tun
```

**Lösung:** Die Liste zwischenspeichern
```python
# Einmal abrufen
symbols_cache = await sugar.get_all_symbols()

# Zwischengespeicherte Liste verwenden
for i in range(10):
    # symbols_cache verwenden
    pass
```

**Fallstrick 3: Annehmen, dass alle Symbole handelbar sind**
```python
# Nicht alle Symbole sind möglicherweise aktuell handelbar
symbols = await sugar.get_all_symbols()

# Einige könnten deaktiviert oder eingeschränkt sein
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Kann fehlschlagen!
```

**Lösung:** Zuerst prüfen, ob das Symbol handelbar ist
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Verfügbarkeit prüfen
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Jetzt ist der Handel sicher
        pass
```

---

## Profi-Tipps

**Tipp 1: Symbole mit TTL zwischenspeichern**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Get symbols with 1-hour cache."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Verwendung
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Tipp 2: Symbole nach Typ gruppieren**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Group symbols into categories."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Wahrscheinlich Forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} Symbole")
```

**Tipp 3: Symbol-Autovervollständigung erstellen**
```python
async def autocomplete_symbol(prefix: str):
    """Autocomplete symbol names."""
    all_symbols = await sugar.get_all_symbols()

    # Treffer finden
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Top-10-Treffer zurückgeben

# Verwendung
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Siehe auch

- [get_symbol_info](get_symbol_info.md) - Vollständige Symbolparameter abrufen
- [is_symbol_available](is_symbol_available.md) - Prüfen, ob ein Symbol existiert
- [get_symbol_digits](get_symbol_digits.md) - Anzahl der Dezimalstellen für ein Symbol abrufen
