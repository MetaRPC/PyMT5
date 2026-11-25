# SELL-STOP-Order platzieren (`sell_stop`)

> **Sugar-Methode:** Platziert eine SELL-STOP-Pending-Order zum Verkauf unterhalb des aktuellen Kurses (Breakdown-Einstieg).

**API-Informationen:**

* **Methode:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Rückgabe:** Ticket-Nummer der Order (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def sell_stop(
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
| `price` | `float` | Ja | `0.0` | Stop-Kurs (muss UNTER dem aktuellen BID liegen) |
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

- Erstellt eine SELL-STOP-Pending-Order
- Die Order wird ausgelöst, wenn der BID-Kurs auf das angegebene Niveau fällt
- Wird beim Auslösen automatisch in eine SELL-Position umgewandelt
- Die Order bleibt pending, bis sie ausgelöst oder storniert wird

**Wichtiges Verhalten:**

- Der SELL-STOP-Kurs muss UNTER dem aktuellen BID liegen
- Wird für den Breakdown-Handel verwendet (Verkauf beim Durchbruch einer Unterstützung)
- Wird beim Erreichen des Stop-Kurses zum Marktkurs ausgeführt (nicht zum exakten Kurs)
- Nützlich für trendfolgende Strategien und Strategien zum Durchbruch von Unterstützungen

---

## ⚡ Unter der Haube

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar erstellt OrderSendRequest mit TMT5_ORDER_TYPE_SELL_STOP
2. Sugar ruft Service.place_order() mit der Anfrage auf
3. Service leitet an Account.order_send() weiter
4. Account sendet die gRPC-Anfrage an das Terminal
5. Sugar prüft returned_code == 10009 (TRADE_RETCODE_DONE)
6. Gibt das Order-Ticket aus result.order zurück
7. Die Order bleibt pending, bis der Kurs das Stop-Niveau erreicht

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann verwenden

**Verwenden Sie `sell_stop()`, wenn:**

- Sie Breakdowns unter einer Unterstützung handeln
- Sie einem Abwärtstrend folgen (Momentum-Verkauf)
- Sie nur einsteigen möchten, wenn der Kurs die Richtung bestätigt
- Sie Breakdown-Strategien umsetzen

**Nicht verwenden, wenn:**

- Sie eine sofortige Position benötigen (verwenden Sie `sell_market()`)
- Sie zu einem höheren Kurs verkaufen möchten (verwenden Sie `sell_limit()`)
- der Kurs sich vor dem Erreichen des Stops umkehren könnte
- in einem Seitwärtsmarkt (falsche Breakdowns)

---

## 🔗 Beispiele

### Beispiel 1: Einfacher Breakdown-Einstieg

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller BID: 1.0850
    # Unterstützung bei 1.0830
    # SELL STOP unter der Unterstützung platzieren
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP Order platziert: #{ticket}")

# Ausgabe:
# SELL STOP order placed: #123456794
```

### Beispiel 2: Mehrere Unterstützungsniveaus

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller Kurs: 1.0850
    # Wichtige Unterstützungsniveaus
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # SELL STOP leicht unter jeder Unterstützung platzieren
        stop_price = support - 0.0005  # 5 Pips tiefer

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP bei {stop_price}: #{ticket}")

    print(f"Breakdown-Orders gesamt: {len(tickets)}")
```

### Beispiel 3: Trendfolge mit SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuelles Tief abrufen
    bid = await sugar.get_bid()

    # SELL STOP 20 Pips unter dem aktuellen Kurs platzieren
    # (steigt nur ein, wenn sich der Abwärtstrend fortsetzt)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 Pips tiefer

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP bei {stop_price} (bestätigt Abwärtstrend)")
    print(f"Order: #{ticket}")
```

---

## Typische Fehler

**Fehler 1: Kurs über dem aktuellen BID**
```python
# FEHLER: SELL STOP muss UNTER dem aktuellen Kurs liegen
# Aktueller BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Über dem aktuellen Kurs
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Lösung:** Stellen Sie sicher, dass der Stop-Kurs unter dem aktuellen BID liegt
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (unter dem aktuellen Kurs)
ticket = await sugar.sell_stop(price=stop_price)
```

**Fehler 2: Verwechslung von SELL STOP mit SELL LIMIT**
```python
# SELL LIMIT: Verkauf ÜBER dem aktuellen Kurs (besserer Kurs)
# SELL STOP: Verkauf UNTER dem aktuellen Kurs (Breakdown)

# Aktueller Kurs: 1.0850

# LIMIT: Verkaufen, wenn der Kurs auf 1.0870 steigt
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Verkaufen, wenn der Kurs auf 1.0830 fällt
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Fehler 3: Falsche Breakdowns**
```python
# Der Kurs berührt das Stop-Niveau und kehrt sich dann um
# Die Order wird bei 1.0830 ausgelöst, dann steigt der Kurs auf 1.0850
# Ergebnis: sofortiger Verlust

# Stop-Order bei 1.0830 platziert
ticket = await sugar.sell_stop(price=1.0830)
# Der Kurs fällt kurz auf 1.0829 (löst die Order aus)
# Der Kurs steigt zurück auf 1.0850 (Verlust)
```

**Lösung:** Platzieren Sie den Stop mit einem Puffer jenseits eines signifikanten Niveaus
```python
# Einen Puffer jenseits der Unterstützung hinzufügen
support = 1.0830
buffer = 0.0005  # Puffer von 5 Pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Profi-Tipps

**Tipp 1: Mit dem Tagestief verwenden**
```python
# Breakdown-Strategie: Verkauf unter dem gestrigen Tief
yesterday_low = 1.0835

# SELL STOP 5 Pips tiefer platzieren
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Tipp 2: Mit mehreren Zeitfenstern kombinieren**
```python
# SELL STOP unter der Unterstützung auf mehreren Zeitfenstern platzieren
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Die stärkste (niedrigste) Unterstützung verwenden
main_support = min(h4_support, h1_support, m15_support)

# Unter der stärksten Unterstützung platzieren
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Siehe auch

- [buy_stop](buy_stop.md) - BUY-STOP-Pending-Order platzieren
- [sell_limit](sell_limit.md) - SELL-LIMIT-Pending-Order platzieren
- [sell_market](sell_market.md) - SELL-Position sofort eröffnen

