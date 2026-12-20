# Várakozás árfrissítésre (`wait_for_price`)

> **Sugar metódus:** Érvényes árfrissítésre vár beállítható időkorláttal.

**API információk:**

* **Metódus:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Visszatér:** `PriceInfo` dataclass, amikor megérkezik az ár
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Szimbólum neve (ha nincs megadva, a default szimbólum) |
| `timeout` | `float` | Nem | `5.0` | Maximális várakozás másodpercben |

---

## Visszatérési érték

| Mező | Típus | Leírás |
|-------|------|-------------|
| `symbol` | `str` | Szimbólum neve |
| `bid` | `float` | Aktuális BID ár (eladási ár) |
| `ask` | `float` | Aktuális ASK ár (vételi ár) |
| `spread` | `float` | Aktuális spread (ask − bid) |
| `time` | `datetime` | Ár időbélyege |

---

## 🏛️ Lényeg

**Mit csinál:**

- Megpróbál árat lekérni a timeout időn belül
- `asyncio.timeout`-tal időkorlátozott művelet
- `TimeoutError`, ha időn belül nem érkezik ár
- Siker esetén `PriceInfo`-t ad vissza

**Kulcsviselkedések:**

- `ValueError`, ha nincs szimbólum és nincs default
- `TimeoutError`, ha lejár a timeout ár érkezése előtt
- Alapértelmezett timeout 5 másodperc
- Belsőleg a `get_price_info()`-t hívja

---

## ⚡ A motorháztető alatt

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. A Sugar timeout kontextussal csomagolja a `get_price_info()`-t
2. Ha ár érkezik timeouton belül, `PriceInfo`-t ad vissza
3. Ha lejár az idő, leíró `TimeoutError`-t dob
4. A timeout mechanizmus megakadályozza a végtelen várakozást

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Belső hívás get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Mikor használd

**Használd a `wait_for_price()`-t, ha:**

- Indításkor biztosítani akarod a piaci kapcsolatot
- Validálni akarod, hogy a szimbólumnak élő árajánlata van
- Ár kell garantált timeouttal
- Robusztus indítási sorozatot építesz

**Ne használd, ha:**

- Tudod, hogy a piac nyitva van (`get_price_info()`)
- Streamelő frissítés kell (pozíció profit streamelés)
- A timeout nem számít (`get_price_info()`)

---

## 🔗 Példák

### 1. példa: Biztonságos kapcsolat indítás

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Legfeljebb 10 másodpercig vár érvényes árra
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Connection validated! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Failed to get price: {e}")
        await sugar.disconnect()
        return

    # Kereskedési logika folytatása
    await sugar.disconnect()
```

### 2. példa: Több szimbólum validálása

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: No quotes available")

    await sugar.disconnect()
```

### 3. példa: Újrapróbálás exponenciális backoff-fal

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Success on attempt {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Attempt {attempt + 1} failed, retrying...")
            timeout *= 2  # Exponenciális backoff

            if attempt == max_attempts - 1:
                print("All attempts failed")

    await sugar.disconnect()
```

---

## Gyakori buktatók

**1. buktató: Túl rövid timeout**
```python
# HIBA: Túl rövid timeout lassú kapcsolatnál
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Érvényes kapcsolatnál is hibázhat
    pass
```

**Megoldás:** Ésszerű timeout (5–10 másodperc)
```python
# Elég idő a hálózatnak és terminálnak
price = await sugar.wait_for_price(timeout=10.0)
```

**2. buktató: Használat piaci zárás alatt**
```python
# Piac zárva, mindig timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Hétvégén/ünnepeken várható
    pass
```

**Megoldás:** Előbb piaci órák ellenőrzése, vagy kezeld a timeoutot
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Market may be closed or symbol unavailable")
```

**3. buktató: TimeoutError kezeletlenül**
```python
# HIBA: Kezeletlen kivétel összeomlasztja a programot
price = await sugar.wait_for_price(timeout=3.0)  # Dobhat!
```

**Megoldás:** Mindig try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Timeout kezelése
    logger.error(f"Price timeout: {e}")
```

---

## Pro tippek

**1. tipp: Kapcsolat validálása connect után**
```python
await sugar.quick_connect("YourBroker-Demo")

# Teljesen működőképes kapcsolat
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Connection ready")
except TimeoutError:
    print("Connection established but no market data")
```

**2. tipp: Piaci órák felismeréséhez**
```python
# Gyors piaci elérhetőség ellenőrzés
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Market {'open' if market_open else 'closed'}")
```

**3. tipp: Szimbólum kiválasztással kombinálva**
```python
# Szimbólum kiválasztása és árajánlat megerősítése
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Árra várás, hogy a kiválasztás működött
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} selected and receiving quotes")
except TimeoutError:
    print(f"{symbol} selection failed or no quotes")
```

---

## 📚 Lásd még

- [get_price_info](get_price_info.md) — Ár lekérése timeout nélkül
- [get_bid](get_bid.md) — Csak BID ár
- [get_ask](get_ask.md) — Csak ASK ár
- [get_spread](get_spread.md) — Csak spread