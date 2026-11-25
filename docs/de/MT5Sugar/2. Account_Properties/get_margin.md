# Get Used Margin (`get_margin`)

> **Sugar-Methode:** Gibt die aktuell verwendete Margin (gebundenes Guthaben) in einer Zeile zurück.

**API-Informationen:**

* **Method:** `sugar.get_margin()`
* **Returns:** Verwendete Margin als `float`
* **Layer:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_margin(self) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| *Keine* | - | Keine Parameter erforderlich |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `margin` | `float` | Aktuell verwendete Margin |

---

## 🏛️ Grundlagen

* **Was es ist:** Summe der durch alle Ihre offenen Positionen gebundenen Margin.
* **Warum Sie es brauchen:** Verfügbare Margin vor der Eröffnung neuer Trades prüfen, Margin-Niveau berechnen.
* **Formel:** Gesamte Margin, die zum Halten der aktuellen offenen Positionen erforderlich ist.

---

## ⚡ Unter der Haube

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Was passiert:**

1. **Sugar Layer:** Ruft den Service mit der Konstante ACCOUNT_MARGIN auf
2. **Service Layer:** Ruft das Konto mit der property_id für die Margin auf
3. **Account Layer:** gRPC-Aufruf mit dem spezifischen Eigenschafts-Enum
4. **Result:** Verwendete Margin als float

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Wann verwenden

**Vor dem Handel** - prüfen, ob freie Margin für neue Positionen vorhanden ist

**Risikomanagement** - die Margin-Nutzung im Verhältnis zur Kontogröße überwachen

**Berechnung des Margin-Niveaus** - (Equity / Margin) * 100 berechnen

**Positionsgrößenbestimmung** - sicherstellen, dass Sie die Margin-Limits nicht überschreiten

**Mehrere Positionen** - die gesamte Margin-Bindung verfolgen

---

## 🔗 Anwendungsbeispiele

### 1) Einfache Verwendung

```python
margin = await sugar.get_margin()
print(f"Genutzte Margin: ${margin:.2f}")
# Ausgabe: Used Margin: $500.00
```

---

### 2) Verfügbare Margin vor dem Handel prüfen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Genutzte Margin:   ${margin:.2f}")
print(f"Freie Margin:   ${free_margin:.2f}")

if free_margin < 100:
    print("Nicht genügend freie Margin zum Handeln")
```

---

### 3) Margin-Niveau berechnen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Margin-Level: {margin_level:.2f}%")

    if margin_level < 200:
        print("WARNUNG: Niedriger Margin-Level")
    elif margin_level < 100:
        print("GEFAHR: Stop-out-Risiko!")
else:
    print("Keine offenen Positionen")
```

---

## Zugehörige Methoden

**Margin-bezogene Methoden:**

* `get_free_margin()` - verfügbare Margin für den Handel
* `get_margin_level()` - Margin-Niveau in Prozent
* `get_equity()` - aktueller Kontowert
* `calculate_required_margin()` - Margin für einen geplanten Trade berechnen
* `get_account_info()` - alle Kontodaten einschließlich der Margin

**Margin-Berechnung:**

```python
# Manuelle Berechnung
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Oder verwenden Sie die dedizierten Methoden
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Typische Fehler

### 1) Verwechslung von Margin und Kontostand

```python
# FALSCH - die Margin ist nicht der Kontostand
margin = await sugar.get_margin()
print(f"Ich habe ${margin:.2f}")  # Dies ist gebunden, nicht verfügbar!

# RICHTIG - verwenden Sie den Kontostand oder die Equity
balance = await sugar.get_balance()
print(f"Kontostand: ${balance:.2f}")
```

### 2) Margin vor dem Handel nicht prüfen

```python
# FALSCH - einen Trade ohne Margin-Prüfung eröffnen
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kann fehlschlagen!

# RICHTIG - zuerst die freie Margin überprüfen
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Unzureichende Margin")
```

---

## Profi-Tipps

1. **Null Margin = keine Positionen** - die Margin beträgt 0, wenn Sie keine offenen Positionen haben

2. **Die Margin steigt mit dem Hebel** - niedrigerer Hebel = mehr erforderliche Margin

3. **Das Margin-Niveau beobachten** - halten Sie das Margin-Niveau zur Sicherheit über 200%

4. **Verwenden Sie get_free_margin()** - einfacher als die Berechnung equity - margin

5. **Vor dem Handel berechnen** - verwenden Sie `calculate_required_margin()` zur Planung von Trades

---

## 📚 Siehe auch

- [get_free_margin](get_free_margin.md) - Verfügbare Margin für den Handel abrufen
- [get_margin_level](get_margin_level.md) - Margin-Niveau in Prozent abrufen
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Erforderliche Margin für einen Trade berechnen
