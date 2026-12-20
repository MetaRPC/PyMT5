# Teljes árinformáció lekérése (`get_price_info`)

> **Sugar metódus:** Teljes áradatot ad vissza (BID, ASK, spread, időbélyeg) egy hívásban.

**API információk:**

* **Metódus:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Visszatér:** `PriceInfo` dataclass bid, ask, spread, time, symbol mezőkkel
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Szimbólum neve (ha nincs megadva, a default szimbólum) |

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

- Teljes tick adatot kér le az MT5 terminálból
- Automatikusan kiszámítja a spreadet
- Strukturált `PriceInfo` dataclass-t ad vissza
- Ha nincs szimbólum megadva, a default szimbólumot használja

**Kulcsviselkedések:**

- `ValueError`, ha nincs szimbólum és nincs default beállítva
- Valós idejű piaci adatot ad vissza
- A spread számított (nem a terminál spread mezőjéből)

---

## ⚡ A motorháztető alatt

```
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

1. A Sugar validálja a szimbólumot (default vagy hiba)
2. A Service tick-et kér az Account rétegen keresztül
3. Az Account gRPC kérést küld a terminálnak
4. A Sugar `PriceInfo` dataclassba csomagolja az eredményt számított spreaddel

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Mikor használd

**Használd a `get_price_info()`-t, ha:**

- Teljes ár pillanatkép kell időbélyeggel
- Ármonitorozó rendszert építesz
- Pontos idővel kell naplózni az árat
- Strukturált adat kell külön hívások helyett

**Ne használd, ha:**

- Csak BID vagy ASK kell (`get_bid()` vagy `get_ask()`)
- Csak spread kell (`get_spread()`)
- Streamelő frissítés kell (helyette pozíció profit streamelés)

---

## 🔗 Példák

### 1. példa: Alap árinformáció

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Teljes árinformáció
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Time: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### 2. példa: Ár adott szimbólumra

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Több szimbólum ára
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### 3. példa: Árnaplózási rendszer

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Árak naplózása 5 másodpercenként
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Gyakori buktatók

**1. buktató: Nincs default szimbólum**
```python
# HIBA: Nincs megadva szimbólum
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # ValueError-t dob
```

**Megoldás:** Mindig adj meg szimbólumot vagy állíts defaultot
```python
# 1. lehetőség: default
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# 2. lehetőség: explicit megadás
price = await sugar.get_price_info("EURUSD")
```

**2. buktató: Elavult áradat használata**
```python
# Az ár pillanatkép, nem élő frissítés
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 60 másodperccel ezelőtti ár
```

**Megoldás:** Használat előtt mindig friss adatot kérj
```python
# Új pillanatkép, amikor kell
price = await sugar.get_price_info()
print(price.bid)  # Aktuális ár
```

---

## Pro tippek

**1. tipp: Strukturált adat könnyű eléréshez**

```python
price = await sugar.get_price_info()

# Tiszta hozzáférés minden mezőhöz
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**2. tipp: Árvalidáláshoz**

```python
price = await sugar.get_price_info()

# Túl széles spread ellenőrzése
if price.spread > 0.0005:  # 5 pip EURUSD-nél
    print(f"Warning: Wide spread detected ({price.spread})")
```

**3. tipp: Szimbólum infóval kombinálva**

```python
# Ár és számítás számladevizában
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Ár formázása a szimbólum digits szerint
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Lásd még

- [get_bid](get_bid.md) — Csak BID ár
- [get_ask](get_ask.md) — Csak ASK ár
- [get_spread](get_spread.md) — Csak spread
- [wait_for_price](wait_for_price.md) — Várakozás árfrissítésre időkorláttal