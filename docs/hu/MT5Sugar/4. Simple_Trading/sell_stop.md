# SELL STOP megbízás (`sell_stop`)

> **Sugar metódus:** SELL STOP függő megbízást helyez el az aktuális ár alatt (lefelé törés belépés).

**API információk:**

* **Metódus:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Visszatér:** Megbízás ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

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

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Kereskedési szimbólum (ha nincs megadva, a default) |
| `volume` | `float` | Nem | `0.01` | Megbízás volumen lotban |
| `price` | `float` | Igen | `0.0` | Stop ár (az aktuális BID ALATT kell legyen) |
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

- Függő SELL STOP megbízást hoz létre
- Akkor aktiválódik, ha a BID a megadott szintre esik
- Aktiváláskor automatikusan SELL pozícióvá válik
- Függőben marad aktiválásig vagy törlésig

**Kulcsviselkedések:**

- A SELL STOP árnak az aktuális BID ALATT kell lennie
- Lefelé törés (support áttörésekor eladás)
- Stop elérésekor piaci végrehajtás
- Trendkövetés és support breakdown stratégiákhoz

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. `OrderSendRequest` `TMT5_ORDER_TYPE_SELL_STOP`-pal
2.–7. Standard place_order lánc

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `sell_stop()`-ot, ha:**

- Support alatti lefelé törést kereskedsz
- Lefelé trendet követsz (momentum eladás)
- Csak irány megerősítésekor akarsz belépni
- Breakdown stratégiát implementálsz

**Ne használd, ha:**

- Azonnali pozíció kell (`sell_market()`)
- Magasabb áron akarsz eladni (`sell_limit()`)
- Az ár visszafordulhat a stop előtt
- Oldalazó piacban (hamis törések)

---

## 🔗 Példák

### 1. példa: Alap breakdown belépés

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

    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP order placed: #{ticket}")
```

### 2. példa: Több support szint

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

    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        stop_price = support - 0.0005

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP at {stop_price}: #{ticket}")

    print(f"Total breakdown orders: {len(tickets)}")
```

### 3. példa: Lefelé trend SELL STOP-pal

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

    bid = await sugar.get_bid()
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP at {stop_price} (confirms downtrend)")
    print(f"Order: #{ticket}")
```

---

## Gyakori buktatók

**1. buktató: Ár a BID felett**
```python
try:
    ticket = await sugar.sell_stop(price=1.0860)
except RuntimeError as e:
    print(e)
```

**Megoldás:** Stop a BID alatt
```python
bid = await sugar.get_bid()
stop_price = bid - 0.0020
ticket = await sugar.sell_stop(price=stop_price)
```

**2. buktató: SELL STOP és SELL LIMIT összekeverése**
```python
# LIMIT: eladás FELETT | STOP: eladás ALATT
sell_limit = await sugar.sell_limit(price=1.0870)
sell_stop = await sugar.sell_stop(price=1.0830)
```

**3. buktató: Hamis törések** — buffer a support alatt
```python
support = 1.0830
buffer = 0.0005
stop_price = support - buffer
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Pro tippek

**1. tipp: Napi minimum**
```python
yesterday_low = 1.0835
stop_price = yesterday_low - 0.0005
ticket = await sugar.sell_stop(price=stop_price, volume=0.1, comment="Below yesterday low")
```

**2. tipp: Több idősík support**
```python
main_support = min(1.0830, 1.0840, 1.0845)
stop_price = main_support - 0.0005
ticket = await sugar.sell_stop(price=stop_price, comment="Multi-timeframe breakdown")
```

---

## 📚 Lásd még

- [buy_stop](buy_stop.md) — BUY STOP függő megbízás
- [sell_limit](sell_limit.md) — SELL LIMIT függő megbízás
- [sell_market](sell_market.md) — SELL azonnal piacon