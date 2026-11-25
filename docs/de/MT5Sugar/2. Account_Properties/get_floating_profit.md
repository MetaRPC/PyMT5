# Get Floating Profit (`get_floating_profit`)

> **Sugar-Methode:** Gibt den gesamten unrealisierten G/V aus allen offenen Positionen zurück.

**API-Informationen:**

* **Method:** `sugar.get_floating_profit()`
* **Returns:** Schwebender Gewinn/Verlust als `float`
* **Layer:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| *Keine* | - | Keine Parameter erforderlich |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `profit` | `float` | Gesamter schwebender Gewinn (positiv) oder Verlust (negativ) |

---

## 🏛️ Grundlagen

* **Was es ist:** Summe des unrealisierten Gewinns/Verlusts aus allen offenen Positionen.
* **Warum Sie es brauchen:** Die Performance in Echtzeit verfolgen, ohne Positionen zu schließen.
* **Formel:** Floating P/L = Equity - Balance

---

## ⚡ Unter der Haube

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Was passiert:**

1. **Sugar Layer:** Ruft den Service mit der Konstante ACCOUNT_PROFIT auf
2. **Service Layer:** Fordert die Eigenschaft profit vom Konto an
3. **Account Layer:** gRPC-Aufruf an das Terminal
4. **Result:** Summe des G/V aller offenen Positionen, aktualisiert mit jedem Tick

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Wann verwenden

**Performance-Verfolgung** - Gewinne ohne Schließen überwachen

**Risikomanagement** - prüfen, ob Verluste die Limits überschreiten

**Take-Profit-Entscheidungen** - entscheiden, wann profitable Positionen geschlossen werden

**Stop-Loss-Überwachung** - verfolgen, ob die Verluste akzeptabel sind

**Dashboard-Anzeige** - den G/V des Kontos in Echtzeit anzeigen

---

## 🔗 Anwendungsbeispiele

### 1) Einfache Prüfung des schwebenden G/V

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Gewinn: +${profit:.2f}")
else:
    print(f"Verlust: ${profit:.2f}")

# Ausgabe: Profit: +$125.50
```

---

### 2) Performance gegenüber dem Kontostand verfolgen

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Prüfung: equity sollte balance + floating_pl entsprechen
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Anfangs-Kontostand: ${balance:.2f}")
print(f"Schwebender P/L:     ${floating_pl:+.2f}")
print(f"Aktuelle Equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Rendite:           {profit_percent:+.2f}%")
```

---

### 3) Risikomanagement - schließen bei Überschreitung des Verlustlimits

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Kontostand:      ${balance:.2f}")
print(f"Schwebender P/L: ${floating_pl:+.2f}")
print(f"Max. Verlust:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Verlustlimit überschritten - schließe alle Positionen")
    await sugar.close_all_positions()
```

---

## Zugehörige Methoden

**Methoden zur G/V-Verfolgung:**

* `get_balance()` - Startkapital + geschlossene Trades
* `get_equity()` - Kontostand + schwebender G/V
* `get_total_profit()` - Alias für get_floating_profit()
* `get_profit_by_symbol()` - G/V für ein bestimmtes Symbol
* `get_profit()` - historischer Gewinn für einen Zeitraum

**G/V-Beziehungen:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Diese sind äquivalent:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Typische Fehler

### 1) Verwechslung von schwebendem und realisiertem Gewinn

```python
# FALSCH - der schwebende Gewinn ist NICHT realisiert
floating_pl = await sugar.get_floating_profit()
print(f"Ich habe ${floating_pl:.2f} erzielt")  # Noch nicht!

# RICHTIG - nur wenn die Positionen geschlossen sind
balance_before = await sugar.get_balance()
# ... Positionen schließen ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realisierter Gewinn: ${realized_profit:.2f}")
```

### 2) Negative Werte nicht behandeln

```python
# FALSCH - annehmen, dass der Gewinn immer positiv ist
profit = await sugar.get_floating_profit()
print(f"Gewinn: ${profit:.2f}")  # Verwirrend, wenn negativ!

# RICHTIG - das Vorzeichen explizit anzeigen
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Gewinn: +${profit:.2f}")
else:
    print(f"Verlust: ${profit:.2f}")
```

---

## Profi-Tipps

1. **Aktualisiert in Echtzeit** - der schwebende G/V ändert sich mit jedem Kurs-Tick

2. **Bis zum Schließen nicht realisiert** - der schwebende Gewinn kann vor dem Schließen verschwinden

3. **Zur Überwachung verwenden** - verfolgen Sie ihn, verlassen Sie sich bei Entscheidungen aber nicht darauf

4. **Equity-Formel** - Equity = Balance + Floating P/L (immer)

5. **Symbolspezifische Verfolgung** - verwenden Sie `get_profit_by_symbol()` für einzelne Symbole

---

## 📚 Siehe auch

- [get_equity](get_equity.md) - Equity abrufen (Kontostand + schwebender G/V)
- [get_balance](get_balance.md) - Aktuellen Kontostand abrufen
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Gewinn für ein bestimmtes Symbol abrufen
