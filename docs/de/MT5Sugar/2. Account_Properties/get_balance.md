# Get Account Balance (`get_balance`)

> **Sugar-Methode:** Gibt den aktuellen Kontostand in einer Zeile zurück.

**API-Informationen:**

* **Method:** `sugar.get_balance()`
* **Returns:** Aktueller Kontostand als `float`
* **Layer:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_balance(self) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| *Keine* | - | Keine Parameter erforderlich |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `balance` | `float` | Aktueller Kontostand |

---

## 🏛️ Grundlagen

* **Was es ist:** Ruft Ihren Kontostand ab - das Geld, das Sie vor Berücksichtigung offener Positionen haben.
* **Warum Sie es brauchen:** Verfügbares Guthaben prüfen, Risikobeträge berechnen, vor dem Handel validieren.
* **Plausibilitätsprüfung:** Balance <= Equity (die Equity enthält den schwebenden G/V).

---

## ⚡ Unter der Haube

Diese Methode zeigt die dreischichtige Architektur in Aktion:

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Was passiert:**

1. **Sugar Layer:** Einfache async-Methode ohne Parameter
2. **Service Layer:** Ruft `account_summary()` auf und extrahiert das Feld `balance` aus der AccountSummary-dataclass
3. **Account Layer:** Macht den gRPC-Aufruf an das MT5-Terminal, gibt ein protobuf-Data-Objekt zurück
4. **Result:** Sauberer float-Wert, bereit zur Verwendung

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Wann verwenden

**Vor dem Handel** - prüfen, ob Sie genug Guthaben haben

**Risikoberechnung** - Positionsgröße basierend auf dem Kontostand berechnen

**Überwachung** - den Kontowert verfolgen

**Berichterstattung** - Kontoberichte erstellen

**Validierung** - ausreichendes Guthaben für den Handel sicherstellen

---

## 🔗 Anwendungsbeispiele

### 1) Einfache Verwendung

```python
balance = await sugar.get_balance()
print(f"Kontostand: ${balance:.2f}")
# Ausgabe: Balance: $10000.00
```

---

### 2) Vor dem Handel prüfen

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Unzureichender Kontostand für den Handel")
    return

print("Kontostand ausreichend - fahre mit Trade fort")
```

---

### 3) Risikobetrag berechnen

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Kontostand:     ${balance:.2f}")
print(f"Risiko (2%):   ${risk_amount:.2f}")

# Besser: verwenden Sie calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot-Größe:    {lot_size:.2f}")
```

---

## Zugehörige Methoden

**Weitere Kontostands-Methoden:**

* `get_equity()` - Kontostand + schwebender G/V
* `get_margin()` - verwendete Margin
* `get_free_margin()` - verfügbare Margin für den Handel
* `get_floating_profit()` - aktueller schwebender Gewinn/Verlust
* `get_account_info()` - alle Kontodaten auf einmal abrufen

**Empfohlenes Muster:**

```python
# Statt get_balance, get_equity usw. separat aufzurufen:
account_info = await sugar.get_account_info()
# Jetzt haben Sie: balance, equity, margin, free_margin, profit usw.
```

---

## Typische Fehler

### 1) Verwechslung von Kontostand und Equity

```python
# FALSCH - Kontostand verwendet, wenn Equity benötigt wird
balance = await sugar.get_balance()  # Berücksichtigt keine offenen Positionen!

# RICHTIG - verwenden Sie die Equity für den gesamten Kontowert
equity = await sugar.get_equity()  # Enthält den schwebenden G/V
```

### 2) await nicht verwenden

```python
# FALSCH - await vergessen
balance = sugar.get_balance()  # Gibt eine Coroutine zurück, kein float!

# RICHTIG - async-Methoden immer awaiten
balance = await sugar.get_balance()
```

---

## Profi-Tipps

1. **Verwenden Sie get_account_info()** - effizienter als der Aufruf mehrerer Methoden

2. **Kontostand für die Risikoberechnung** - verwenden Sie den Kontostand (nicht die Equity) zur Positionsgrößenbestimmung

3. **Vor dem Handel prüfen** - stellen Sie stets einen ausreichenden Kontostand sicher

4. **Änderungen verfolgen** - überwachen Sie den Kontostand, um die Performance zu messen

5. **Die Equity ist die Realität** - der Kontostand ist historisch, die Equity ist aktuell

---

## 📚 Siehe auch

- [get_equity](get_equity.md) - Equity abrufen (Kontostand + schwebender G/V)
- [get_account_info](get_account_info.md) - Alle Kontodaten auf einmal abrufen
