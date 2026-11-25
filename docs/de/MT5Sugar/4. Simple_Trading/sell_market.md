# SELL-Position zum Marktkurs eröffnen (`sell_market`)

> **Sugar-Methode:** Eröffnet eine SELL-Position zum aktuellen Marktkurs in einem Aufruf.

**API-Informationen:**

* **Methode:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Rückgabe:** Ticket-Nummer der Position (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Handelssymbol (verwendet den Standardwert, wenn nicht angegeben) |
| `volume` | `float` | Nein | `0.01` | Positionsvolumen in Lot |
| `comment` | `str` | Nein | `""` | Order-Kommentar (im Terminal sichtbar) |
| `magic` | `int` | Nein | `0` | Magic number zur Order-Identifikation |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `int` | Ticket-Nummer der Position (eindeutiger Bezeichner) |

**Raises:**

- `ValueError`, wenn das Symbol nicht angegeben und kein Standardwert gesetzt ist
- `RuntimeError`, wenn die Order-Ausführung fehlschlägt (returned_code != 10009)

---

## 🏛️ Grundlagen

**Was sie macht:**

- Ruft den aktuellen BID-Kurs vom Terminal ab
- Erstellt eine SELL-Market-Order-Anfrage
- Führt die Order mit einer Slippage-Toleranz von 10 Points aus
- Gibt bei Erfolg die Ticket-Nummer zurück

**Wichtiges Verhalten:**

- SELL = Gewinn, wenn der Kurs FÄLLT
- Verwendet den BID-Kurs (niedrigerer Kurs)
- Standard-Slippage: 10 Points
- Löst eine Ausnahme aus, wenn die Order fehlschlägt
- Die Position wird sofort zum Marktkurs eröffnet

---

## ⚡ Unter der Haube

```
MT5Sugar.sell_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar ruft den aktuellen Tick über die Service-Schicht ab
2. Sugar erstellt OrderSendRequest mit TMT5_ORDER_TYPE_SELL
3. Sugar ruft Service.place_order() mit der Anfrage auf
4. Service leitet an Account.order_send() weiter
5. Account sendet die gRPC-Anfrage an das Terminal
6. Sugar prüft returned_code == 10009 (TRADE_RETCODE_DONE)
7. Gibt die Ticket-Nummer aus result.order zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann verwenden

**Verwenden Sie `sell_market()`, wenn:**

- Sie fallende Kurse erwarten
- Sie eine sofortige Positionsausführung benötigen
- Sie keinen Stop Loss oder Take Profit benötigen (einfacher Einstieg)
- Sie grundlegende Handelsstrategien aufbauen

**Nicht verwenden, wenn:**

- Sie SL/TP beim Einstieg benötigen (verwenden Sie `sell_market_with_sltp()`)
- Sie zu einem bestimmten Kurs einsteigen möchten (verwenden Sie `sell_limit()` oder `sell_stop()`)
- der Markt geschlossen oder illiquide ist
- sich der Kurs zu schnell bewegt (erwägen Sie Pending-Orders)

---

## 🔗 Beispiele

### Beispiel 1: Einfache SELL-Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SELL-Position mit Standardvolumen eröffnen (0.01 Lot)
    ticket = await sugar.sell_market()
    print(f"Position eröffnet: #{ticket}")

# Ausgabe:
# Position opened: #123456790
```

### Beispiel 2: SELL mit benutzerdefinierten Parametern

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # SELL-Position von 0.1 Lot auf GBPUSD eröffnen
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: Ticket #{ticket}")
```

### Beispiel 3: Hedging-Strategie (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Gegenläufige Positionen zum Hedging eröffnen
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge eröffnet: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Überwachen und später die profitable Seite schließen
        balance = await sugar.get_balance()
        print(f"Kontostand: ${balance}")

    except RuntimeError as e:
        print(f"Hedging fehlgeschlagen: {e}")
```

---

## Typische Fehler

**Fehler 1: Verwechslung von BUY und SELL**
```python
# FALSCH: annehmen, dass SELL "zum Schließen verkaufen" einer Position bedeutet
# SELL eröffnet eine NEUE Position, die von fallenden Kursen profitiert
ticket = await sugar.sell_market()  # Eröffnet eine neue SELL-Position

# Um die Position zu schließen, verwenden Sie stattdessen close_position()
await sugar.close_position(ticket)
```

**Lösung:** Merken Sie sich: SELL = Short-Position eröffnen
```python
# Short-Position (SELL) eröffnen
sell_ticket = await sugar.sell_market()  # Gewinn bei fallendem Kurs

# Diese Position schließen
await sugar.close_position(sell_ticket)
```

**Fehler 2: Gedanklich ASK statt BID verwenden**
```python
# SELL verwendet den BID-Kurs (niedriger)
# Bei aktuellen Kursen: BID=1.08430, ASK=1.08445
# SELL wird zu 1.08430 (BID) eröffnet
# Gewinn, wenn der Kurs unter 1.08430 fällt
```

**Lösung:** Merken Sie sich: SELL verwendet BID, BUY verwendet ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL wird zum BID eröffnet
sell_ticket = await sugar.sell_market()  # Eröffnet zu 1.08430
```

**Fehler 3: Falsche Erwartungen an die Gewinnrichtung**
```python
# FALSCH: Gewinn bei steigendem Kurs erwarten
ticket = await sugar.sell_market()
# Der Kurs geht von 1.0843 → 1.0850
# Ergebnis: VERLUST (kein Gewinn)

# RICHTIG: Gewinn bei fallendem Kurs
ticket = await sugar.sell_market()
# Der Kurs geht von 1.0843 → 1.0835
# Ergebnis: GEWINN
```

---

## Profi-Tipps

**Tipp 1: Den Trend vor einem SELL prüfen**
```python
# Einfache Kreuzung des gleitenden Durchschnitts für den Trend
current_price = await sugar.get_bid()

# SELL, wenn der Kurs unter dem gleitenden Durchschnitt liegt (Abwärtstrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Tipp 2: Mit der Positionsüberwachung kombinieren**
```python
import asyncio

# SELL eröffnen und den Gewinn überwachen
ticket = await sugar.sell_market(volume=0.1)

# Den Gewinn der Position abfragen, bis das Ziel erreicht ist
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # Position ist nicht mehr offen
    print(f"Aktueller Gewinn: ${pos.profit:.2f}")

    # Schließen, wenn das Gewinnziel erreicht ist
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Tipp 3: Vor einem SELL eine Spread-Prüfung durchführen**
```python
# Vor dem Verkauf einen engen Spread sicherstellen
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 Pips für EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread zu weit für SELL: {spread}")
```

---

## 📚 Siehe auch

- [buy_market](buy_market.md) - BUY-Position zum Marktkurs eröffnen
- [sell_limit](sell_limit.md) - SELL-LIMIT-Pending-Order platzieren
- [sell_stop](sell_stop.md) - SELL-STOP-Pending-Order platzieren
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - SELL mit SL/TP eröffnen
- [close_position](../6.%20Position_Management/close_position.md) - Position per Ticket schließen
