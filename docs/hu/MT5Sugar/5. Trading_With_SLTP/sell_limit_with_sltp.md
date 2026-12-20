# SELL LIMIT SL/TP-vel (`sell_limit_with_sltp`)

> **Sugar metódus:** SELL LIMIT függő megbízást helyez el Stop Loss-szal és Take Profit-tel.

**API információk:**

* **Metódus:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Visszatér:** Megbízás ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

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

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Kereskedési szimbólum (ha nincs megadva, a default) |
| `volume` | `float` | Nem | `0.01` | Megbízás volumen lotban |
| `price` | `float` | Igen | `0.0` | Limit ár (az aktuális BID FELETT kell legyen) |
| `sl` | `Optional[float]` | Nem | `None` | Stop Loss ár (abszolút) |
| `tp` | `Optional[float]` | Nem | `None` | Take Profit ár (abszolút) |
| `sl_pips` | `Optional[float]` | Nem | `None` | Stop Loss pipben a belépéstől |
| `tp_pips` | `Optional[float]` | Nem | `None` | Take Profit pipben a belépéstől |
| `comment` | `str` | Nem | `""` | Megbízás megjegyzés (látható a terminálban) |
| `magic` | `int` | Nem | `0` | Magic number a megbízás azonosításához |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `int` | Megbízás ticket szám (egyedi azonosító) |

**Kivételek:**

- `ValueError`, ha nincs szimbólum és nincs default
- `RuntimeError`, ha az elhelyezés sikertelen (`returned_code != 10009`)

---

## 🏛️ Lényeg

**Mit csinál:**

- SELL LIMIT megbízást helyez el az aktuális ár felett
- SL/TP-t a függő megbízásra állít
- Kitöltéskor az SL/TP automatikusan aktív
- Abszolút ár és pip a belépéstől

**Kulcsviselkedések:**

- SELL LIMIT árnak a BID FELETT kell lennie
- SL/TP a belépési árból számolódik
- SELL: SL felett, TP alatt
- Pip számítás a belépési árat használja
- Függőben marad az ár eléréséig

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. Belépési ár validálása
2. Pip esetén szimbólum info
3. SL = price + (pips × point × 10), TP = price − (pips × point × 10)
4. `TMT5_ORDER_TYPE_SELL_LIMIT` + SL/TP
5. Service → Account → gRPC
6. Függő megbízás ticket

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `sell_limit_with_sltp()`-t, ha:**

- Magasabb áron akarsz eladni automatikus kockázatkezeléssel
- Belépés előre definiált SL/TP-vel
- „Sell the rally” védelemmel
- Megbízások előre ütemezése

**Ne használd, ha:**

- Azonnali belépés kell (`sell_market_with_sltp()`)
- SL/TP-t kitöltés után módosítod
- Az ár soha nem éri el a limitet

---

## 🔗 Példák

### 1. példa: Rally eladása pip védelemmel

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

    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT order: #{ticket} at 1.0870")
```

### 2. példa: Ellenállás szint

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

    resistance = 1.0900

    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,
        tp=resistance - 0.0100,
        comment="Resistance rejection"
    )

    print(f"Order at resistance {resistance}: #{ticket}")
```

### 3. példa: Profit cél létra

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

    sell_ticket = await sugar.sell_market(volume=0.3)

    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030, 50),
        (0.1, bid + 0.0050, 30),
        (0.1, bid + 0.0100, 20)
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
```

---

## Gyakori buktatók

**1. buktató: Belépési ár a BID alatt**
```python
try:
    ticket = await sugar.sell_limit_with_sltp(price=1.0840, sl_pips=50, tp_pips=100)
except RuntimeError as e:
    print(e)
```

**Megoldás:** Limit a BID felett
```python
bid = await sugar.get_bid()
entry_price = bid + 0.0020
ticket = await sugar.sell_limit_with_sltp(price=entry_price, sl_pips=50, tp_pips=100)
```

**2. buktató: Rossz SL/TP irány SELL-nél**
```python
ticket = await sugar.sell_limit_with_sltp(price=1.0870, sl=1.0850, tp=1.0900)
```

**Megoldás:** SELL = SL felett, TP alatt
```python
entry = 1.0870
ticket = await sugar.sell_limit_with_sltp(price=entry, sl=entry + 0.0050, tp=entry - 0.0100)
```

**3. buktató: Aktuális árhoz viszonyított SL/TP**
```python
bid = await sugar.get_bid()
entry = 1.0870
ticket = await sugar.sell_limit_with_sltp(price=entry, sl=bid + 0.0050, tp=bid - 0.0100)
```

**Megoldás:** Pip vagy belépésből számítás
```python
ticket = await sugar.sell_limit_with_sltp(price=1.0870, sl_pips=50, tp_pips=100)
```

---

## Pro tippek

**1. tipp: Előre elhelyezés kulcsszinteken**
```python
resistances = [1.0900, 1.0950, 1.1000]
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(price=resistance, volume=0.01, sl_pips=50, tp_pips=100)
```

**2. tipp: Dinamikus SL a távolságtól**
```python
targets = [(1.0860, 30), (1.0880, 40), (1.0900, 50)]
for entry, sl_pips in targets:
    await sugar.sell_limit_with_sltp(price=entry, volume=0.01, sl_pips=sl_pips, tp_pips=100)
```

**3. tipp: Pozíció skálázás limit megbízással**
```python
initial = await sugar.sell_market_with_sltp(volume=0.05, sl_pips=50, tp_pips=150)
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(price=bid + 0.0020, volume=0.05, sl_pips=50, tp_pips=150)
```

---

## 📚 Lásd még

- [buy_limit_with_sltp](buy_limit_with_sltp.md) — BUY LIMIT SL/TP-vel
- [sell_market_with_sltp](sell_market_with_sltp.md) — SELL piacon SL/TP-vel
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) — SELL LIMIT SL/TP nélkül
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — SL/TP módosítása kitöltés után