# Position teilweise schließen (`close_position_partial`)

> **Sugar-Methode:** Schließt einen Teil einer Position um ein angegebenes Volumen.

**API-Informationen:**

* **Methode:** `sugar.close_position_partial(ticket, volume)`
* **Gibt zurück:** `True` bei erfolgreichem Teilschließen, andernfalls `False`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer der Position |
| `volume` | `float` | Ja | - | Zu schließendes Volumen (muss kleiner als das Positionsvolumen sein) |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `bool` | `True` bei erfolgreichem Teilschließen (return_code == 10009), andernfalls `False` |

**Raises:**

- `ValueError`, wenn die Position nicht gefunden wird
- `ValueError`, wenn volume >= Positionsvolumen

---

## 🏛️ Grundlagen

**Was sie tut:**

- Schließt ein angegebenes Volumen einer offenen Position
- Das verbleibende Volumen bleibt als ursprüngliche Position bestehen
- Erstellt eine Gegen-Market-Order über das angegebene Volumen
- Das Ticket der ursprünglichen Position bleibt mit reduziertem Volumen erhalten

**Wichtige Verhaltensweisen:**

- Das Volumen muss kleiner als das Positionsvolumen sein
- BUY-Positionen: werden mit SELL zum BID-Kurs geschlossen
- SELL-Positionen: werden mit BUY zum ASK-Kurs geschlossen
- Die verbleibende Position behält dieselbe Ticketnummer
- Verwendet die Standard-Slippage von 10 Points

---

## ⚡ Unter der Haube

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar ruft alle Positionen ab, um das passende Ticket zu finden
2. Löst ValueError aus, wenn die Position nicht gefunden wird
3. Validiert volume < position.volume (löst Fehler aus, wenn >=)
4. Bestimmt den Gegen-Ordertyp (BUY→SELL, SELL→BUY)
5. Ruft den aktuellen Tick-Kurs ab (BID für SELL, ASK für BUY)
6. Erstellt einen OrderSendRequest mit der entgegengesetzten Operation und dem Teilvolumen
7. Sendet die Order über Service.place_order()
8. Gibt True zurück, wenn returned_code == 10009

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann zu verwenden

**Verwenden Sie `close_position_partial()`, wenn:**

- Sie Teilgewinne an Zielen mitnehmen
- Sie schrittweise aus Positionen aussteigen
- Sie das Exposure reduzieren und die Position dennoch offen halten
- Sie gestaffelte Ausstiegsstrategien umsetzen

**Nicht verwenden, wenn:**

- Sie die gesamte Position schließen möchten (verwenden Sie `close_position()`)
- Das Volumen dem Positionsvolumen entspricht oder es überschreitet
- Die Position bereits geschlossen ist

---

## 🔗 Beispiele

### Beispiel 1: Halben Gewinn mitnehmen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position mit 0.1 Lot eröffnen
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Position eröffnet: #{ticket}, 0.10 lots")

    # Auf Gewinn warten (vereinfacht)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Die Hälfte der Position schließen
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lots geschlossen, 0.05 lots verbleibend")
    else:
        print("Teilschließung fehlgeschlagen")

```

### Beispiel 2: Gestaffelte Ausstiegsstrategie

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position mit 0.3 Lot eröffnen
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Position: #{ticket}, 0.30 lots bei {entry_price}")

    # In 3 Stufen aussteigen
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Warten, bis der Kurs das Ziel erreicht
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - {close_volume} lots geschlossen")
                    break

            await asyncio.sleep(5)

    print("Alle Ziele erreicht, Position vollständig geschlossen")

```

### Beispiel 3: Risikoreduzierung bei Gewinn

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position eröffnen
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Bei 50 Pips Gewinn 75% schließen, 25% laufen lassen
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 0.15 Lot schließen (75%), 0.05 Lot behalten (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% geschlossen, 25% laufen mit Trailing-Stop")

                # Verbleibende 0.05 Lot auf Breakeven setzen
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Häufige Fallstricke

**Fallstrick 1: Volumen zu groß**
```python
# Die Position hat 0.10 Lot
ticket = await sugar.buy_market(volume=0.10)

# FEHLER: 0.10 oder mehr kann nicht geschlossen werden
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Lösung:** Immer weniger als das Positionsvolumen schließen
```python
# Einen Teil schließen, nicht alles
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Fallstrick 2: Verbleibendes Volumen nicht verfolgen**
```python
# 0.10 Lot eröffnen
ticket = await sugar.buy_market(volume=0.10)

# 0.05 Lot schließen
await sugar.close_position_partial(ticket, volume=0.05)

# FEHLER: 0.06 kann nicht geschlossen werden (nur noch 0.05 übrig)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Lösung:** Verbleibendes Volumen verfolgen oder prüfen
```python
# Positionsvolumen vor dem Schließen prüfen
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Verbleibendes Volumen: {remaining}")

        # Nur das schließen, was übrig ist
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Fallstrick 3: Mehrere Teilschließungen ohne Aktualisierung des Volumens**
```python
# 0.30 Lot eröffnen
ticket = await sugar.buy_market(volume=0.30)

# In Schritten schließen
await sugar.close_position_partial(ticket, 0.10)  # 0.20 übrig
await sugar.close_position_partial(ticket, 0.10)  # 0.10 übrig
await sugar.close_position_partial(ticket, 0.10)  # 0.00 übrig

# FEHLER: Position vollständig geschlossen, Ticket für weitere Teilschließungen ungültig
await sugar.close_position_partial(ticket, 0.05)
```

**Lösung:** Prüfen, ob die Position noch existiert
```python
# Nach jedem Teilschließen prüfen, ob die Position existiert
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Prüfen, ob die Position noch existiert
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Position vollständig geschlossen")
```

---

## Profi-Tipps

**Tipp 1: Prozentual aussteigen**
```python
# Aktuelles Positionsvolumen abrufen
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # 50% der Position schließen
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50% geschlossen: {close_volume} lots")
```

**Tipp 2: Mit SL-Anpassung kombinieren**
```python
# Teilweise schließen und SL auf Breakeven setzen
entry_price = 1.0850

# 50% schließen
await sugar.close_position_partial(ticket, volume=0.05)

# SL für den Rest auf Breakeven setzen
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Tipp 3: Pyramiden-Ausstiegsstrategie**
```python
# Pyramidenförmig aussteigen (zuerst größere Beträge)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Die Hälfte schließen
    (0.10, "33%"),  # Ein Drittel des Rests schließen
    (0.05, "17%")   # Kleinen Betrag laufen lassen
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} geschlossen: {volume} lots")

    await asyncio.sleep(60)  # Zwischen den Ausstiegen warten
```

---

## 📚 Siehe auch

- [close_position](close_position.md) - Gesamte Position schließen
- [close_all_positions](close_all_positions.md) - Alle Positionen schließen
- [modify_position_sltp](modify_position_sltp.md) - SL/TP ändern
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY-Position eröffnen
