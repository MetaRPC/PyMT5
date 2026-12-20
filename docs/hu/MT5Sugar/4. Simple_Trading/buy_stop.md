# BUY STOP megbízás (`buy_stop`)

> **Sugar metódus:** BUY STOP függő megbízást helyez el az aktuális ár felett (breakout belépés).

**API információk:**

* **Metódus:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Visszatér:** Megbízás ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def buy_stop(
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
| `price` | `float` | Igen | `0.0` | Stop ár (az aktuális ASK FELETT kell legyen) |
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

- Függő BUY STOP megbízást hoz létre
- Akkor aktiválódik, ha az ASK eléri a megadott szintet
- Aktiváláskor automatikusan BUY pozícióvá válik
- Függőben marad aktiválásig vagy törlésig

**Kulcsviselkedések:**

- A BUY STOP árnak az aktuális ASK FELETT kell lennie
- Breakout kereskedéshez (ellenállás áttörésekor vétel)
- Stop elérésekor piaci végrehajtás (nem pontos áron)
- Trendkövető stratégiákhoz hasznos

---

## ⚡ A motorháztető alatt

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. `OrderSendRequest` `TMT5_ORDER_TYPE_BUY_STOP`-pal
2. `Service.place_order()`
3. Továbbítás `Account.order_send()`-nek
4. gRPC kérés a terminálnak
5. `returned_code == 10009` ellenőrzés
6. Visszaadja a megbízás ticketet
7. Függőben marad a stop szint eléréséig

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `buy_stop()`-ot, ha:**

- Ellenállás feletti breakoutot kereskedsz
- Felfelé trendet követsz (momentum vétel)
- Csak irány megerősítésekor akarsz belépni
- Breakout stratégiát implementálsz

**Ne használd, ha:**

- Azonnali pozíció kell (`buy_market()`)
- Alacsonyabb áron akarsz venni (`buy_limit()`)
- Az ár visszafordulhat a stop előtt
- Oldalazó piacban (hamis kitörések)

---

## 🔗 Példák

### 1. példa: Alap breakout belépés

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuális ASK: 1.0850
    # Ellenállás 1.0870-n
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP order placed: #{ticket}")

# Output:
# BUY STOP order placed: #123456793
```

### 2. példa: Több breakout szint

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        stop_price = resistance + 0.0005  # 5 pip felette

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP at {stop_price}: #{ticket}")

    print(f"Total breakout orders: {len(tickets)}")
```

### 3. példa: Trendkövetés BUY STOP-pal

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ask = await sugar.get_ask()

    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pip felette

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP at {stop_price} (confirms uptrend)")
    print(f"Order: #{ticket}")
```

---

## Gyakori buktatók

**1. buktató: Ár az aktuális ASK alatt**
```python
# HIBA: BUY STOP az aktuális ár FELETT kell legyen
try:
    ticket = await sugar.buy_stop(price=1.0840)
except RuntimeError as e:
    print(e)
```

**Megoldás:** Stop az aktuális ASK felett
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870
ticket = await sugar.buy_stop(price=stop_price)
```

**2. buktató: BUY STOP és BUY LIMIT összekeverése**
```python
# BUY LIMIT: vétel ALATT (jobb ár)
# BUY STOP: vétel FELETT (breakout)

buy_limit = await sugar.buy_limit(price=1.0840)
buy_stop = await sugar.buy_stop(price=1.0870)
```

**3. buktató: Hamis kitörések**
```python
# Ár eléri a stopot, majd visszafordul — azonnali veszteség
ticket = await sugar.buy_stop(price=1.0870)
```

**Megoldás:** Buffer a jelentős szinten túl
```python
resistance = 1.0870
buffer = 0.0005
stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Pro tippek

**1. tipp: Stop loss kombinálása**
```python
stop_price = 1.0870
ticket = await sugar.buy_stop(price=stop_price)
# Kitöltés után SL hozzáadása modify_position_sltp()-vel
```

**2. tipp: Napi maximum**
```python
yesterday_high = 1.0865
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Lásd még

- [sell_stop](sell_stop.md) — SELL STOP függő megbízás
- [buy_limit](buy_limit.md) — BUY LIMIT függő megbízás
- [buy_market](buy_market.md) — BUY azonnal piacon