# Get Free Margin (`get_free_margin`)

> **Sugar-Methode:** Gibt die für neue Positionen verfügbare Margin in einer Zeile zurück.

**API-Informationen:**

* **Method:** `sugar.get_free_margin()`
* **Returns:** Freie Margin als `float`
* **Layer:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| *Keine* | - | Keine Parameter erforderlich |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `free_margin` | `float` | Verfügbare Margin für den Handel |

---

## 🏛️ Grundlagen

* **Was es ist:** Equity minus verwendete Margin - das für die Eröffnung neuer Positionen verfügbare Guthaben.
* **Warum Sie es brauchen:** Sicherstellen, dass Sie vor dem Eröffnen von Trades genügend Margin haben.
* **Formel:** Free Margin = Equity - Used Margin

---

## ⚡ Unter der Haube

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Was passiert:**

1. **Sugar Layer:** Ruft den Service mit der Konstante ACCOUNT_MARGIN_FREE auf
2. **Service Layer:** Fordert eine bestimmte Eigenschaft vom Konto an
3. **Account Layer:** gRPC-Aufruf mit dem Eigenschafts-Enum
4. **Result:** Von MT5 berechnete verfügbare Margin

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Wann verwenden

**Vor dem Handel** - stets vor der Eröffnung neuer Positionen prüfen

**Positionsgrößenbestimmung** - das maximal sichere Volumen berechnen

**Risikomanagement** - einen ausreichenden Margin-Puffer sicherstellen

**Mehrere Orders** - die Margin für geplante Trades prüfen

**Fehlschläge verhindern** - "not enough money"-Fehler vermeiden

---

## 🔗 Anwendungsbeispiele

### 1) Vor dem Eröffnen einer Position prüfen

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Unzureichende Margin zum Handeln")
    return

# Sicher fortzufahren
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Maximale Positionsgröße berechnen

```python
free_margin = await sugar.get_free_margin()
# Annahme: 1 Lot benötigt ~1000 Margin
max_lots = free_margin / 1000

print(f"Freie Margin:  ${free_margin:.2f}")
print(f"Max. Lots:     {max_lots:.2f}")

# Besser: verwenden Sie calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Margin-Funktionsfähigkeit überwachen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Genutzte Margin:  ${margin:.2f}")
print(f"Freie Margin:  ${free_margin:.2f}")
print(f"Margin-Level: {margin_level:.0f}%")

if free_margin < 500:
    print("WARNUNG: Niedrige freie Margin!")
```

---

## Zugehörige Methoden

**Margin-bezogene Methoden:**

* `get_margin()` - aktuell verwendete Margin
* `get_equity()` - gesamter Kontowert
* `get_margin_level()` - Margin-Niveau in Prozent
* `calculate_required_margin()` - Margin für einen geplanten Trade berechnen
* `can_open_position()` - prüfen, ob ein Trade möglich ist

**Muster zur Margin-Prüfung:**
```python
# Manuelle Prüfung
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Sicher zu handeln
    pass

# Oder verwenden Sie den Helfer
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Typische Fehler

### 1) Margin vor dem Handel nicht prüfen

```python
# FALSCH - Handel ohne Margin-Prüfung
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kann fehlschlagen!

# RICHTIG - zuerst die freie Margin überprüfen
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Grobe Schätzung
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Veralteten Margin-Wert verwenden

```python
# FALSCH - einmal prüfen und wiederverwenden
free_margin = await sugar.get_free_margin()
# ... später ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Die Margin könnte sich geändert haben!

# RICHTIG - vor jedem Trade prüfen
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Profi-Tipps

1. **Stets prüfen** - handeln Sie niemals ohne Überprüfung der freien Margin

2. **Verwenden Sie calculate_required_margin()** - genauer als grobe Schätzungen

3. **Puffer behalten** - nutzen Sie nicht 100% der freien Margin (lassen Sie 20-30% Sicherheit)

4. **Die Margin ändert sich** - die freie Margin aktualisiert sich mit jedem Kurs-Tick

5. **Verwenden Sie can_open_position()** - kombiniert die Margin-Prüfung mit anderen Prüfungen

---

## 📚 Siehe auch

- [get_margin](get_margin.md) - Verwendete Margin abrufen
- [get_margin_level](get_margin_level.md) - Margin-Niveau in Prozent abrufen
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Erforderliche Margin für einen Trade berechnen
