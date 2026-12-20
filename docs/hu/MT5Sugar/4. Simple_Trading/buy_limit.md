# BUY LIMIT megbízás (`buy_limit`)

> **Sugar metódus:** BUY LIMIT függő megbízást helyez el az aktuális ár alatt.

**API információk:**

* **Metódus:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Visszatér:** Megbízás ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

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

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Kereskedési szimbólum (ha nincs megadva, a default) |
| `volume` | `float` | Nem | `0.01` | Megbízás volumen lotban |
| `price` | `float` | Igen | `0.0` | Limit ár (az aktuális ASK ALATT kell legyen) |
| `comment` | `str` | Nem | `""` | Megbízás megjegyzés (látható a terminálban) |
| `magic` | `int` | Nem | `0` | Magic number a megbízás azonosításához |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `int` | Megbízás ticket szám (egyedi azonosító) |

**Kivételek:**

- `ValueError`, ha nincs szimbólum és nincs default
- `RuntimeError`, ha a elhelyezés sikertelen (`returned_code != 10009`)

---

## 🏛️ Lényeg

**Mit csinál:**

- Függő BUY LIMIT megbízást hoz létre
- Akkor aktiválódik, ha az ASK a megadott szintre esik
- Aktiváláskor automatikusan BUY pozícióvá válik
- Függőben marad aktiválásig vagy törlésig

**Kulcsviselkedések:**

- A BUY LIMIT árnak az aktuális ASK ALATT kell lennie
- Csak a megadott áron vagy jobbon hajtódik végre
- Alacsonyabb áron vételhez (vásárlás a visszahúzódáson)
- Nincs slippage (limit pontos áron tölt)

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. `OrderSendRequest` `TMT5_ORDER_TYPE_BUY_LIMIT`-tel
2. `Service.place_order()`
3. Továbbítás `Account.order_send()`-nek
4. gRPC kérés a terminálnak
5. `returned_code == 10009` ellenőrzés
6. Visszaadja a megbízás ticketet
7. Függőben marad, amíg el nem éri az árat

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `buy_limit()`-et, ha:**

- Alacsonyabb áron akarsz venni (visszahúzódásra vársz)
- Belépést tervezel, mielőtt az ár eléri a szintet
- Kerülni akarod a spread azonnali fizetését
- „Buy the dip” stratégiát implementálsz

**Ne használd, ha:**

- Azonnali pozíció kell (`buy_market()`)
- Az aktuális ár FELETT akarsz venni (`buy_stop()`)
- Az ár soha nem éri el a limitet (fontold a piaci megbízást)

---

## 🔗 Példák

### 1. példa: Alap BUY LIMIT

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

    # Aktuális ASK: 1.0850
    # BUY LIMIT 1.0840-n (aktuális ár alatt)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT order placed: #{ticket}")

# Output:
# BUY LIMIT order placed: #123456791
```

### 2. példa: Több limit (grid)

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

    # Aktuális ár: 1.0850
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} at {price}")

    print(f"Total orders placed: {len(tickets)}")
```

### 3. példa: Feltételes limit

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

    ask = await sugar.get_ask()

    # Limit 20 pip az aktuális ár alatt
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pip alatt

    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT set at {limit_price}")
    else:
        print("Invalid limit price calculated")
```

---

## Gyakori buktatók

**1. buktató: Ár az aktuális ASK felett**
```python
# HIBA: BUY LIMIT az aktuális ár ALATT kell legyen
# Aktuális ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Felette
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Megoldás:** Limit az aktuális ASK alatt
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (alatta)
ticket = await sugar.buy_limit(price=limit_price)
```

**2. buktató: Rossz árformátum**
```python
# HIBA: Pipet adsz meg ár helyett
ticket = await sugar.buy_limit(price=20)  # HIBÁS: 20 nem ár
```

**Megoldás:** Valós ár, ne pip
```python
ask = await sugar.get_ask()  # 1.0850
target = ask - 0.0020  # 20 pip alatt EURUSD-nél
ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Pro tippek

**1. tipp: Szimbólum digits az árprecizitáshoz**
```python
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**2. tipp: Függő megbízások figyelése**
```python
ticket = await sugar.buy_limit(price=1.0840)

orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} still pending")
        break
else:
    print(f"Order {ticket} filled (became position)")
```

**3. tipp: Stop loss kombinálása**
```python
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pip SL
    )
except ValueError:
    print("Order not yet filled")
```

---

## 📚 Lásd még

- [sell_limit](sell_limit.md) — SELL LIMIT függő megbízás
- [buy_stop](buy_stop.md) — BUY STOP függő megbízás
- [buy_market](buy_market.md) — BUY azonnal piacon
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) — BUY LIMIT SL/TP-vel