# Nur den Take Profit einer Position ändern (`modify_position_tp`)

> **Sugar-Methode:** Komfortmethode, um nur den Take Profit einer Position zu ändern.

**API-Informationen:**

* **Methode:** `sugar.modify_position_tp(ticket, tp)`
* **Gibt zurück:** `True` bei erfolgreicher Änderung, andernfalls `False`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer der Position |
| `tp` | `float` | Ja | - | Neuer Take-Profit-Preis |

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

- Ändert nur den Take-Profit-Preis
- Lässt den Stop Loss unverändert
- Komfort-Wrapper um `modify_position_sltp()`
- Saubere Syntax für Änderungen, die nur den TP betreffen

**Wichtige Verhaltensweisen:**

- Der Stop Loss bleibt unverändert
- Das minimale Stop-Level des Brokers muss eingehalten werden
- Der TP muss für die Positionsrichtung gültig sein
- Ruft intern `modify_position_sltp(ticket, sl=None, tp=tp)` auf

---

## ⚡ Unter der Haube

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar ruft modify_position_sltp() mit dem tp-Parameter und sl=None auf
2. Die vollständige Kette finden Sie unter [modify_position_sltp](modify_position_sltp.md)
3. Der Stop-Loss-Wert wird aus der aktuellen Position übernommen

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## Wann zu verwenden

**Verwenden Sie `modify_position_tp()`, wenn:**

- Sie nur den Take Profit ändern müssen
- Sie das Gewinnziel erweitern
- Sie einer Position ohne TP einen TP hinzufügen
- Der Stop Loss unverändert bleiben soll

**Nicht verwenden, wenn:**

- Sie sowohl SL als auch TP ändern müssen (verwenden Sie `modify_position_sltp()`)
- Sie nur den SL ändern möchten (verwenden Sie `modify_position_sl()`)

---

## 🔗 Beispiele

### Beispiel 1: TP zu einer Position hinzufügen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position ohne TP eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Zunächst kein TP
    )

    print(f"Position eröffnet: #{ticket} nur mit SL")

    # Später den Take Profit hinzufügen
    entry = 1.0850
    tp_price = entry + 0.0100  # TP 100 Pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP hinzugefügt bei {tp_price}")

```

### Beispiel 2: Gewinnziel erweitern

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mit konservativem TP eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Konservatives 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Anfänglicher TP: {initial_tp} (50 pips)")

    # Wenn der Trend anhält, TP erweitern
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP auf 100 Pips erweitern
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP ausgeweitet auf {new_tp} (100 pips)")

```

### Beispiel 3: Dynamischer TP auf Basis der Volatilität

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # TP auf Basis der jüngsten Kursbewegung berechnen (vereinfacht)
    # Im realen Szenario ATR oder ein anderes Volatilitätsmaß verwenden
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP auf das 3-Fache des aktuellen Spreads setzen
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamischer TP gesetzt bei {tp_price}")
        print(f"TP-Abstand: {tp_distance:.5f}")

```

---

## Häufige Fallstricke

**Fallstrick 1: Vergessen, dass der SL unverändert bleibt**
```python
# Wenn die Position einen SL bei 1.0800 hatte, bleibt er bei 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# Der SL ist weiterhin 1.0800, nicht entfernt
```

**Lösung:** Um auch den SL zu ändern, verwenden Sie modify_position_sltp()
```python
# Beide ändern
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Fallstrick 2: Falsche TP-Richtung**
```python
# BUY-Position bei 1.0850
ticket = await sugar.buy_market()

# FEHLER: TP unter dem Einstiegskurs
await sugar.modify_position_tp(ticket, tp=1.0800)  # Falsche Richtung
```

**Lösung:** Merken Sie sich BUY: TP über dem Einstieg
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Richtig
```

**Fallstrick 3: TP zu nah gesetzt**
```python
# Der Broker verlangt einen Mindestabstand
bid = await sugar.get_bid()  # 1.0850

# FEHLER: TP nur 2 Pips entfernt (Broker-Minimum ist 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Gibt False zurück
```

**Lösung:** Das minimale Stop-Level des Brokers einhalten
```python
bid = await sugar.get_bid()

# Mindestens das Broker-Minimum verwenden (z. B. 10 Pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Profi-Tipps

**Tipp 1: TP durch Setzen auf 0 entfernen**
```python
# Take Profit entfernen (SL behalten)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Tipp 2: TP je nach Positionsgröße skalieren**
```python
# Größere Positionen = näherer TP (weniger Risiko)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Große Position: konservativer TP (50 Pips)
        tp = pos.price_open + 0.0050
    else:
        # Kleine Position: aggressiver TP (100 Pips)
        tp = pos.price_open + 0.0100

    # Für BUY-Positionen
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Tipp 3: Progressive TP-Anpassung**
```python
# TP erweitern, während die Position in den Gewinn läuft
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressive Ziele

for new_tp in tps:
    # Warten, bis sich der Kurs dem aktuellen TP nähert
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP ausgeweitet auf {new_tp}")
```

---

## 📚 Siehe auch

- [modify_position_sl](modify_position_sl.md) - Nur den Stop Loss ändern
- [modify_position_sltp](modify_position_sltp.md) - Sowohl SL als auch TP ändern
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Mit SL/TP eröffnen
- [close_position](close_position.md) - Position schließen
