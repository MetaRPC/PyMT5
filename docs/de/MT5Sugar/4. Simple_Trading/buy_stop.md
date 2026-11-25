# BUY-STOP-Order platzieren (`buy_stop`)

> **Sugar-Methode:** Platziert eine BUY-STOP-Pending-Order zum Kauf oberhalb des aktuellen Kurses (Breakout-Einstieg).

**API-Informationen:**

* **Methode:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Rückgabe:** Ticket-Nummer der Order (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def buy_stop(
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
| `price` | `float` | Ja | `0.0` | Stop-Kurs (muss ÜBER dem aktuellen ASK liegen) |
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

- Erstellt eine BUY-STOP-Pending-Order
- Die Order wird ausgelöst, wenn der ASK-Kurs auf das angegebene Niveau steigt
- Wird beim Auslösen automatisch in eine BUY-Position umgewandelt
- Die Order bleibt pending, bis sie ausgelöst oder storniert wird

**Wichtiges Verhalten:**

- Der BUY-STOP-Kurs muss ÜBER dem aktuellen ASK liegen
- Wird für den Breakout-Handel verwendet (Kauf beim Durchbruch eines Widerstands)
- Wird beim Erreichen des Stop-Kurses zum Marktkurs ausgeführt (nicht zum exakten Kurs)
- Nützlich für trendfolgende Strategien

---

## ⚡ Unter der Haube

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar erstellt OrderSendRequest mit TMT5_ORDER_TYPE_BUY_STOP
2. Sugar ruft Service.place_order() mit der Anfrage auf
3. Service leitet an Account.order_send() weiter
4. Account sendet die gRPC-Anfrage an das Terminal
5. Sugar prüft returned_code == 10009 (TRADE_RETCODE_DONE)
6. Gibt das Order-Ticket aus result.order zurück
7. Die Order bleibt pending, bis der Kurs das Stop-Niveau erreicht

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann verwenden

**Verwenden Sie `buy_stop()`, wenn:**

- Sie Breakouts über einem Widerstand handeln
- Sie einem Aufwärtstrend folgen (Momentum-Kauf)
- Sie nur einsteigen möchten, wenn der Kurs die Richtung bestätigt
- Sie Breakout-Strategien umsetzen

**Nicht verwenden, wenn:**

- Sie eine sofortige Position benötigen (verwenden Sie `buy_market()`)
- Sie zu einem niedrigeren Kurs kaufen möchten (verwenden Sie `buy_limit()`)
- der Kurs sich vor dem Erreichen des Stops umkehren könnte
- in einem Seitwärtsmarkt (falsche Ausbrüche)

---

## 🔗 Beispiele

### Beispiel 1: Einfacher Breakout-Einstieg

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller ASK: 1.0850
    # Widerstand bei 1.0870
    # BUY STOP über dem Widerstand platzieren
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP Order platziert: #{ticket}")

# Ausgabe:
# BUY STOP order placed: #123456793
```

### Beispiel 2: Mehrere Breakout-Niveaus

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller Kurs: 1.0850
    # Wichtige Widerstandsniveaus
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # BUY STOP leicht über jedem Widerstand platzieren
        stop_price = resistance + 0.0005  # 5 Pips höher

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP bei {stop_price}: #{ticket}")

    print(f"Breakout-Orders gesamt: {len(tickets)}")
```

### Beispiel 3: Trendfolge mit BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuelles Hoch abrufen
    ask = await sugar.get_ask()

    # BUY STOP 20 Pips über dem aktuellen Kurs platzieren
    # (steigt nur ein, wenn sich der Aufwärtstrend fortsetzt)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 Pips höher

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP bei {stop_price} (bestätigt Aufwärtstrend)")
    print(f"Order: #{ticket}")
```

---

## Typische Fehler

**Fehler 1: Kurs unter dem aktuellen ASK**
```python
# FEHLER: BUY STOP muss ÜBER dem aktuellen Kurs liegen
# Aktueller ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Unter dem aktuellen Kurs
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Lösung:** Stellen Sie sicher, dass der Stop-Kurs über dem aktuellen ASK liegt
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (über dem aktuellen Kurs)
ticket = await sugar.buy_stop(price=stop_price)
```

**Fehler 2: Verwechslung von BUY STOP mit BUY LIMIT**
```python
# BUY LIMIT: Kauf UNTER dem aktuellen Kurs (besserer Kurs)
# BUY STOP: Kauf ÜBER dem aktuellen Kurs (Breakout)

# Aktueller Kurs: 1.0850

# LIMIT: Kaufen, wenn der Kurs auf 1.0840 fällt
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Kaufen, wenn der Kurs auf 1.0870 steigt
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Fehler 3: Falsche Ausbrüche**
```python
# Der Kurs berührt das Stop-Niveau und kehrt sich dann um
# Die Order wird bei 1.0870 ausgelöst, dann fällt der Kurs auf 1.0850
# Ergebnis: sofortiger Verlust

# Stop-Order bei 1.0870 platziert
ticket = await sugar.buy_stop(price=1.0870)
# Der Kurs springt auf 1.0871 (löst die Order aus)
# Der Kurs fällt zurück auf 1.0850 (Verlust)
```

**Lösung:** Platzieren Sie den Stop mit einem Puffer jenseits eines signifikanten Niveaus
```python
# Einen Puffer jenseits des Widerstands hinzufügen
resistance = 1.0870
buffer = 0.0005  # Puffer von 5 Pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Profi-Tipps

**Tipp 1: Mit Stop Loss kombinieren**
```python
# BUY STOP mit sofortigem SL-Plan platzieren
stop_price = 1.0870
stop_loss = 1.0850  # 20 Pips unter dem Einstieg

# Order platzieren
ticket = await sugar.buy_stop(price=stop_price)

# Nach Ausführung der Order (wird zur Position) den SL hinzufügen
# Überwachen und modifizieren, sobald die Position eröffnet ist
```

**Tipp 2: Mit dem Tageshoch verwenden**
```python
# Breakout-Strategie: Kauf über dem gestrigen Hoch
yesterday_high = 1.0865

# BUY STOP 5 Pips höher platzieren
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Siehe auch

- [sell_stop](sell_stop.md) - SELL-STOP-Pending-Order platzieren
- [buy_limit](buy_limit.md) - BUY-LIMIT-Pending-Order platzieren
- [buy_market](buy_market.md) - BUY-Position sofort eröffnen
