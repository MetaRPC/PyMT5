# Nur den Stop Loss einer Position ändern (`modify_position_sl`)

> **Sugar-Methode:** Komfortmethode, um nur den Stop Loss einer Position zu ändern.

**API-Informationen:**

* **Methode:** `sugar.modify_position_sl(ticket, sl)`
* **Gibt zurück:** `True` bei erfolgreicher Änderung, andernfalls `False`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer der Position |
| `sl` | `float` | Ja | - | Neuer Stop-Loss-Preis |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `bool` | `True` bei erfolgreicher Änderung (return_code == 10009), andernfalls `False` |

**Raises:**
- `ValueError`, wenn keine Position mit dem angegebenen Ticket gefunden wird

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ändert nur den Stop-Loss-Preis
- Lässt den Take Profit unverändert
- Komfort-Wrapper um `modify_position_sltp()`
- Saubere Syntax für Änderungen, die nur den SL betreffen

**Wichtige Verhaltensweisen:**

- Der Take Profit bleibt unverändert
- Das minimale Stop-Level des Brokers muss eingehalten werden
- Der SL muss für die Positionsrichtung gültig sein
- Ruft intern `modify_position_sltp(ticket, sl=sl, tp=None)` auf

---

## ⚡ Unter der Haube

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar ruft modify_position_sltp() mit dem sl-Parameter und tp=None auf
2. Die vollständige Kette finden Sie unter [modify_position_sltp](modify_position_sltp.md)
3. Der Take-Profit-Wert wird aus der aktuellen Position übernommen

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## Wann zu verwenden

**Verwenden Sie `modify_position_sl()`, wenn:**

- Sie nur den Stop Loss ändern müssen
- Sie Trailing Stops umsetzen
- Sie den SL auf Breakeven setzen
- Der Take Profit unverändert bleiben soll

**Nicht verwenden, wenn:**

- Sie sowohl SL als auch TP ändern müssen (verwenden Sie `modify_position_sltp()`)
- Sie nur den TP ändern möchten (verwenden Sie `modify_position_tp()`)

---

## 🔗 Beispiele

### Beispiel 1: SL auf Breakeven setzen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position bei 1.0850 eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Auf 30 Pips Gewinn warten
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL auf Breakeven setzen (TP bleibt beim ursprünglichen Ziel)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL auf Breakeven verschoben: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Beispiel 2: Stop Loss nachziehen

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mit 50 Pips SL eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 Pips

    print(f"Anfänglicher SL: {initial_sl}")

    # Nach einiger Zeit auf 30 Pips verengen
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 Pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL verengt auf: {new_sl}")

```

### Beispiel 3: Einfacher Trailing Stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position eröffnen
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 Pips

    current_sl = entry - 0.0050  # Anfänglicher SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Den Stop nachziehen
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL nur nach oben verschieben
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL nachgezogen auf: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Häufige Fallstricke

**Fallstrick 1: Vergessen, dass der TP unverändert bleibt**
```python
# Wenn die Position einen TP bei 1.0950 hatte, bleibt er bei 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# Der TP ist weiterhin 1.0950, nicht entfernt
```

**Lösung:** Um auch den TP zu ändern, verwenden Sie modify_position_sltp()
```python
# Beide ändern
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Fallstrick 2: Falsche SL-Richtung**
```python
# BUY-Position bei 1.0850
ticket = await sugar.buy_market()

# FEHLER: SL über dem Einstiegskurs
await sugar.modify_position_sl(ticket, sl=1.0900)  # Falsche Richtung
```

**Lösung:** Merken Sie sich BUY: SL unter dem Einstieg
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Richtig
```

**Fallstrick 3: Rückgabewert nicht prüfen**
```python
# Die Änderung kann fehlschlagen (Broker-Limits usw.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# Der SL wurde möglicherweise nicht geändert, wenn es fehlschlug
```

**Lösung:** Rückgabewert prüfen
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL-Änderung fehlgeschlagen")
```

---

## Profi-Tipps

**Tipp 1: SL durch Setzen auf 0 entfernen**
```python
# Stop Loss entfernen (TP behalten)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Tipp 2: SL für alle Positionen im Batch ändern**
```python
# Alle Positionen auf Breakeven setzen
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # SL auf den Einstiegskurs setzen
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Position #{pos.ticket} auf Breakeven verschoben")
```

**Tipp 3: Schrittweises Nachziehen des SL**
```python
# Den SL schrittweise nachziehen, während sich der Kurs bewegt
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressiv enger

for new_sl in stops:
    # Warten, bis der Kurs einen engeren SL rechtfertigt
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL verengt auf {new_sl}")
```

---

## 📚 Siehe auch

- [modify_position_tp](modify_position_tp.md) - Nur den Take Profit ändern
- [modify_position_sltp](modify_position_sltp.md) - Sowohl SL als auch TP ändern
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Mit SL/TP eröffnen
- [close_position](close_position.md) - Position schließen
