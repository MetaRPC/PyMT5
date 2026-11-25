# SELL-Position mit SL/TP eröffnen (`sell_market_with_sltp`)

> **Sugar-Methode:** Eröffnet eine SELL-Position zum Markt mit Stop Loss und Take Profit in einem einzigen Aufruf.

**API-Informationen:**

* **Methode:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Gibt zurück:** Ticketnummer der Position (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Handelssymbol (verwendet Standardwert, falls nicht angegeben) |
| `volume` | `float` | Nein | `0.01` | Positionsvolumen in Lots |
| `sl` | `Optional[float]` | Nein | `None` | Stop-Loss-Preis (absoluter Preis) |
| `tp` | `Optional[float]` | Nein | `None` | Take-Profit-Preis (absoluter Preis) |
| `sl_pips` | `Optional[float]` | Nein | `None` | Stop Loss in Pips (Alternative zu sl) |
| `tp_pips` | `Optional[float]` | Nein | `None` | Take Profit in Pips (Alternative zu tp) |
| `comment` | `str` | Nein | `""` | Order-Kommentar (im Terminal sichtbar) |
| `magic` | `int` | Nein | `0` | Magic number zur Order-Identifikation |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `int` | Ticketnummer der Position (eindeutiger Bezeichner) |

**Raises:**

- `ValueError`, wenn Symbol nicht angegeben und kein Standard gesetzt ist
- `RuntimeError`, wenn die Order-Ausführung fehlschlägt (returned_code != 10009)

---

## 🏛️ Grundlagen

**Was sie tut:**

- Eröffnet eine SELL-Position zum aktuellen BID-Kurs
- Setzt Stop Loss und Take Profit automatisch
- Unterstützt sowohl absolute Preise als auch die Pips-Notation
- Berechnet SL/TP aus Pips unter Verwendung des Point-Werts des Symbols

**Wichtige Verhaltensweisen:**

- SELL: SL über dem Einstieg, TP unter dem Einstieg
- Es können absolute Preise (sl, tp) ODER Pips (sl_pips, tp_pips) verwendet werden
- Pips-Berechnung: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Ruft Symbolinformationen ab, wenn Pips verwendet werden
- Standard-Slippage: 10 Points

---

## ⚡ Unter der Haube

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar ruft den aktuellen Tick ab (BID-Kurs)
2. Falls sl_pips oder tp_pips übergeben wurden, ruft es die Symbolinformationen für den Point-Wert ab
3. Berechnet die SL/TP-Preise: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Baut einen OrderSendRequest mit den Feldern stop_loss und take_profit
5. Sendet die Order über Service → Account → gRPC
6. Gibt bei Erfolg die Ticketnummer zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann zu verwenden

**Verwenden Sie `sell_market_with_sltp()`, wenn:**

- Sie Risikomanagement ab dem Einstieg benötigen (SL/TP erforderlich)
- Sie SL/TP in Pips angeben möchten (einfacher als Preise zu berechnen)
- Sie automatisierte Strategien mit festem Chance-Risiko-Verhältnis umsetzen
- Sie einen fallenden Kurs mit definiertem Risiko erwarten

**Nicht verwenden, wenn:**

- Sie SL/TP später hinzufügen möchten (verwenden Sie `sell_market()`, dann `modify_position_sltp()`)
- Sie komplexe Logik zur Order-Änderung benötigen
- SL/TP zunächst nicht erforderlich sind

---

## 🔗 Beispiele

### Beispiel 1: Pips verwenden (empfohlen)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SELL mit SL von 50 Pips und TP von 100 Pips eröffnen
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 Pips über dem Einstieg
        tp_pips=100,  # Take Profit 100 Pips unter dem Einstieg
        comment="1:2 risk/reward"
    )

    print(f"SELL-Position eröffnet: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Ausgabe:
# SELL position opened: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Beispiel 2: Absolute Preise verwenden

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuellen Kurs abrufen
    bid = await sugar.get_bid()  # 1.0850

    # SELL mit bestimmten SL/TP-Preisen eröffnen
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss bei 1.0900 (über dem Einstieg)
        tp=1.0750,  # Take Profit bei 1.0750 (unter dem Einstieg)
        comment="Resistance/Support levels"
    )

    print(f"SELL bei {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Beispiel 3: Abwärtstrend-Strategie

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Prüfen, ob ein Abwärtstrend vorliegt (vereinfacht)
    bid = await sugar.get_bid()

    # SELL in Erwartung einer Fortsetzung eröffnen
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # enger Stop
        tp_pips=120,  # 3x Gewinn
        comment="Downtrend continuation"
    )

    print(f"SELL-Position: #{ticket}")
    print(f"Risiko/Gewinn: 1:3")

    # Position überwachen
    floating_profit = await sugar.get_floating_profit()
    print(f"Aktueller P&L: ${floating_profit:.2f}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Falsche SL/TP-Richtung für SELL**
```python
# FEHLER: SL unter dem Einstieg, TP über dem Einstieg (verkehrt herum!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # FALSCH: SL unter dem Einstieg
    tp=1.0900   # FALSCH: TP über dem Einstieg
)
# Die Order schlägt wahrscheinlich fehl oder wird sofort ausgelöst
```

**Lösung:** Merken Sie sich SELL: SL darüber, TP darunter
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Richtig: SL über dem Einstieg (50 Pips)
    tp=1.0750   # Richtig: TP unter dem Einstieg (100 Pips)
)
```

**Fallstrick 2: SL/TP-Logik für BUY und SELL verwechseln**
```python
# BUY: SL darunter, TP darüber
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 Pips UNTER dem Einstieg
    tp_pips=100  # 100 Pips ÜBER dem Einstieg
)

# SELL: SL darüber, TP darunter (umgekehrt!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 Pips ÜBER dem Einstieg
    tp_pips=100  # 100 Pips UNTER dem Einstieg
)
```

**Fallstrick 3: Dieselben absoluten Preise für mehrere Trades verwenden**
```python
# FEHLER: Der Markt hat sich bewegt, alte SL/TP-Preise sind ungültig
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 Stunde später, Kurs bei 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # noch gültig, aber sehr weit entfernt (100 Pips!)
    tp=1.0750   # bereits erreicht! Order schlägt fehl
)
```

**Lösung:** Pips für einheitliches Verhalten verwenden
```python
# Funktioniert unabhängig vom aktuellen Kurs
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Später funktioniert es immer noch korrekt
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Profi-Tipps

**Tipp 1: Trailing-SELL mit verbessertem Einstieg**
```python
# Wenn der Kurs fällt, auf einen besseren Einstieg warten
initial_bid = await sugar.get_bid()  # 1.0850

# 60 Sekunden warten
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Besserer Einstieg (Kurs ist gefallen)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Tipp 2: Mit Resistance-Niveaus kombinieren**
```python
# Am Resistance verkaufen, mit SL über dem Resistance
resistance = 1.0900
bid = await sugar.get_bid()

# Nur nahe am Resistance handeln
if abs(bid - resistance) < 0.0010:  # innerhalb von 10 Pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 Pips über dem Resistance
        tp=resistance - 0.0100,  # TP 100 Pips darunter
        comment="Sell at resistance"
    )
```

**Tipp 3: Mit mehreren Positionen aufstocken**
```python
# Mehrere SELL-Positionen mit unterschiedlichen TP-Niveaus eröffnen
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 Pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} skalierte Positionen eröffnet")
```

---

## 📚 Siehe auch

- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY mit SL/TP eröffnen
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT mit SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SELL ohne SL/TP eröffnen
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - SL/TP nach dem Eröffnen ändern
