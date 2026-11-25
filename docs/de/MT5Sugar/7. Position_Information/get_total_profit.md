# Gesamten schwebenden Gewinn abrufen (`get_total_profit`)

> **Sugar-Methode:** Gibt den gesamten nicht realisierten Gewinn/Verlust über alle offenen Positionen zurück.

**API-Informationen:**

* **Methode:** `sugar.get_total_profit()`
* **Gibt zurück:** Gesamter schwebender G/V als float
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Eingabeparameter

Keine

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `float` | Gesamter schwebender Gewinn/Verlust in Kontowährung (positiv = Gewinn, negativ = Verlust) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Summiert Gewinn/Verlust über alle offenen Positionen
- Gibt den gesamten nicht realisierten G/V zurück
- Gibt 0.0 zurück, falls keine Positionen vorliegen
- Wird in Kontowährung berechnet (USD, EUR usw.)

**Wichtige Verhaltensweisen:**

- Schließt ALLE offenen Positionen ein
- Positiv = Gesamtgewinn
- Negativ = Gesamtverlust
- Gibt 0.0 zurück, falls keine Positionen vorliegen (nicht None)
- Nur schwebender (nicht realisierter) G/V

---

## ⚡ Unter der Haube

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**Aufrufkette:**

1. Sugar ruft Service.get_opened_orders() auf
2. Sugar durchläuft position_infos
3. Summiert pos.profit für jede Position
4. Gibt die Gesamtsumme zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wann zu verwenden

**Verwenden Sie `get_total_profit()`, wenn:**

- Sie die Gesamtperformance des Kontos überwachen
- Risikomanagement (alles schließen, wenn der Verlust zu hoch ist)
- Verfolgung des täglichen Gewinns/Verlusts
- Kontoweite G/V-Limits

**Nicht verwenden, wenn:**

- Sie den Gewinn für ein bestimmtes Symbol benötigen (verwenden Sie `get_profit_by_symbol()`)
- Sie den realisierten Gewinn benötigen (verwenden Sie die History-Methoden)
- Sie die Eigenschaft für den schwebenden Gewinn benötigen (verwenden Sie `get_floating_profit()`)

---

## 🔗 Beispiele

### Beispiel 1: Einfache G/V-Prüfung

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Gesamtgewinn abrufen
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Gesamtgewinn: ${total:.2f}")
    elif total < 0:
        print(f"Gesamtverlust: ${abs(total):.2f}")
    else:
        print("Breakeven oder keine Positionen")
```

### Beispiel 2: Stop Loss für alle Positionen

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Alles schließen, wenn der Verlust $100 übersteigt

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Aktueller P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Max. Verlust erreicht (${total_profit:.2f}), schließe alle Positionen")
            closed = await sugar.close_all_positions()
            print(f"{closed} Positionen geschlossen")
            break

        await asyncio.sleep(5)
```

### Beispiel 3: Gewinnziel

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Mehrere Positionen eröffnen
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Überwache auf ${target_profit} Gesamtgewinn...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Ziel erreicht: ${total:.2f}")

            # Alles schließen und Gewinn sichern
            await sugar.close_all_positions()
            break

        print(f"Aktuell: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Häufige Fallstricke

**Fallstrick 1: Verwechslung mit der Eigenschaft floating_profit**
```python
# Beide tun dasselbe, aber mit unterschiedlicher Syntax
total1 = await sugar.get_total_profit()      # Methode
total2 = await sugar.get_floating_profit()   # Ebenfalls Methode (Account_Properties)

# Verwenden Sie get_floating_profit() aus der Gruppe Account_Properties
```

**Fallstrick 2: None statt 0 erwarten**
```python
# Gibt 0.0 zurück, wenn keine Positionen vorliegen, nicht None
profit = await sugar.get_total_profit()

if profit:  # 0.0 ist falsy, aber gültig
    print("Gewinn/Verlust vorhanden")
```

**Lösung:** Vergleichen Sie explizit
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Kein P&L oder keine Positionen")
```

**Fallstrick 3: Verwendung für den realisierten Gewinn**
```python
# FEHLER: get_total_profit() zeigt nur OFFENE Positionen
# Der Gewinn geschlossener Positionen ist nicht enthalten
profit = await sugar.get_total_profit()
# Dies ist nur schwebender (nicht realisierter) Gewinn
```

**Lösung:** Verwenden Sie die History-Methoden für den realisierten Gewinn
```python
# Schwebender Gewinn (offene Positionen)
floating = await sugar.get_total_profit()

# Realisierter Gewinn (heute geschlossen)
# realized = await sugar.get_profit_today()

print(f"Schwebend: ${floating:.2f}")
# print(f"Realisiert: ${realized:.2f}")
```

---

## Profi-Tipps

**Tipp 1: Gewinnprozentsatz berechnen**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Schwebender P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Tipp 2: Mit der verwendeten Margin vergleichen**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Rendite auf Margin: {return_on_margin:+.2f}%")
```

**Tipp 3: Gewinnänderungen protokollieren**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # protokollieren, wenn Änderung >= $1
            print(f"P&L geändert: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Siehe auch

- [get_profit_by_symbol](get_profit_by_symbol.md) - Gewinn für ein bestimmtes Symbol
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Dasselbe wie get_total_profit
- [get_open_positions](get_open_positions.md) - Alle Positionen abrufen
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alle schließen
