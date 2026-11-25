# BUY-Position zum Marktkurs eröffnen (`buy_market`)

> **Sugar-Methode:** Eröffnet eine BUY-Position zum aktuellen Marktkurs in einem Aufruf.

**API-Informationen:**

* **Methode:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Rückgabe:** Ticket-Nummer der Position (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def buy_market(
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

- Ruft den aktuellen ASK-Kurs vom Terminal ab
- Erstellt eine BUY-Market-Order-Anfrage
- Führt die Order mit einer Slippage-Toleranz von 10 Points aus
- Gibt bei Erfolg die Ticket-Nummer zurück

**Wichtiges Verhalten:**

- BUY = Gewinn, wenn der Kurs STEIGT
- Verwendet den ASK-Kurs (höherer Kurs)
- Standard-Slippage: 10 Points
- Löst eine Ausnahme aus, wenn die Order fehlschlägt
- Die Position wird sofort zum Marktkurs eröffnet

---

## ⚡ Unter der Haube

```
MT5Sugar.buy_market()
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
2. Sugar erstellt OrderSendRequest mit TMT5_ORDER_TYPE_BUY
3. Sugar ruft Service.place_order() mit der Anfrage auf
4. Service leitet an Account.order_send() weiter
5. Account sendet die gRPC-Anfrage an das Terminal
6. Sugar prüft returned_code == 10009 (TRADE_RETCODE_DONE)
7. Gibt die Ticket-Nummer aus result.order zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann verwenden

**Verwenden Sie `buy_market()`, wenn:**

- Sie steigende Kurse erwarten
- Sie eine sofortige Positionsausführung benötigen
- Sie keinen Stop Loss oder Take Profit benötigen (einfacher Einstieg)
- Sie grundlegende Handelsstrategien aufbauen

**Nicht verwenden, wenn:**

- Sie SL/TP beim Einstieg benötigen (verwenden Sie `buy_market_with_sltp()`)
- Sie zu einem bestimmten Kurs einsteigen möchten (verwenden Sie `buy_limit()` oder `buy_stop()`)
- der Markt geschlossen oder illiquide ist
- sich der Kurs zu schnell bewegt (erwägen Sie Pending-Orders)

---

## 🔗 Beispiele

### Beispiel 1: Einfache BUY-Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY-Position mit Standardvolumen eröffnen (0.01 Lot)
    ticket = await sugar.buy_market()
    print(f"Position eröffnet: #{ticket}")

# Ausgabe:
# Position opened: #123456789
```

### Beispiel 2: BUY mit benutzerdefinierten Parametern

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # BUY-Position von 0.1 Lot auf GBPUSD eröffnen
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: Ticket #{ticket}")
```

### Beispiel 3: Fehlerbehandlung

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Erfolg! Ticket: {ticket}")

        # Aktuellen Kontostand nach dem Trade abrufen
        balance = await sugar.get_balance()
        print(f"Neuer Kontostand: ${balance}")

    except RuntimeError as e:
        print(f"Order fehlgeschlagen: {e}")
        # Fehlschlag behandeln (z. B. unzureichende Margin, Markt geschlossen)
```

---

## Typische Fehler

**Fehler 1: Kein Symbol angegeben**
```python
# FEHLER: kein Standardsymbol gesetzt
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Löst ValueError aus
```

**Lösung:** Setzen Sie stets einen Standardwert oder übergeben Sie das Symbol explizit
```python
# Option 1: Standardwert setzen
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Option 2: explizit übergeben
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Fehler 2: Unzureichende Margin**
```python
# FEHLER: Versuch, eine Position zu eröffnen, die größer ist als es die Konto-Margin erlaubt
try:
    ticket = await sugar.buy_market(volume=10.0)  # Zu großes Volumen
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Lösung:** Prüfen Sie die freie Margin vor dem Handel
```python
free_margin = await sugar.get_free_margin()
# Sicheres Volumen basierend auf der freien Margin berechnen
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Fehler 3: Markt geschlossen**
```python
# FEHLER: Versuch, an Wochenenden oder Feiertagen zu handeln
try:
    ticket = await sugar.buy_market()  # Markt geschlossen
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Lösung:** Prüfen Sie die Marktzeiten oder behandeln Sie es sauber
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Markt geschlossen, erneuter Versuch später")
    else:
        raise
```

---

## Profi-Tipps

**Tipp 1: Das Ticket für spätere Operationen speichern**
```python
# Position eröffnen und das Ticket speichern
ticket = await sugar.buy_market(volume=0.1)

# Später: genau diese Position schließen
await sugar.close_position(ticket)
```

**Tipp 2: Magic numbers zum Gruppieren von Trades verwenden**
```python
# Trades von Strategie 1 verwenden magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Trades von Strategie 2 verwenden magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Nur die Trades von Strategie 1 schließen, indem nach der Magic-Nummer gefiltert wird
```

**Tipp 3: Den Kurs vor dem Eröffnen prüfen**
```python
# Prüfen, ob der Einstiegskurs sinnvoll ist
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Nur bei sinnvollem Spread handeln
if spread < 0.0005:  # 5 Pips für EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread zu weit: {spread}")
```

---

## 📚 Siehe auch

- [sell_market](sell_market.md) - SELL-Position zum Marktkurs eröffnen
- [buy_limit](buy_limit.md) - BUY-LIMIT-Pending-Order platzieren
- [buy_stop](buy_stop.md) - BUY-STOP-Pending-Order platzieren
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - BUY mit SL/TP eröffnen
- [close_position](../6.%20Position_Management/close_position.md) - Position per Ticket schließen
