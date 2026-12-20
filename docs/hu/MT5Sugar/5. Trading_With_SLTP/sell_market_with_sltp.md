# SELL pozíció SL/TP-vel (`sell_market_with_sltp`)

> **Sugar metódus:** SELL pozíciót nyit piacon Stop Loss-szal és Take Profit-tel egy hívásban.

**API információk:**

* **Metódus:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Visszatér:** Pozíció ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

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

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Kereskedési szimbólum (ha nincs megadva, a default) |
| `volume` | `float` | Nem | `0.01` | Pozíció volumen lotban |
| `sl` | `Optional[float]` | Nem | `None` | Stop Loss ár (abszolút ár) |
| `tp` | `Optional[float]` | Nem | `None` | Take Profit ár (abszolút ár) |
| `sl_pips` | `Optional[float]` | Nem | `None` | Stop Loss pipben (`sl` helyett) |
| `tp_pips` | `Optional[float]` | Nem | `None` | Take Profit pipben (`tp` helyett) |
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

- SELL pozíciót nyit az aktuális BID áron
- Automatikusan beállítja a Stop Loss-t és Take Profit-ot
- Támogatja az abszolút árat és a pip jelölést
- Pipből a szimbólum point értékével számít SL/TP-t

**Kulcsviselkedések:**

- SELL: SL a belépés felett, TP alatta
- Abszolút ár (`sl`, `tp`) VAGY pip (`sl_pips`, `tp_pips`)
- Pip számítás: SL = bid + (pips × point × 10), TP = bid − (pips × point × 10)
- Pip esetén szimbólum infót kér
- Alapértelmezett slippage: 10 pont

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. Tick (BID) lekérése
2. Pip esetén szimbólum info
3. SL/TP számítás
4. `OrderSendRequest` SL/TP-vel
5. Service → Account → gRPC
6. Ticket visszaadása

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `sell_market_with_sltp()`-t, ha:**

- Kockázatkezelés kell belépéskor
- SL/TP pipben egyszerűbb
- Automatizált stratégia fix R/R-rel
- Eső árat vársz meghatározott kockázattal

**Ne használd, ha:**

- SL/TP-t később adod hozzá (`sell_market()` + `modify_position_sltp()`)
- Összetett módosítási logika
- Nincs szükség kezdeti SL/TP-re

---

## 🔗 Példák

### 1. példa: Pip (ajánlott)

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

    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="1:2 risk/reward"
    )

    print(f"SELL position opened: #{ticket}")
```

### 2. példa: Abszolút árak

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

    bid = await sugar.get_bid()

    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,
        tp=1.0750,
        comment="Resistance/Support levels"
    )

    print(f"SELL at {bid}")
```

### 3. példa: Lefelé trend stratégia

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

    bid = await sugar.get_bid()

    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,
        tp_pips=120,
        comment="Downtrend continuation"
    )

    floating_profit = await sugar.get_floating_profit()
    print(f"Current P&L: ${floating_profit:.2f}")
```

---

## Gyakori buktatók

**1. buktató: Rossz SL/TP irány SELL-nél**
```python
ticket = await sugar.sell_market_with_sltp(sl=1.0800, tp=1.0900)
```

**Megoldás:** SELL: SL felett, TP alatt
```python
ticket = await sugar.sell_market_with_sltp(sl=1.0900, tp=1.0750)
```

**2. buktató: BUY és SELL SL/TP logika összekeverése**
```python
# BUY: SL alatt, TP felett
buy_ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# SELL: ellentétes!
sell_ticket = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

**3. buktató: Ugyanazok az abszolút árak mozgó piacon**
```python
ticket1 = await sugar.sell_market_with_sltp(sl=1.0900, tp=1.0750)
# Később ugyanaz érvénytelenül távol lehet
```

**Megoldás:** Pip konzisztens viselkedéshez
```python
ticket = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Pro tippek

**1. tipp: Jobb belépésre várás**
```python
initial_bid = await sugar.get_bid()
await asyncio.sleep(60)
new_bid = await sugar.get_bid()
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(volume=0.1, sl_pips=50, tp_pips=100)
```

**2. tipp: Ellenállás szintek**
```python
resistance = 1.0900
bid = await sugar.get_bid()
if abs(bid - resistance) < 0.0010:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,
        tp=resistance - 0.0100,
    )
```

**3. tipp: Több pozíció különböző TP-vel**
```python
tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)
    ticket = await sugar.sell_market_with_sltp(volume=0.01, sl_pips=50, tp_pips=tp_pips)
    tickets.append(ticket)
```

---

## 📚 Lásd még

- [buy_market_with_sltp](buy_market_with_sltp.md) — BUY SL/TP-vel
- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SELL LIMIT SL/TP-vel
- [sell_market](../4.%20Simple_Trading/sell_market.md) — SELL SL/TP nélkül
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — SL/TP módosítása nyitás után