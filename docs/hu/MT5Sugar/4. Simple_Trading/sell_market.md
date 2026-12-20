# SELL pozíció nyitása piacon (`sell_market`)

> **Sugar metódus:** SELL pozíciót nyit az aktuális piaci áron egy hívásban.

**API információk:**

* **Metódus:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Visszatér:** Pozíció ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Kereskedési szimbólum (ha nincs megadva, a default) |
| `volume` | `float` | Nem | `0.01` | Pozíció volumen lotban |
| `comment` | `str` | Nem | `""` | Megbízás megjegyzés (látható a terminálban) |
| `magic` | `int` | Nem | `0` | Magic number a megbízás azonosításához |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `int` | Pozíció ticket szám (egyedi azonosító) |

**Kivételek:**

- `ValueError`, ha nincs szimbólum és nincs default
- `RuntimeError`, ha a végrehajtás sikertelen (`returned_code != 10009`)

---

## 🏛️ Lényeg

**Mit csinál:**

- Aktuális BID árat kér le a terminálból
- SELL piaci megbízás kérést hoz létre
- 10 pont slippage toleranciával hajtja végre
- Siker esetén ticket számot ad vissza

**Kulcsviselkedések:**

- SELL = profit, ha az ár ESik
- BID árat használ (alacsonyabb ár)
- Alapértelmezett slippage: 10 pont
- Hiba esetén kivételt dob
- A pozíció azonnal piacon nyílik

---

## ⚡ A motorháztető alatt

```
MT5Sugar.sell_market()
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

**Hívási lánc:**

1. A Sugar tick-et kér a Service rétegen keresztül
2. `OrderSendRequest`-et épít `TMT5_ORDER_TYPE_SELL`-lel
3. Meghívja a `Service.place_order()`-t
4. A Service továbbítja az `Account.order_send()`-nek
5. Az Account gRPC kérést küld a terminálnak
6. A Sugar ellenőrzi: `returned_code == 10009` (TRADE_RETCODE_DONE)
7. Visszaadja a ticket számot a `result.order`-ből

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `sell_market()`-et, ha:**

- Az ár ESÉSÉT várod
- Azonnali végrehajtás kell
- Nincs szükség SL/TP-re belépéskor (egyszerű belépés)
- Alap kereskedési stratégiát építesz

**Ne használd, ha:**

- SL/TP kell belépéskor (`sell_market_with_sltp()`)
- Konkrét áron akarsz belépni (`sell_limit()` vagy `sell_stop()`)
- A piac zárva vagy illikvid
- Az ár túl gyorsan mozog (fontold a függő megbízásokat)

---

## 🔗 Példák

### 1. példa: Alap SELL pozíció

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SELL pozíció alapértelmezett volumennel (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Position opened: #{ticket}")

# Output:
# Position opened: #123456790
```

### 2. példa: SELL egyedi paraméterekkel

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 0.1 lot SELL GBPUSD-n
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### 3. példa: Hedging (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Ellentétes pozíciók hedginghez
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge opened: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Nyereséges oldal későbbi zárása
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")

    except RuntimeError as e:
        print(f"Hedging failed: {e}")
```

---

## Gyakori buktatók

**1. buktató: BUY és SELL összekeverése**
```python
# HIBÁS: Azt hiszed, a SELL „eladás zárásra”
# A SELL ÚJ pozíciót nyit, ami eső árból profitál
ticket = await sugar.sell_market()  # Új SELL pozíció

# Pozíció zárásához close_position()
await sugar.close_position(ticket)
```

**Megoldás:** SELL = short pozíció nyitása
```python
# Short (SELL) pozíció nyitása
sell_ticket = await sugar.sell_market()  # Profit, ha az ár esik

# Zárás
await sugar.close_position(sell_ticket)
```

**2. buktató: ASK helyett BID**
```python
# SELL BID árat használ (alacsonyabb)
# Ha BID=1.08430, ASK=1.08445
# SELL 1.08430-on nyílik (BID)
# Profit, ha az ár 1.08430 alá esik
```

**Megoldás:** SELL = BID, BUY = ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL BID-en nyílik
sell_ticket = await sugar.sell_market()  # 1.08430-on
```

**3. buktató: Rossz profitirány elvárás**
```python
# HIBÁS: Profitot vársz emelkedéskor
ticket = await sugar.sell_market()
# Ár: 1.0843 → 1.0850
# Eredmény: VESZTESÉG (nem profit)

# HELYES: Profit eséskor
ticket = await sugar.sell_market()
# Ár: 1.0843 → 1.0835
# Eredmény: PROFIT
```

---

## Pro tippek

**1. tipp: Trend ellenőrzése SELL előtt**
```python
# Egyszerű mozgóátlag keresztezés
current_price = await sugar.get_bid()

# SELL, ha az ár a mozgóátlag alatt (lefelé trend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**2. tipp: Pozíció monitorozással**
```python
import asyncio

# SELL nyitása és profit figyelése
ticket = await sugar.sell_market(volume=0.1)

# Profit pollolása a célig
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # pozíció már nincs nyitva
    print(f"Current profit: ${pos.profit:.2f}")

    # Zárás, ha elérted a célt
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**3. tipp: Spread ellenőrzés SELL előtt**
```python
# Szűk spread SELL előtt
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pip EURUSD-nél
    ticket = await sugar.sell_market()
else:
    print(f"Spread too wide for SELL: {spread}")
```

---

## 📚 Lásd még

- [buy_market](buy_market.md) — BUY pozíció piacon
- [sell_limit](sell_limit.md) — SELL LIMIT függő megbízás
- [sell_stop](sell_stop.md) — SELL STOP függő megbízás
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) — SELL SL/TP-vel
- [close_position](../6.%20Position_Management/close_position.md) — Pozíció zárása ticket alapján