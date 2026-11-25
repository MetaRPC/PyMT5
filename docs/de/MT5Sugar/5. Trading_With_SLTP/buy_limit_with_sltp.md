# BUY LIMIT mit SL/TP platzieren (`buy_limit_with_sltp`)

> **Sugar-Methode:** Platziert eine BUY-LIMIT-Pending-Order mit Stop Loss und Take Profit.

**API-Informationen:**

* **Methode:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Gibt zurück:** Ticketnummer der Order (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | Nein | `0.01` | Ordervolumen in Lots |
| `price` | `float` | Ja | `0.0` | Limitpreis (muss UNTER dem aktuellen ASK liegen) |
| `sl` | `Optional[float]` | Nein | `None` | Stop-Loss-Preis (absoluter Preis) |
| `tp` | `Optional[float]` | Nein | `None` | Take-Profit-Preis (absoluter Preis) |
| `sl_pips` | `Optional[float]` | Nein | `None` | Stop Loss in Pips vom Einstieg (Alternative zu sl) |
| `tp_pips` | `Optional[float]` | Nein | `None` | Take Profit in Pips vom Einstieg (Alternative zu tp) |
| `comment` | `str` | Nein | `""` | Order-Kommentar (im Terminal sichtbar) |
| `magic` | `int` | Nein | `0` | Magic number zur Order-Identifikation |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `int` | Ticketnummer der Order (eindeutiger Bezeichner) |

**Raises:**

- `ValueError`, wenn Symbol nicht angegeben und kein Standard gesetzt ist
- `RuntimeError`, wenn die Order-Platzierung fehlschlägt (returned_code != 10009)

---

## 🏛️ Grundlagen

**Was sie tut:**

- Platziert eine BUY-LIMIT-Order unter dem aktuellen Kurs
- Setzt SL/TP auf der Pending-Order
- Bei Ausführung der Order werden SL/TP automatisch aktiv
- Unterstützt sowohl absolute Preise als auch Pips vom Einstieg

**Wichtige Verhaltensweisen:**

- Der BUY-LIMIT-Preis muss UNTER dem aktuellen ASK liegen
- SL/TP werden vom Einstiegspreis berechnet (nicht vom aktuellen Kurs)
- BUY: SL unter dem Einstieg, TP über dem Einstieg
- Die Pips-Berechnung verwendet den Einstiegspreis als Referenz
- Die Order bleibt Pending, bis der Kurs erreicht wird

---

## ⚡ Unter der Haube

```
MT5Sugar.buy_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar validiert den Parameter für den Einstiegspreis
2. Falls sl_pips oder tp_pips übergeben wurden, ruft es die Symbolinformationen für den Point-Wert ab
3. Berechnet SL/TP vom Einstiegspreis: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Baut einen OrderSendRequest mit TMT5_ORDER_TYPE_BUY_LIMIT und SL/TP
5. Sendet die Order über Service → Account → gRPC
6. Gibt das Order-Ticket zurück, die Order bleibt Pending

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann zu verwenden

**Verwenden Sie `buy_limit_with_sltp()`, wenn:**

- Sie zu einem niedrigeren Kurs mit automatischem Risikomanagement kaufen möchten
- Sie einen Einstieg mit vordefinierten SL/TP planen
- Sie eine Buy-the-Dip-Strategie mit Absicherung verfolgen
- Sie Orders vor Marktbewegungen einrichten

**Nicht verwenden, wenn:**

- Sie einen sofortigen Einstieg benötigen (verwenden Sie `buy_market_with_sltp()`)
- Sie SL/TP nach Ausführung der Order ändern möchten
- Der Kurs das Limit-Niveau möglicherweise nie erreicht

---

## 🔗 Beispiele

### Beispiel 1: Kauf auf dem Dip mit Absicherung in Pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller ASK: 1.0850
    # BUY LIMIT bei 1.0840 mit SL/TP platzieren
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 Pips unter dem Einstieg 1.0840
        tp_pips=100,  # 100 Pips über dem Einstieg 1.0840
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT Order: #{ticket} bei 1.0840")
    print(f"Bei Ausführung: SL=1.0790, TP=1.0940")
```

### Beispiel 2: Einstieg am Support-Level

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Support bei 1.0820
    support = 1.0820

    # BUY LIMIT am Support mit absoluten SL/TP platzieren
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 Pips unter dem Support
        tp=support + 0.0100,  # TP 100 Pips darüber
        comment="Support bounce"
    )

    print(f"Order an der Unterstützung {support}: #{ticket}")
```

### Beispiel 3: Grid-Trading mit Absicherung

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller ASK: 1.0850
    # Ein Grid aus BUY-LIMIT-Orders darunter platzieren
    base_price = 1.0840
    grid_step = 0.0010  # 10 Pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Grid-Order #{ticket} bei {entry_price}")

    print(f"Grid-Orders gesamt: {len(tickets)}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Verwendung des aktuellen Kurses zur SL/TP-Berechnung**
```python
# FALSCH: SL/TP vom aktuellen Kurs berechnen
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# FEHLER: SL/TP sollten relativ zum Einstieg (1.0840) sein, nicht zum aktuellen Kurs (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # FALSCH: basiert auf dem aktuellen Kurs
    tp=ask + 0.0100   # FALSCH: basiert auf dem aktuellen Kurs
)
```

**Lösung:** Berechnen Sie SL/TP vom Einstiegspreis oder verwenden Sie Pips
```python
entry_price = 1.0840

# Variante 1: Pips verwenden (automatische Berechnung vom Einstieg)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Variante 2: vom Einstiegspreis berechnen
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # vom Einstieg
    tp=entry_price + 0.0100   # vom Einstieg
)
```

**Fallstrick 2: Einstiegspreis über dem aktuellen ASK**
```python
# FEHLER: BUY LIMIT muss UNTER dem aktuellen Kurs liegen
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # über dem aktuellen ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Lösung:** Stellen Sie sicher, dass der Limitpreis unter dem aktuellen ASK liegt
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (darunter)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Fallstrick 3: Vergessene SL/TP-Richtung**
```python
# FEHLER: SL über dem Einstieg, TP unter dem Einstieg (verkehrt herum!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # FALSCH: über dem Einstieg
    tp=1.0830   # FALSCH: unter dem Einstieg
)
```

**Lösung:** BUY = SL darunter, TP darüber
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # unter dem Einstieg
    tp=entry + 0.0100   # über dem Einstieg
)
```

---

## Profi-Tipps

**Tipp 1: Verwenden Sie Pips für saubere Orders**
```python
# Pips berechnen automatisch die korrekten SL/TP vom Einstieg
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # wird 1.0790
    tp_pips=100,  # wird 1.0940
    comment="Clean setup"
)
```

**Tipp 2: Platzieren Sie Orders im Voraus an bekannten Niveaus**
```python
# Wirtschaftskalender: Support bei 1.0820
# Order platzieren, bevor der Markt das Niveau erreicht
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Die Order wartet, bis der Kurs auf 1.0820 fällt
```

**Tipp 3: Prüfen Sie den Order-Status später**
```python
# Order platzieren
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Später: prüfen, ob ausgeführt
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Order #{ticket} ausgeführt und jetzt eine Position")
        break

if not filled:
    print(f"Order #{ticket} noch ausstehend")
```

---

## 📚 Siehe auch

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT mit SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY zum Markt mit SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT ohne SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - SL/TP nach Ausführung ändern
