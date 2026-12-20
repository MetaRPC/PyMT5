# Bilangin ang Bukas na Posisyon (`count_open_positions`)

> **Metodong Sugar:** Ibinabalik ang bilang ng bukas na posisyon (opsyonal na may filter ayon sa simbolo).

**Impormasyon ng API:**

* **Metode:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Ibinabalik:** Bilang ng posisyon bilang integer
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Filter ayon sa simbolo (`None` = bilangin lahat) |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `int` | Bilang ng bukas na posisyon (0 kung wala) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Binibilang ang bukas na posisyon
- Opsyonal na nagfi-filter ayon sa simbolo
- Nagbabalik ng integer na bilang
- Nagbabalik ng 0 kung walang posisyon

**Mahahalagang asal:**

- Walang simbolo: binibilang ang LAHAT ng posisyon
- May simbolo: binibilang lang ang simbolong iyon
- Case-sensitive ang pagtutugma ng simbolo
- Laging integer ang ibinabalik (hindi `None`)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.count_open_positions()
    ↓ tumatawag sa
MT5Service.get_opened_orders(sort_mode=0)
    ↓ binibilang len(position_infos)
    ↓ o sum(1 for pos kung pos.symbol == symbol)
    ↓ nagbabalik ng count
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_opened_orders()`
2. Kung walang simbolo: ibinabalik ang `len(position_infos)`
3. Kung may simbolo: binibilang ang tumutugmang posisyon
4. Nagbabalik ng integer na bilang

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kailan Gamitin

**Gamitin ang `count_open_positions()` kapag:**

- Kailangan ang bilang ng posisyon
- Nililimitahan ang maximum na posisyon
- Pagsubaybay sa bilang ng posisyon
- Estadistika at reporting

**Huwag gamitin kapag:**

- Suriin lang kung mayroon (gamitin ang `has_open_position()`)
- Kailangan ang detalye ng posisyon (gamitin ang `get_open_positions()`)
- Kailangan ang partikular na posisyon (gamitin ang `get_position_by_ticket()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Batayang Bilang ng Posisyon

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Count all positions
    total = await sugar.count_open_positions()
    print(f"Total open positions: {total}")

    # Count by symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Halimbawa 2: Limitahan ang Maximum na Posisyon

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Check before opening
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Opened position #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Maximum positions reached ({max_positions})")
```

### Halimbawa 3: Limitasyon ayon sa Simbolo

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Count EURUSD positions
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Opened {symbol} position ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Max {symbol} positions reached")
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Case-sensitive symbol**
```python
# ERROR: Mahalaga ang laki ng titik (case) ng simbolo
count = await sugar.count_open_positions("eurusd")
# Nagbabalik ng 0 kung ang mga posisyon ay "EURUSD"
```

**Solusyon:** Gamitin ang uppercase na simbolo
```python
count = await sugar.count_open_positions("EURUSD")
```

**Karaniwang Mali 2: Inaasahang None imbes na 0**
```python
# Ang count_open_positions ay nagbabalik ng 0, hindi None
count = await sugar.count_open_positions()

if count:  # Gumagana ito (falsy ang 0)
    print("Have positions")
```

**Solusyon:** Mag-compare nang eksplisito o gamitin ang truthiness
```python
# Parehong gumagana
if count > 0:
    print("Have positions")

if count:
    print("Have positions")
```

**Karaniwang Mali 3: Hindi na-cache ang count**
```python
# Hindi epektibo: paulit-ulit na binibilang sa loop
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Kinukuha ang lahat ng posisyon sa bawat iterasyon
        pass
```

**Solusyon:** I-cache ang count kung maraming beses susuriin
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Gamitin ang naka-cache na halaga
        pass
```

---

## Mga Tip

**Tip 1: Position capacity check**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Ilan pang posisyon ang puwedeng buksan."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Paggamit
remaining = await get_remaining_capacity(sugar)
print(f"Can open {remaining} more positions")
```

**Tip 2: Pagsusuri ng distribusyon ayon sa simbolo**
```python
# Suriin ang distribusyon ng posisyon sa iba't ibang simbolo
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positions")
```

**Tip 3: Maghintay hanggang maabot ang target na bilang**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Maghintay hanggang maabot ang inaasahang bilang ng posisyon."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Reached {current} positions")
            break

        print(f"Waiting... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Tingnan Din

- [has_open_position](has_open_position.md) — suriin kung may bukas na posisyon
- [get_open_positions](get_open_positions.md) — kunin ang lahat ng posisyon
- [get_positions_by_symbol](get_positions_by_symbol.md) — kunin ang symbol positions
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — isara ang lahat
