# BUY-LIMIT-Order platzieren (`buy_limit`)

> **Sugar-Methode:** Platziert eine BUY-LIMIT-Pending-Order zum Kauf unterhalb des aktuellen Kurses.

**API-Informationen:**

* **Methode:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Rückgabe:** Ticket-Nummer der Order (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def buy_limit(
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
| `price` | `float` | Ja | `0.0` | Limit-Kurs (muss UNTER dem aktuellen ASK liegen) |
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

- Erstellt eine BUY-LIMIT-Pending-Order
- Die Order wird ausgelöst, wenn der ASK-Kurs auf das angegebene Niveau fällt
- Wird beim Auslösen automatisch in eine BUY-Position umgewandelt
- Die Order bleibt pending, bis sie ausgelöst oder storniert wird

**Wichtiges Verhalten:**

- Der BUY-LIMIT-Kurs muss UNTER dem aktuellen ASK liegen
- Die Order wird nur zum angegebenen Kurs oder besser ausgeführt
- Wird zum Kauf zu einem niedrigeren Kurs verwendet (den Rücksetzer kaufen)
- Verwendet keine Slippage (die Limit-Order wird zum exakten Kurs ausgeführt)

---

## ⚡ Unter der Haube

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar erstellt OrderSendRequest mit TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar ruft Service.place_order() mit der Anfrage auf
3. Service leitet an Account.order_send() weiter
4. Account sendet die gRPC-Anfrage an das Terminal
5. Sugar prüft returned_code == 10009 (TRADE_RETCODE_DONE)
6. Gibt das Order-Ticket aus result.order zurück
7. Die Order bleibt im Terminal pending, bis der Kurs erreicht wird

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann verwenden

**Verwenden Sie `buy_limit()`, wenn:**

- Sie zu einem niedrigeren Kurs kaufen möchten (auf einen Rücksetzer warten)
- Sie einen Einstieg planen, bevor der Kurs das Niveau erreicht
- Sie die Zahlung des Spreads bei sofortiger Ausführung vermeiden
- Sie eine Buy-the-Dip-Strategie umsetzen

**Nicht verwenden, wenn:**

- Sie eine sofortige Position benötigen (verwenden Sie `buy_market()`)
- Sie über dem aktuellen Kurs kaufen möchten (verwenden Sie `buy_stop()`)
- der Kurs das Limit-Niveau möglicherweise nie erreicht (erwägen Sie eine Market-Order)

---

## 🔗 Beispiele

### Beispiel 1: Einfache Buy-Limit-Order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller ASK: 1.0850
    # BUY LIMIT zu 1.0840 platzieren (unter dem aktuellen Kurs)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT Order platziert: #{ticket}")

# Ausgabe:
# BUY LIMIT order placed: #123456791
```

### Beispiel 2: Mehrere Limit-Orders (Grid-Trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller Kurs: 1.0850
    # BUY-LIMIT-Orders auf mehreren Niveaus platzieren
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} bei {price}")

    print(f"Platzierte Orders gesamt: {len(tickets)}")
```

### Beispiel 3: Bedingte Limit-Order

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuellen Kurs abrufen
    ask = await sugar.get_ask()

    # Limit 20 Pips unter dem aktuellen Kurs platzieren
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 Pips tiefer

    # Sicherstellen, dass der Kurs sinnvoll ist
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT gesetzt bei {limit_price}")
    else:
        print("Ungültiger Limit-Preis berechnet")
```

---

## Typische Fehler

**Fehler 1: Kurs über dem aktuellen ASK**
```python
# FEHLER: BUY LIMIT muss UNTER dem aktuellen Kurs liegen
# Aktueller ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Über dem aktuellen Kurs
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Lösung:** Stellen Sie sicher, dass der Limit-Kurs unter dem aktuellen ASK liegt
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (unter dem aktuellen Kurs)
ticket = await sugar.buy_limit(price=limit_price)
```

**Fehler 2: Falsches Kursformat**
```python
# FEHLER: Pips statt Kurs verwenden
ticket = await sugar.buy_limit(price=20)  # FALSCH: 20 ist kein Kurs
```

**Lösung:** Verwenden Sie den tatsächlichen Kurs, nicht Pips
```python
# Zuerst den aktuellen Kurs abrufen
ask = await sugar.get_ask()  # 1.0850

# Zielkurs berechnen
target = ask - 0.0020  # 20 Pips tiefer für EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Profi-Tipps

**Tipp 1: Nachkommastellen des Symbols für die Kursgenauigkeit verwenden**
```python
# Sicherstellen, dass der Kurs die korrekte Anzahl an Nachkommastellen hat
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Den Limit-Kurs auf die Nachkommastellen des Symbols runden
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Tipp 2: Pending-Orders überwachen**
```python
# Limit-Order platzieren
ticket = await sugar.buy_limit(price=1.0840)

# Prüfen, ob die Order noch pending oder ausgeführt ist
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} noch ausstehend")
        break
else:
    print(f"Order {ticket} ausgeführt (wurde zu Position)")
```

**Tipp 3: Mit Stop Loss kombinieren**
```python
# Limit-Order platzieren, dann nach Ausführung mit SL modifizieren
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Auf die Ausführung der Order warten (wird zur Position)
# Dann den Stop Loss hinzufügen
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 Pips SL
    )
except ValueError:
    print("Order noch nicht ausgeführt")
```

---

## 📚 Siehe auch

- [sell_limit](sell_limit.md) - SELL-LIMIT-Pending-Order platzieren
- [buy_stop](buy_stop.md) - BUY-STOP-Pending-Order platzieren
- [buy_market](buy_market.md) - BUY-Position sofort eröffnen
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT mit SL/TP
