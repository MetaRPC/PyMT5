# BUY pozíció SL/TP-vel (`buy_market_with_sltp`)

> **Sugar metódus:** BUY pozíciót nyit piacon Stop Loss-szal és Take Profit-tel egy hívásban.

**API információk:**

* **Metódus:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Visszatér:** Pozíció ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def buy_market_with_sltp(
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

- BUY pozíciót nyit az aktuális ASK áron
- Automatikusan beállítja a Stop Loss-t és Take Profit-ot
- Támogatja az abszolút árat és a pip jelölést
- Pipből a szimbólum point értékével számít SL/TP-t

**Kulcsviselkedések:**

- BUY: SL a belépés alatt, TP felette
- Használható abszolút ár (`sl`, `tp`) VAGY pip (`sl_pips`, `tp_pips`)
- Pip számítás: `price ± (pips × point × 10)`
- Pip esetén szimbólum infót kér
- Alapértelmezett slippage: 10 pont

---

## ⚡ A motorháztető alatt

```
MT5Sugar.buy_market_with_sltp()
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

1. Tick lekérése (ASK)
2. Pip esetén szimbólum info a point-hoz
3. SL/TP: SL = ask − (pips × point × 10), TP = ask + (pips × point × 10)
4. `OrderSendRequest` SL/TP mezőkkel
5. Service → Account → gRPC
6. Siker esetén ticket szám

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `buy_market_with_sltp()`-t, ha:**

- Kockázatkezelés kell belépéskor (kötelező SL/TP)
- SL/TP-t pipben akarsz megadni (egyszerűbb, mint ár számítás)
- Automatizált stratégia fix kockázat/jutalom aránnyal
- Azonnali védelemmel nyíljon a pozíció

**Ne használd, ha:**

- SL/TP-t később adod hozzá (`buy_market()` + `modify_position_sltp()`)
- Összetett módosítási logika kell
- Kezdetben nincs SL/TP

---

## 🔗 Példák

### 1. példa: Pip használata (ajánlott)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="1:2 risk/reward"
    )

    print(f"BUY position opened: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")
```

### 2. példa: Abszolút árak

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ask = await sugar.get_ask()

    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,
        tp=1.0950,
        comment="Support/Resistance levels"
    )

    print(f"BUY at {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### 3. példa: Kockázatkezelési stratégia

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    balance = await sugar.get_balance()
    risk_amount = balance * 0.01

    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)

    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Position: #{ticket}")
    print(f"Risk: ${risk_amount:.2f} (1% of ${balance})")
    print(f"Volume: {volume:.2f} lots")
```

---

## Gyakori buktatók

**1. buktató: Pip és ár keverése**
```python
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,
    tp_pips=100
)
```

**Megoldás:** Csak pip VAGY csak abszolút ár
```python
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**2. buktató: Rossz SL/TP irány BUY-nál**
```python
# HIBA: SL felette, TP alatta
ticket = await sugar.buy_market_with_sltp(sl=1.0900, tp=1.0800)
```

**Megoldás:** BUY: SL alatt, TP felett
```python
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**3. buktató: SL/TP túl közel a belépéshez**
```python
try:
    ticket = await sugar.buy_market_with_sltp(sl_pips=1, tp_pips=2)
except RuntimeError as e:
    print(e)
```

**Megoldás:** Bróker minimum stop távolság (pl. 20 pip)
```python
ticket = await sugar.buy_market_with_sltp(sl_pips=20, tp_pips=40)
```

---

## Pro tippek

**1. tipp: Gyors 1:2 kockázat/jutalom**
```python
sl_pips = 50
tp_pips = sl_pips * 2
ticket = await sugar.buy_market_with_sltp(volume=0.1, sl_pips=sl_pips, tp_pips=tp_pips)
```

**2. tipp: Pip több szimbólumon**
```python
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(symbol=symbol, volume=0.01, sl_pips=50, tp_pips=100)
```

**3. tipp: Dollár kockázat számítása**
```python
sl_pips = 50
volume = 0.1
risk_dollars = sl_pips * (volume / 0.1) * 1
if risk_dollars <= 100:
    ticket = await sugar.buy_market_with_sltp(volume=volume, sl_pips=sl_pips, tp_pips=sl_pips * 2)
```

---

## 📚 Lásd még

- [sell_market_with_sltp](sell_market_with_sltp.md) — SELL SL/TP-vel
- [buy_limit_with_sltp](buy_limit_with_sltp.md) — BUY LIMIT SL/TP-vel
- [buy_market](../4.%20Simple_Trading/buy_market.md) — BUY SL/TP nélkül
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — SL/TP módosítása nyitás után