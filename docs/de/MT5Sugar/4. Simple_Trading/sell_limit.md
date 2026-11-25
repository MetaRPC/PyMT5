# SELL-LIMIT-Order platzieren (`sell_limit`)

> **Sugar-Methode:** Platziert eine SELL-LIMIT-Pending-Order zum Verkauf oberhalb des aktuellen Kurses.

**API-Informationen:**

* **Methode:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Rückgabe:** Ticket-Nummer der Order (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Handelssymbol (verwendet den Standardwert, wenn nicht angegeben) |
| `volume` | `float` | Nein | `0.01` | Order-Volumen in Lot |
| `price` | `float` | Ja | `0.0` | Limit-Kurs (muss ÜBER dem aktuellen BID liegen) |
| `comment` | `str` | Nein | `""` | Order-Kommentar (im Terminal sichtbar) |
| `magic` | `int` | Nein | `0` | Magic number zur Order-Identifikation |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `int` | Ticket-Nummer der Order (eindeutiger Bezeichner) |

**Raises:**

- `ValueError`, wenn das Symbol nicht angegeben und kein Standardwert gesetzt ist
- `RuntimeError`, wenn die Order-Platzierung fehlschlägt (returned_code != 10009)

---

## 🏛️ Grundlagen

**Was sie macht:**

- Erstellt eine SELL-LIMIT-Pending-Order
- Die Order wird ausgelöst, wenn der BID-Kurs auf das angegebene Niveau steigt
- Wird beim Auslösen automatisch in eine SELL-Position umgewandelt
- Die Order bleibt pending, bis sie ausgelöst oder storniert wird

**Wichtiges Verhalten:**

- Der SELL-LIMIT-Kurs muss ÜBER dem aktuellen BID liegen
- Die Order wird nur zum angegebenen Kurs oder besser ausgeführt
- Wird zum Verkauf zu einem höheren Kurs verwendet (die Rally verkaufen)
- Verwendet keine Slippage (die Limit-Order wird zum exakten Kurs ausgeführt)

---

## ⚡ Unter der Haube

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar erstellt OrderSendRequest mit TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar ruft Service.place_order() mit der Anfrage auf
3. Service leitet an Account.order_send() weiter
4. Account sendet die gRPC-Anfrage an das Terminal
5. Sugar prüft returned_code == 10009 (TRADE_RETCODE_DONE)
6. Gibt das Order-Ticket aus result.order zurück
7. Die Order bleibt im Terminal pending, bis der Kurs erreicht wird

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann verwenden

**Verwenden Sie `sell_limit()`, wenn:**

- Sie zu einem höheren Kurs verkaufen möchten (auf eine Rally warten)
- Sie einen Einstieg planen, bevor der Kurs das Niveau erreicht
- Sie einen Kursanstieg mit anschließendem Rückgang erwarten (an der Spitze verkaufen)
- Sie eine Sell-the-Rally-Strategie umsetzen

**Nicht verwenden, wenn:**

- Sie eine sofortige Position benötigen (verwenden Sie `sell_market()`)
- Sie unter dem aktuellen Kurs verkaufen möchten (verwenden Sie `sell_stop()`)
- der Kurs das Limit-Niveau möglicherweise nie erreicht (erwägen Sie eine Market-Order)

---

## 🔗 Beispiele

### Beispiel 1: Einfache Sell-Limit-Order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller BID: 1.0850
    # SELL LIMIT zu 1.0860 platzieren (über dem aktuellen Kurs)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT Order platziert: #{ticket}")

# Ausgabe:
# SELL LIMIT order placed: #123456792
```

### Beispiel 2: Take-Profit-Ziele

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Zuerst eine BUY-Position eröffnen
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY-Position: #{buy_ticket}")

    # SELL-LIMIT-Orders als Gewinnziele platzieren
    # Aktueller Kurs: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take Profit 30 Pips: 0.1 Lot
        (0.1, bid + 0.0050),  # Take Profit 50 Pips: 0.1 Lot
        (0.1, bid + 0.0100)   # Take Profit 100 Pips: 0.1 Lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Gewinnziel #{ticket} bei {price}")
```

### Beispiel 3: Verkauf am Widerstandsniveau

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bekanntes Widerstandsniveau
    resistance = 1.0900

    # Aktueller Kurs
    bid = await sugar.get_bid()

    # Order nur platzieren, wenn unter dem Widerstand
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT am Widerstand {resistance}: #{ticket}")

        # Abstand zum Widerstand
        pips_away = (resistance - bid) / 0.0001
        print(f"Widerstand ist {pips_away:.1f} pips entfernt")
    else:
        print("Bereits über dem Widerstandsniveau")
```

---

## Typische Fehler

**Fehler 1: Kurs unter dem aktuellen BID**
```python
# FEHLER: SELL LIMIT muss ÜBER dem aktuellen Kurs liegen
# Aktueller BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Unter dem aktuellen Kurs
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Lösung:** Stellen Sie sicher, dass der Limit-Kurs über dem aktuellen BID liegt
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (über dem aktuellen Kurs)
ticket = await sugar.sell_limit(price=limit_price)
```

**Fehler 2: Verwechslung mit dem Schließen eines BUY**
```python
# FALSCH: annehmen, dass SELL LIMIT eine BUY-Position schließt
buy_ticket = await sugar.buy_market()

# Dies schließt die BUY-Position NICHT
# Es erstellt eine NEUE SELL-LIMIT-Pending-Order
sell_ticket = await sugar.sell_limit(price=1.0870)

# Um die BUY-Position zu schließen, verwenden Sie:
await sugar.close_position(buy_ticket)
```

**Fehler 3: Zu weit vom aktuellen Kurs entfernt**
```python
# Die Order wird möglicherweise nie ausgeführt, wenn der Kurs zu weit entfernt ist
bid = await sugar.get_bid()  # 1.0850

# Platzierung 500 Pips höher (wird möglicherweise nie erreicht)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Die Order bleibt unbegrenzt pending
```

**Lösung:** Verwenden Sie realistische Kursziele
```python
bid = await sugar.get_bid()

# Sinnvolles Ziel: 20-50 Pips höher
realistic_target = bid + 0.0030  # 30 Pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Profi-Tipps

**Tipp 1: Grid-Verkaufsstrategie**
```python
# Mehrere SELL-LIMIT-Orders über dem aktuellen Kurs platzieren
bid = await sugar.get_bid()

# Ein Grid alle 10 Pips erstellen
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 Pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid-Level {i}: {price}")
```

**Tipp 2: Mit Unterstützung/Widerstand kombinieren**
```python
# Technische Analyse: eine Order am Widerstand platzieren
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# SELL LIMIT am nächstgelegenen Widerstand darüber platzieren
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Order am Widerstand platziert: {level}")
        break
```

---

## 📚 Siehe auch

- [buy_limit](buy_limit.md) - BUY-LIMIT-Pending-Order platzieren
- [sell_stop](sell_stop.md) - SELL-STOP-Pending-Order platzieren
- [sell_market](sell_market.md) - SELL-Position sofort eröffnen
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT mit SL/TP
