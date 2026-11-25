# SL/TP einer Position ändern (`modify_position_sltp`)

> **Sugar-Methode:** Ändert Stop Loss und/oder Take Profit einer offenen Position.

**API-Informationen:**

* **Methode:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Gibt zurück:** `True` bei erfolgreicher Änderung, andernfalls `False`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer der Position |
| `sl` | `Optional[float]` | Nein | `None` | Neuer Stop-Loss-Preis (None, um den aktuellen beizubehalten) |
| `tp` | `Optional[float]` | Nein | `None` | Neuer Take-Profit-Preis (None, um den aktuellen beizubehalten) |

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

- Ruft die aktuelle Position per Ticket ab
- Ändert Stop Loss und/oder Take Profit
- Behält unveränderte Werte bei
- Validiert die Änderung mit dem Terminal

**Wichtige Verhaltensweisen:**

- Übergeben Sie `None`, um den aktuellen SL oder TP unverändert zu lassen
- Das minimale Stop-Level des Brokers muss eingehalten werden
- SL/TP müssen für die Positionsrichtung gültig sein
- Gibt False zurück, wenn die Änderung fehlschlug

---

## ⚡ Unter der Haube

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar ruft alle Positionen über Service.get_opened_orders() ab
2. Sugar sucht die Position mit dem passenden Ticket
3. Wird sie nicht gefunden, wird ValueError ausgelöst
4. Sugar behält die aktuellen SL/TP bei, wenn die neuen Werte None sind
5. Sugar erstellt einen OrderModifyRequest mit dem Ticket und den neuen SL/TP
6. Sugar ruft Service.modify_order() auf
7. Service leitet an Account.order_modify() weiter
8. Gibt True zurück, wenn returned_code == 10009, andernfalls False

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Wann zu verwenden

**Verwenden Sie `modify_position_sltp()`, wenn:**

- Sie den Stop Loss anpassen, nachdem die Position in den Gewinn gelaufen ist
- Sie nach dem Eröffnen der Position einen Take Profit setzen
- Sie Trailing-Stop-Strategien umsetzen
- Sie Anpassungen beim Risikomanagement vornehmen

**Nicht verwenden, wenn:**

- Sie nur den SL ändern möchten (verwenden Sie zur Klarheit `modify_position_sl()`)
- Sie nur den TP ändern möchten (verwenden Sie zur Klarheit `modify_position_tp()`)
- Die Position bereits geschlossen ist

---

## 🔗 Beispiele

### Beispiel 1: SL/TP zu einer bestehenden Position hinzufügen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position ohne SL/TP eröffnen
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position eröffnet: #{ticket}")

    # SL/TP nach dem Eröffnen hinzufügen
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss bei 1.0800
        tp=1.0950   # Take Profit bei 1.0950
    )

    if success:
        print("SL/TP erfolgreich hinzugefügt")
    else:
        print("SL/TP konnte nicht hinzugefügt werden")

```

### Beispiel 2: Stop Loss auf Breakeven setzen

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY-Position bei 1.0850 eröffnen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Anfänglicher SL 50 Pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Position überwachen
    while True:
        current_price = await sugar.get_bid()

        # SL bei 30 Pips Gewinn auf Breakeven setzen
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # SL auf den Einstieg setzen (Breakeven)
                tp=None          # TP unverändert lassen
            )

            if success:
                print("Stop Loss auf Breakeven verschoben")
                break

        await asyncio.sleep(5)

```

### Beispiel 3: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY-Position eröffnen
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 Pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Anfänglicher SL 50 Pips

    # Anfänglichen SL setzen
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Den Stop nachziehen
    while True:
        current_price = await sugar.get_bid()

        # Besten Kurs aktualisieren
        if current_price > best_price:
            best_price = current_price

            # Neuen SL berechnen
            new_sl = best_price - trailing_distance

            # SL nur nach oben verschieben, niemals nach unten
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL nachgezogen auf {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Häufige Fallstricke

**Fallstrick 1: Falsche SL/TP-Richtung**
```python
# BUY-Position bei 1.0850 eröffnet
ticket = await sugar.buy_market()

# FEHLER: SL über dem Einstieg, TP unter dem Einstieg (verkehrt herum!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # FALSCH: SL über dem Einstieg
    tp=1.0800   # FALSCH: TP unter dem Einstieg
)
# Die Änderung schlägt wahrscheinlich fehl
```

**Lösung:** Merken Sie sich BUY: SL darunter, TP darüber
```python
# BUY-Position bei 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Richtig: SL unter dem Einstieg
    tp=1.0950   # Richtig: TP über dem Einstieg
)
```

**Fallstrick 2: Den Fall einer nicht gefundenen Position nicht behandeln**
```python
# Position bereits geschlossen oder ungültiges Ticket
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Lösung:** Zuerst prüfen, ob die Position existiert
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Position {ticket} nicht gefunden")
```

**Fallstrick 3: SL/TP zu nah am aktuellen Kurs**
```python
# Der Broker verlangt ein minimales Stop-Level von 10 Pips
bid = await sugar.get_bid()  # 1.0850

# FEHLER: SL nur 2 Pips entfernt (Broker-Minimum ist 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Zu nah!
)
# Gibt False zurück
```

**Lösung:** Das minimale Stop-Level des Brokers einhalten
```python
bid = await sugar.get_bid()

# Mindestens das Broker-Minimum verwenden (z. B. 10 Pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 Pips entfernt
)
```

---

## Profi-Tipps

**Tipp 1: Nur ändern, was Sie benötigen**
```python
# Nur SL ändern, TP unverändert lassen
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Nur TP ändern, SL unverändert lassen
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Beide ändern
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Tipp 2: SL/TP durch Setzen auf 0 entfernen**
```python
# Stop Loss und Take Profit entfernen
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Tipp 3: Mehrere Positionen im Batch ändern**
```python
# SL für alle Positionen ändern
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # SL für alle profitablen Positionen auf Breakeven setzen
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Einstiegskurs
            tp=None
        )
        print(f"Position #{pos.ticket} auf Breakeven verschoben")
```

---

## 📚 Siehe auch

- [modify_position_sl](modify_position_sl.md) - Nur den Stop Loss ändern
- [modify_position_tp](modify_position_tp.md) - Nur den Take Profit ändern
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Mit SL/TP eröffnen
- [close_position](close_position.md) - Position vollständig schließen
