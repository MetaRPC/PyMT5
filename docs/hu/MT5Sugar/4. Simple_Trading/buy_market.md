# BUY pozíció nyitása piacon (`buy_market`)

> **Sugar metódus:** BUY pozíciót nyit az aktuális piaci áron egy hívásban.

**API információk:**

* **Metódus:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Visszatér:** Pozíció ticket szám (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def buy_market(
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

- Aktuális ASK árat kér le a terminálból
- BUY piaci megbízás kérést hoz létre
- 10 pont slippage toleranciával hajtja végre
- Siker esetén ticket számot ad vissza

**Kulcsviselkedések:**

- BUY = profit, ha az ár EMELKEDIK
- ASK árat használ (magasabb ár)
- Alapértelmezett slippage: 10 pont
- Hiba esetén kivételt dob
- A pozíció azonnal piacon nyílik

---

## ⚡ A motorháztető alatt

```
MT5Sugar.buy_market()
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
2. `OrderSendRequest`-et épít `TMT5_ORDER_TYPE_BUY`-val
3. Meghívja a `Service.place_order()`-t
4. A Service továbbítja az `Account.order_send()`-nek
5. Az Account gRPC kérést küld a terminálnak
6. A Sugar ellenőrzi: `returned_code == 10009` (TRADE_RETCODE_DONE)
7. Visszaadja a ticket számot a `result.order`-ből

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `buy_market()`-et, ha:**

- Az ár EMELKEDÉSÉT várod
- Azonnali végrehajtás kell
- Nincs szükség SL/TP-re belépéskor (egyszerű belépés)
- Alap kereskedési stratégiát építesz

**Ne használd, ha:**

- SL/TP kell belépéskor (`buy_market_with_sltp()`)
- Konkrét áron akarsz belépni (`buy_limit()` vagy `buy_stop()`)
- A piac zárva vagy illikvid
- Az ár túl gyorsan mozog (fontold a függő megbízásokat)

---

## 🔗 Példák

### 1. példa: Alap BUY pozíció

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY pozíció alapértelmezett volumennel (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Position opened: #{ticket}")

# Output:
# Position opened: #123456789
```

### 2. példa: BUY egyedi paraméterekkel

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 0.1 lot BUY GBPUSD-n
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### 3. példa: Hibakezelés

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Success! Ticket: {ticket}")

        # Egyenleg trade után
        balance = await sugar.get_balance()
        print(f"New balance: ${balance}")

    except RuntimeError as e:
        print(f"Order failed: {e}")
        # Sikertelenség kezelése (pl. nincs elég margin, piac zárva)
```

---

## Gyakori buktatók

**1. buktató: Nincs megadva szimbólum**
```python
# HIBA: Nincs default szimbólum
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # ValueError
```

**Megoldás:** Állíts defaultot vagy add meg explicit a szimbólumot
```python
# 1. lehetőség: default
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# 2. lehetőség: explicit
ticket = await sugar.buy_market(symbol="EURUSD")
```

**2. buktató: Elégtelen margin**
```python
# HIBA: A számla marginjánál nagyobb pozíció
try:
    ticket = await sugar.buy_market(volume=10.0)  # Túl nagy
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Megoldás:** Kereskedés előtt szabad margin
```python
free_margin = await sugar.get_free_margin()
# Biztonságos volumen a szabad margin alapján
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**3. buktató: Zárt piac**
```python
# HIBA: Hétvégén vagy ünnepnapon
try:
    ticket = await sugar.buy_market()  # Piac zárva
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Megoldás:** Piaci órák ellenőrzése vagy kecses hibakezelés
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Market closed, will retry later")
    else:
        raise
```

---

## Pro tippek

**1. tipp: Mentsd a ticketet későbbi műveletekhez**
```python
# Pozíció nyitása és ticket mentése
ticket = await sugar.buy_market(volume=0.1)

# Később: ezt a pozíciót zárni
await sugar.close_position(ticket)
```

**2. tipp: Magic number csoportosításhoz**
```python
# 1. stratégia magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# 2. stratégia magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Csak az 1. stratégia trade-jei magic szűréssel
```

**3. tipp: Ár ellenőrzése nyitás előtt**
```python
# Ésszerű belépési ár
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Csak szűk spread mellett
if spread < 0.0005:  # 5 pip EURUSD-nél
    ticket = await sugar.buy_market()
else:
    print(f"Spread too wide: {spread}")
```

---

## 📚 Lásd még

- [sell_market](sell_market.md) — SELL pozíció piacon
- [buy_limit](buy_limit.md) — BUY LIMIT függő megbízás
- [buy_stop](buy_stop.md) — BUY STOP függő megbízás
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — BUY SL/TP-vel
- [close_position](../6.%20Position_Management/close_position.md) — Pozíció zárása ticket alapján