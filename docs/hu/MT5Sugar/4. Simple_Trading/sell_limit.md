# SELL LIMIT megbízás (`sell_limit`)

> **Sugar metódus:** SELL LIMIT függő megbízást helyez el az aktuális ár felett.

**API információk:**

* **Metódus:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Visszatér:** Megbízás ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def sell_limit(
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
| `price` | `float` | Igen | `0.0` | Limit ár (az aktuális BID FELETT kell legyen) |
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

- Függő SELL LIMIT megbízást hoz létre
- Akkor aktiválódik, ha a BID eléri a megadott szintet
- Aktiváláskor automatikusan SELL pozícióvá válik
- Függőben marad aktiválásig vagy törlésig

**Kulcsviselkedések:**

- A SELL LIMIT árnak az aktuális BID FELETT kell lennie
- Csak a megadott áron vagy jobbon hajtódik végre
- Magasabb áron eladáshoz (rally eladása)
- Nincs slippage (limit pontos áron tölt)

---

## ⚡ A motorháztető alatt

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. `OrderSendRequest` `TMT5_ORDER_TYPE_SELL_LIMIT`-tel
2.–7. Ugyanaz a lánc, mint a többi függő megbízásnál

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `sell_limit()`-et, ha:**

- Magasabb áron akarsz eladni (rallyra vársz)
- Belépést tervezel a szint elérése előtt
- Emelkedés után esést vársz (csúcs eladása)
- „Sell the rally” stratégiát implementálsz

**Ne használd, ha:**

- Azonnali pozíció kell (`sell_market()`)
- Az aktuális ár ALATT akarsz eladni (`sell_stop()`)
- Az ár soha nem éri el a limitet

---

## 🔗 Példák

### 1. példa: Alap SELL LIMIT

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT order placed: #{ticket}")
```

### 2. példa: Take profit célok

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY position: #{buy_ticket}")

    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),
        (0.1, bid + 0.0050),
        (0.1, bid + 0.0100)
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Profit target #{ticket} at {price}")
```

### 3. példa: Eladás ellenálláson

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
    bid = await sugar.get_bid()

    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT at resistance {resistance}: #{ticket}")

        pips_away = (resistance - bid) / 0.0001
        print(f"Resistance is {pips_away:.1f} pips away")
    else:
        print("Already above resistance level")
```

---

## Gyakori buktatók

**1. buktató: Ár a BID alatt**
```python
try:
    ticket = await sugar.sell_limit(price=1.0840)
except RuntimeError as e:
    print(e)
```

**Megoldás:** Limit a BID felett
```python
bid = await sugar.get_bid()
limit_price = bid + 0.0010
ticket = await sugar.sell_limit(price=limit_price)
```

**2. buktató: BUY zárással való összekeverés**
```python
buy_ticket = await sugar.buy_market()
sell_ticket = await sugar.sell_limit(price=1.0870)
# Ez NEM zárja a BUY-t — új függő SELL LIMIT

await sugar.close_position(buy_ticket)
```

**3. buktató: Túl messze az ártól**
```python
bid = await sugar.get_bid()
ticket = await sugar.sell_limit(price=bid + 0.0500)  # Soha nem töltődhet
```

**Megoldás:** Realisztikus célok (20–50 pip)
```python
realistic_target = bid + 0.0030
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Pro tippek

**1. tipp: Grid eladás**
```python
bid = await sugar.get_bid()
for i in range(1, 6):
    price = bid + (i * 0.0010)
    ticket = await sugar.sell_limit(price=price, volume=0.01, comment=f"Grid sell {i}")
```

**2. tipp: Ellenállás/szintek**
```python
resistance_levels = [1.0900, 1.0950, 1.1000]
bid = await sugar.get_bid()
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(price=level, volume=0.1, comment=f"Resistance at {level}")
        break
```

---

## 📚 Lásd még

- [buy_limit](buy_limit.md) — BUY LIMIT függő megbízás
- [sell_stop](sell_stop.md) — SELL STOP függő megbízás
- [sell_market](sell_market.md) — SELL azonnal piacon
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) — SELL LIMIT SL/TP-vel