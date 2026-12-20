# Suriin kung May Bukas na Posisyon (`has_open_position`)

> **Metodong Sugar:** Mabilis na suriin kung may bukas na posisyon (opsyonal na may filter ayon sa simbolo).

**Impormasyon ng API:**

* **Metode:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Ibinabalik:** `True` kung may posisyon, `False` kung wala
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Filter ayon sa simbolo (`None` = anumang simbolo) |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `bool` | `True` kung may posisyon (tumutugma sa filter), `False` kung wala |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Sinusuri kung may bukas na posisyon
- Opsyonal na nagfi-filter ayon sa simbolo
- Nagbabalik ng boolean (`True`/`False`)
- Mabilis na check nang hindi kinukuha ang buong detalye

**Mahahalagang asal:**

- Walang simbolo: sinusuri ang anumang bukas na posisyon
- May simbolo: posisyon lang para sa simbolong iyon
- Case-sensitive ang pagtutugma ng simbolo
- Nagbabalik ng `False` kung walang posisyon

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.has_open_position()
    ↓ tumatawag sa
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sinusuri len(position_infos) > 0
    ↓ o any(pos.symbol == symbol)
    ↓ nagbabalik ng boolean
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_opened_orders()`
2. Kung walang simbolo: sinusuri kung `len(position_infos) > 0`
3. Kung may simbolo: sinusuri kung may tumutugmang posisyon
4. Nagbabalik ng `True` kung nahanap, `False` kung hindi

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kailan Gamitin

**Gamitin ang `has_open_position()` kapag:**

- Mabilis na suriin kung mayroon bago ang operasyon
- Pag-validate na walang posisyon bago kumilos
- Kondisyonal na logic batay sa posisyon
- Mga pre-flight check

**Huwag gamitin kapag:**

- Kailangan ang bilang ng posisyon (gamitin ang `count_open_positions()`)
- Kailangan ang detalye ng posisyon (gamitin ang `get_open_positions()`)
- Kailangan ang partikular na posisyon (gamitin ang `get_position_by_ticket()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Suriin Bago Magbukas

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Magbukas lang kung walang posisyon
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Nabuksan ang posisyon #{ticket}")
    else:
        print("May bukas na posisyon na, laktawan")
```

### Halimbawa 2: Suriin ayon sa Simbolo

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Suriin ang partikular na simbolo
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Posisyong EURUSD: {'Oo' if has_eurusd else 'Hindi'}")
    print(f"Posisyong GBPUSD: {'Oo' if has_gbpusd else 'Hindi'}")

    # Magbukas lang kung walang EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Halimbawa 3: Maghintay Hanggang Flat

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Isara ang lahat
    await sugar.close_all_positions()

    print("Naghihintay hanggang maisara ang lahat ng posisyon...")

    # Maghintay hanggang walang natitira
    while await sugar.has_open_position():
        print("May bukas pa na posisyon...")
        await asyncio.sleep(2)

    print("Lahat ng posisyon ay naisara")
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Case-sensitive na simbolo**
```python
# ERROR: Mahalaga ang laki ng titik (case) ng simbolo
has_pos = await sugar.has_open_position("eurusd")
# Nagbabalik ng False kung ang posisyon ay "EURUSD"
```

**Solusyon:** Gamitin ang uppercase na simbolo
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Karaniwang Mali 2: Napagkamalan ang count**
```python
# Ang has_open_position ay bool, hindi count
if await sugar.has_open_position():
    # Hindi mo alam kung ILAN ang posisyon
    pass
```

**Solusyon:** Gamitin ang count kung kailangan ang numero
```python
count = await sugar.count_open_positions()
print(f"May {count} posisyon")
```

**Karaniwang Mali 3: Hindi nag-aawait (async method)**
```python
# ERROR: Nakalimutan ang await
if sugar.has_open_position():  # Kulang ang await
    pass
```

**Solusyon:** Laging await sa async method
```python
if await sugar.has_open_position():
    pass
```

---

## Mga Tip

**Tip 1: Mabilis na pre-check pattern**
```python
# Karaniwang pattern: suriin bago kumilos
if await sugar.has_open_position("EURUSD"):
    print("May trading na sa EURUSD")
else:
    # Ligtas nang magbukas ng bagong posisyon
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Tip 2: Suriin ang maraming simbolo**
```python
# Suriin ang maraming simbolo nang epektibo
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: may posisyon")
    else:
        print(f"{symbol}: flat")
```

**Tip 3: Gamitin bilang assertion**
```python
# Siguraduhing walang posisyon bago ang test
assert not await sugar.has_open_position(), "Dapat walang posisyon sa simula"

# Patakbuhin ang test logic
ticket = await sugar.buy_market(volume=0.01)

# Patunayan na nabuksan
assert await sugar.has_open_position(), "Dapat bukas ang posisyon"
```

---

## 📚 Tingnan Din

- [count_open_positions](count_open_positions.md) — kunin ang bilang ng posisyon
- [get_open_positions](get_open_positions.md) — kunin ang lahat ng posisyon
- [get_positions_by_symbol](get_positions_by_symbol.md) — kunin ang posisyon ayon sa simbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — isara ang lahat