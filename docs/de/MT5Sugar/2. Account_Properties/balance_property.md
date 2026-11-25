# Balance Property (`balance`)

> **Async Property:** Alternative Syntax für `get_balance()`.

**API-Informationen:**

* **Property:** `await sugar.balance`
* **Returns:** Aktueller Kontostand als `float`
* **Layer:** HIGH (MT5Sugar)

---

## Property-Signatur

```python
@property
async def balance(self) -> float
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

* **Was es ist:** Python-Property-Syntax zum Abrufen des Kontostands.
* **Warum verwenden:** Sauberere, pythonischere Syntax als `get_balance()`.
* **Unterschied:** `await sugar.balance` gegenüber `await sugar.get_balance()` - beide sind identisch.

---

## ⚡ Unter der Haube

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Was passiert:**

1. **Property:** Leitet an die Methode `get_balance()` weiter
2. **Dieselbe Kette:** Identisch mit dem direkten Aufruf von `get_balance()`

**Zugehörige Dateien:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Wann verwenden

**Sauberere Syntax** - wenn Sie den Property-Stil bevorzugen

**Schneller Zugriff** - kürzerer Code für Kontostandsprüfungen

**Pythonischer Code** - natürlichere Python-Syntax

---

## 🔗 Anwendungsbeispiele

### 1) Property- gegenüber Methoden-Syntax

```python
# Property verwenden (sauberer)
balance = await sugar.balance
print(f"Kontostand: ${balance:.2f}")

# Methode verwenden (traditionell)
balance = await sugar.get_balance()
print(f"Kontostand: ${balance:.2f}")

# Beide sind IDENTISCH
```

---

### 2) Verwendung in Ausdrücken

```python
# Property-Syntax sieht sauberer aus
if await sugar.balance < 1000:
    print("Niedriger Kontostand")

# gegenüber der Methoden-Syntax
if await sugar.get_balance() < 1000:
    print("Niedriger Kontostand")
```

---

### 3) Mehrere Properties zusammen

```python
# Sehr sauber mit Properties
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Kontostand: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Gewinn:  ${profit:+.2f}")
```

---

## Zugehörige Properties

**Weitere async Properties:**

* `equity` - Aktuelle Equity
* `margin` - Verwendete Margin
* `free_margin` - Freie Margin
* `margin_level` - Margin-Niveau %
* `profit` - Schwebender Gewinn/Verlust

**Äquivalente Methoden:**

* `get_balance()` - Gleiches Ergebnis, andere Syntax
* `get_account_info()` - Alle Kontodaten auf einmal abrufen

---

## Typische Fehler

### 1) await vergessen

```python
# FALSCH - fehlendes await
balance = sugar.balance  # Gibt eine Coroutine zurück!

# RICHTIG - Properties immer awaiten
balance = await sugar.balance
```

### 2) Versuch, die Property zu setzen

```python
# FALSCH - Properties sind schreibgeschützt
sugar.balance = 10000  # Nicht erlaubt!

# Properties dienen nur zum LESEN
balance = await sugar.balance  # Richtig
```

---

## Profi-Tipps

1. **Wählen Sie Ihren Stil** - Properties gegenüber Methoden - beide funktionieren identisch

2. **Weiterhin async** - Properties müssen genau wie Methoden geawaitet werden

3. **Schreibgeschützt** - Werte können nicht über Properties gesetzt werden

4. **IDE-Unterstützung** - Properties erscheinen in der Autovervollständigung

5. **Verwenden Sie get_account_info()** - effizienter für mehrere Werte

---

## 📚 Siehe auch

- [get_balance](get_balance.md) - Zugriff auf den Kontostand im Methoden-Stil
- [get_equity](get_equity.md) - Equity abrufen (Kontostand + schwebender G/V)
