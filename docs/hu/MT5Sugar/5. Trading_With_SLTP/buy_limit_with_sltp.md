# BUY LIMIT SL/TP-vel (`buy_limit_with_sltp`)

> **Sugar metódus:** BUY LIMIT függő megbízást helyez el Stop Loss-szal és Take Profit-tel.

**API információk:**

* **Metódus:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Visszatér:** Megbízás ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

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

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Kereskedési szimbólum (ha nincs megadva, a default) |
| `volume` | `float` | Nem | `0.01` | Megbízás volumen lotban |
| `price` | `float` | Igen | `0.0` | Limit ár (az aktuális ASK ALATT kell legyen) |
| `sl` | `Optional[float]` | Nem | `None` | Stop Loss ár (abszolút) |
| `tp` | `Optional[float]` | Nem | `None` | Take Profit ár (abszolút) |
| `sl_pips` | `Optional[float]` | Nem | `None` | Stop Loss pipben a belépéstől (`sl` helyett) |
| `tp_pips` | `Optional[float]` | Nem | `None` | Take Profit pipben a belépéstől (`tp` helyett) |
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

- BUY LIMIT megbízást helyez el az aktuális ár alatt
- SL/TP-t a függő megbízásra állít
- Kitöltéskor az SL/TP automatikusan aktív
- Abszolút ár és pip a belépéstől

**Kulcsviselkedések:**

- BUY LIMIT árnak az aktuális ASK ALATT kell lennie
- SL/TP a belépési árból számolódik (nem az aktuális árból)
- BUY: SL alatt, TP felette
- Pip számítás a belépési árat használja referenciának
- Függőben marad az ár eléréséig

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. Belépési ár validálása
2. Pip esetén szimbólum info
3. SL/TP belépésből: SL = price − (pips × point × 10), TP = price + (pips × point × 10)
4. `OrderSendRequest` `TMT5_ORDER_TYPE_BUY_LIMIT` + SL/TP
5. Service → Account → gRPC
6. Megbízás ticket, függő státusz

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `buy_limit_with_sltp()`-t, ha:**

- Alacsonyabb áron akarsz venni automatikus kockázatkezeléssel
- Belépés előre definiált SL/TP-vel
- „Buy the dip” védelemmel
- Megbízások előre ütemezése

**Ne használd, ha:**

- Azonnali belépés kell (`buy_market_with_sltp()`)
- SL/TP-t kitöltés után módosítod
- Az ár soha nem éri el a limitet

---

## 🔗 Példák

### 1. példa: Visszahúzódás vásárlása pip védelemmel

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

    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT order: #{ticket} at 1.0840")
```

### 2. példa: Support szint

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

    support = 1.0820

    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,
        tp=support + 0.0100,
        comment="Support bounce"
    )

    print(f"Order at support {support}: #{ticket}")
```

### 3. példa: Védett grid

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

    base_price = 1.0840
    grid_step = 0.0010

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

    print(f"Total grid orders: {len(tickets)}")
```

---

## Gyakori buktatók

**1. buktató: Aktuális árból számolt SL/TP**
```python
# HIBA: SL/TP a belépéshez (1.0840) kell, nem az aktuális (1.0850) árhoz
ask = await sugar.get_ask()
entry_price = 1.0840
ticket = await sugar.buy_limit_with_sltp(price=entry_price, sl=ask - 0.0050, tp=ask + 0.0100)
```

**Megoldás:** Belépésből vagy pip
```python
ticket = await sugar.buy_limit_with_sltp(price=1.0840, sl_pips=50, tp_pips=100)
```

**2. buktató: Belépési ár az ASK felett**
```python
try:
    ticket = await sugar.buy_limit_with_sltp(price=1.0860, sl_pips=50, tp_pips=100)
except RuntimeError as e:
    print(e)
```

**Megoldás:** Limit az ASK alatt
```python
ask = await sugar.get_ask()
entry_price = ask - 0.0010
ticket = await sugar.buy_limit_with_sltp(price=entry_price, sl_pips=50, tp_pips=100)
```

**3. buktató: SL/TP irány elfelejtése**
```python
ticket = await sugar.buy_limit_with_sltp(price=1.0840, sl=1.0850, tp=1.0830)
```

**Megoldás:** BUY = SL alatt, TP felett
```python
entry = 1.0840
ticket = await sugar.buy_limit_with_sltp(price=entry, sl=entry - 0.0050, tp=entry + 0.0100)
```

---

## Pro tippek

**1. tipp: Pip tiszta beállításhoz**
```python
ticket = await sugar.buy_limit_with_sltp(price=1.0840, volume=0.1, sl_pips=50, tp_pips=100)
```

**2. tipp: Ismert szintek előtt elhelyezés**
```python
ticket = await sugar.buy_limit_with_sltp(price=1.0820, volume=0.1, sl_pips=30, tp_pips=90, comment="Pre-placed at support")
```

**3. tipp: Megbízás státusz később**
```python
ticket = await sugar.buy_limit_with_sltp(price=1.0840, sl_pips=50, tp_pips=100)
# Ellenőrizd, kitöltött-e — lásd az angol példa opened orders/pozíció logikáját
```

---

## 📚 Lásd még

- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SELL LIMIT SL/TP-vel
- [buy_market_with_sltp](buy_market_with_sltp.md) — BUY piacon SL/TP-vel
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) — BUY LIMIT SL/TP nélkül
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — SL/TP módosítása kitöltés után