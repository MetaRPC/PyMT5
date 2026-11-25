# SELL LIMIT mit SL/TP platzieren (`sell_limit_with_sltp`)

> **Sugar-Methode:** Platziert eine SELL-LIMIT-Pending-Order mit Stop Loss und Take Profit.

**API-Informationen:**

* **Methode:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Gibt zurück:** Ticketnummer der Order (`int`)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Ja | `0.0` | Limitpreis (muss ÜBER dem aktuellen BID liegen) |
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

- Platziert eine SELL-LIMIT-Order über dem aktuellen Kurs
- Setzt SL/TP auf der Pending-Order
- Bei Ausführung der Order werden SL/TP automatisch aktiv
- Unterstützt sowohl absolute Preise als auch Pips vom Einstieg

**Wichtige Verhaltensweisen:**

- Der SELL-LIMIT-Preis muss ÜBER dem aktuellen BID liegen
- SL/TP werden vom Einstiegspreis berechnet (nicht vom aktuellen Kurs)
- SELL: SL über dem Einstieg, TP unter dem Einstieg
- Die Pips-Berechnung verwendet den Einstiegspreis als Referenz
- Die Order bleibt Pending, bis der Kurs erreicht wird

---

## ⚡ Unter der Haube

```
MT5Sugar.sell_limit_with_sltp()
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
3. Berechnet SL/TP vom Einstiegspreis: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Baut einen OrderSendRequest mit TMT5_ORDER_TYPE_SELL_LIMIT und SL/TP
5. Sendet die Order über Service → Account → gRPC
6. Gibt das Order-Ticket zurück, die Order bleibt Pending

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wann zu verwenden

**Verwenden Sie `sell_limit_with_sltp()`, wenn:**

- Sie zu einem höheren Kurs mit automatischem Risikomanagement verkaufen möchten
- Sie einen Einstieg mit vordefinierten SL/TP planen
- Sie eine Sell-the-Rally-Strategie mit Absicherung verfolgen
- Sie Orders vor Marktbewegungen einrichten

**Nicht verwenden, wenn:**

- Sie einen sofortigen Einstieg benötigen (verwenden Sie `sell_market_with_sltp()`)
- Sie SL/TP nach Ausführung der Order ändern möchten
- Der Kurs das Limit-Niveau möglicherweise nie erreicht

---

## 🔗 Beispiele

### Beispiel 1: Verkauf in der Rally mit Absicherung in Pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktueller BID: 1.0850
    # SELL LIMIT bei 1.0870 mit SL/TP platzieren
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 Pips über dem Einstieg 1.0870
        tp_pips=100,  # 100 Pips unter dem Einstieg 1.0870
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT Order: #{ticket} bei 1.0870")
    print(f"Bei Ausführung: SL=1.0920, TP=1.0770")
```

### Beispiel 2: Einstieg am Resistance-Level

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

    # Resistance bei 1.0900
    resistance = 1.0900

    # SELL LIMIT am Resistance mit absoluten SL/TP platzieren
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 Pips über dem Resistance
        tp=resistance - 0.0100,  # TP 100 Pips darunter
        comment="Resistance rejection"
    )

    print(f"Order am Widerstand {resistance}: #{ticket}")
```

### Beispiel 3: Gewinnziel-Leiter

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Zuerst eine SELL-Position eröffnen
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Dann SELL-LIMIT-Orders als Gewinnziele platzieren
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 Pips: 0.1 schließen, SL 50
        (0.1, bid + 0.0050, 30),   # +50 Pips: 0.1 schließen, SL 30
        (0.1, bid + 0.0100, 20)    # +100 Pips: 0.1 schließen, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Gewinnziel #{ticket} bei {entry}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Einstiegspreis unter dem aktuellen BID**
```python
# FEHLER: SELL LIMIT muss ÜBER dem aktuellen Kurs liegen
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # unter dem aktuellen BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Lösung:** Stellen Sie sicher, dass der Limitpreis über dem aktuellen BID liegt
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (darüber)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Fallstrick 2: Falsche SL/TP-Richtung für SELL**
```python
# FEHLER: SL unter dem Einstieg, TP über dem Einstieg (verkehrt herum!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # FALSCH: unter dem Einstieg
    tp=1.0900   # FALSCH: über dem Einstieg
)
```

**Lösung:** SELL = SL darüber, TP darunter
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # über dem Einstieg (1.0920)
    tp=entry - 0.0100   # unter dem Einstieg (1.0770)
)
```

**Fallstrick 3: Berechnung vom aktuellen Kurs statt vom Einstieg**
```python
# FALSCH: SL/TP relativ zum aktuellen Kurs, nicht zum Einstieg
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # FALSCH: vom aktuellen Kurs (1.0900)
    tp=bid - 0.0100   # FALSCH: vom aktuellen Kurs (1.0750)
)
# Wenn die Order bei 1.0870 ausgeführt wird, ist der SL nur 30 Pips entfernt!
```

**Lösung:** Pips verwenden oder vom Einstiegspreis berechnen
```python
entry = 1.0870

# Variante 1: Pips verwenden (automatisch)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 Pips vom Einstieg
    tp_pips=100   # 100 Pips vom Einstieg
)

# Variante 2: vom Einstieg berechnen
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # vom Einstieg
    tp=entry - 0.0100   # vom Einstieg
)
```

---

## Profi-Tipps

**Tipp 1: Orders im Voraus an Schlüsselniveaus platzieren**
```python
# Orders platzieren, bevor der Markt das Resistance erreicht
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} Widerstands-Orders platziert")
```

**Tipp 2: Dynamischer SL basierend auf dem Abstand zum Einstieg**
```python
# Engerer SL für nähere Ziele
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # nahes Ziel = enger SL
    (1.0880, 40),  # mittleres Ziel = mittlerer SL
    (1.0900, 50)   # fernes Ziel = weiterer SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Tipp 3: Mit dem Aufstocken der Position kombinieren**
```python
# Kleine Position eröffnen, mit Limits weiter aufstocken
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Weiter aufstocken, wenn der Kurs bis zum Resistance steigt
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 Pips darüber
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Initial: #{initial}, Add-on: #{add_on}")
```

---

## 📚 Siehe auch

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT mit SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL zum Markt mit SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT ohne SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - SL/TP nach Ausführung ändern
