# Get Account Equity (`get_equity`)

> **Sugar-Methode:** Gibt die aktuelle Equity (Kontostand + schwebender G/V) in einer Zeile zurück.

**API-Informationen:**

* **Method:** `sugar.get_equity()`
* **Returns:** Aktuelle Equity als `float`
* **Layer:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_equity(self) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| *Keine* | - | Keine Parameter erforderlich |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `equity` | `float` | Aktuelle Equity (Kontostand + schwebender Gewinn) |

---

## 🏛️ Grundlagen

* **Was es ist:** Aktueller Kontowert einschließlich des schwebenden Gewinns/Verlusts offener Positionen.
* **Warum Sie es brauchen:** Echtzeit-Kontowert, Berechnung des Margin-Niveaus, Risikomanagement.
* **Formel:** Equity = Balance + Floating Profit - Floating Loss

---

## ⚡ Unter der Haube

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Was passiert:**

1. **Sugar Layer:** Einfache async-Methode extrahiert das Feld equity
2. **Service Layer:** Gibt die AccountSummary-dataclass zurück
3. **Account Layer:** gRPC-Aufruf an das Terminal
4. **Result:** Kontostand + G/V aller offenen Positionen

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Wann verwenden

**Risikomanagement** - Margin-Niveau und verfügbares Guthaben berechnen

**Positionsüberwachung** - den Kontowert in Echtzeit verfolgen

**Stop-out-Vermeidung** - die Equity überwachen, um Margin Calls zu vermeiden

**Performance-Verfolgung** - den gesamten Kontowert einschließlich offener Trades sehen

**Vor dem Handel** - ausreichende Equity für neue Positionen überprüfen

---

## 🔗 Anwendungsbeispiele

### 1) Einfache Verwendung

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Ausgabe: Equity: $10250.50
```

---

### 2) Kontostand und Equity vergleichen

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Kontostand:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"Schwebender P/L: ${floating_pl:+.2f}")

# Ausgabe:
# Balance:      $10000.00
# Equity:       $10250.50
# Floating P/L: +$250.50
```

---

### 3) Margin-Niveau überwachen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Margin:        ${margin:.2f}")
    print(f"Margin-Level:  {margin_level:.2f}%")

    if margin_level < 100:
        print("WARNUNG: Niedriger Margin-Level!")
```

---

## Zugehörige Methoden

**Methoden zum Kontowert:**

* `get_balance()` - Kontostand ohne offene Positionen
* `get_floating_profit()` - nur der G/V aus offenen Positionen
* `get_margin()` - verwendete Margin
* `get_margin_level()` - Margin-Niveau in Prozent
* `get_account_info()` - alle Kontodaten auf einmal

**Wesentlicher Unterschied:**
```python
# Kontostand: womit Sie begonnen haben + geschlossene Trades
balance = await sugar.get_balance()

# Equity: Kontostand + schwebender G/V (Realitätscheck)
equity = await sugar.get_equity()

# Die Differenz ist der G/V Ihrer offenen Positionen
floating = equity - balance
```

---

## Typische Fehler

### 1) Kontostand statt Equity für Margin-Prüfungen verwenden

```python
# FALSCH - der Kontostand spiegelt offene Positionen nicht wider
balance = await sugar.get_balance()
if balance < 1000:
    print("Geringe Mittel")  # Kann falsch sein!

# RICHTIG - die Equity zeigt den realen Kontowert
equity = await sugar.get_equity()
if equity < 1000:
    print("Geringe Mittel")  # Genaue Prüfung
```

### 2) Schwebende Verluste nicht berücksichtigen

```python
# FALSCH - nur der Kontostand wird geprüft
balance = await sugar.get_balance()
print(f"Ich habe ${balance:.2f}")  # Irreführend, wenn Positionen im Verlust sind

# RICHTIG - prüfen Sie die Equity für die reale Lage
equity = await sugar.get_equity()
print(f"Realer Wert: ${equity:.2f}")  # Zeigt die wahre Situation
```

---

## Profi-Tipps

1. **Die Equity ist die Realität** - verwenden Sie stets die Equity für den aktuellen Kontowert

2. **Formel für das Margin-Niveau** - (Equity / Margin) * 100

3. **Stop-out beobachten** - Broker schließen Positionen, wenn das Margin-Niveau unter einen Schwellenwert fällt (typischerweise 20-50%)

4. **Verwenden Sie get_account_info()** - Equity, Kontostand und Margin auf einmal abrufen

5. **Equity-Änderungen verfolgen** - überwachen Sie die Equity im Zeitverlauf, um die Performance zu messen

---

## 📚 Siehe auch

- [get_balance](get_balance.md) - Aktuellen Kontostand abrufen
- [get_floating_profit](get_floating_profit.md) - Aktuellen schwebenden Gewinn/Verlust abrufen
- [get_margin_level](get_margin_level.md) - Margin-Niveau in Prozent abrufen
