# Isara ang Lahat ng Posisyon (`close_all_positions`)

> **Metodong Sugar:** Isinasara ang lahat ng bukas na posisyon — puwede ring i-filter ayon sa simbolo.

**Impormasyon ng API:**

* **Metode:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Ibinabalik:** Bilang ng mga posisyong naisara (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Kung tinukoy, isara lang ang posisyon para sa simbolong ito |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `int` | Bilang ng mga posisyong matagumpay na naisara |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinukuha ang lahat ng bukas na posisyon mula sa terminal
- Isinasara ang bawat posisyon nang paisa-isa
- Opsyonal na nagfi-filter ayon sa simbolo
- Nagpapatuloy sa pagsasara kahit may mga nabigo

**Mahahalagang asal:**

- Ibinabalik ang bilang ng matagumpay na pagsasara
- Nagfi-filter ayon sa simbolo kung ibinigay
- Nagpapatuloy kahit may indibidwal na kabiguan (nai-log ang error)
- Ligtas kahit walang posisyon (nagbabalik ng 0)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.close_all_positions()
    ↓ kumukuha ng lahat ng posisyon
MT5Service.get_opened_orders()
    ↓ umiikot at isinasara ang bawat isa
MT5Sugar.close_position() (para sa bawat isa)
    ↓ tumatawag sa
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang Service.get_opened_orders() para kunin ang lahat ng posisyon
2. Umiikot ang Sugar sa listahan ng position_infos
3. Kung may symbol filter, nilalaktawan ang posisyon na hindi tumutugma
4. Para sa bawat posisyon, panloob na tinatawag ang close_position()
5. Binibilang ang matagumpay na pagsasara (kung True ang close_position)
6. Nagpapatuloy kahit may nabigong pagsasara (nai-log ang error)
7. Ibinabalik ang kabuuang bilang ng matagumpay na pagsasara

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Panloob na close: `src/pymt5/mt5_sugar.py:1141`

---

## Kailan Gamitin

**Gamitin ang `close_all_positions()` kapag:**

- Paglilinis sa dulo ng araw o sesyon ng trading
- Biglaang paglabas sa lahat ng posisyon
- I-reset o i-restart ang estratehiya
- Pamamahala ng risk sa buong account

**Huwag gamitin kapag:**

- Gusto mong isara ang partikular na posisyon (gamitin ang `close_position()`)
- Kailangan ng bahagyang pagsasara (gamitin ang `close_position_partial()`)
- Gusto mong panatilihing bukas ang ilang posisyon

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Isara ang lahat (walang filter)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buksan ang ilang posisyon
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Opened positions: #{ticket1}, #{ticket2}, #{ticket3}")

    # Isara ang lahat ng posisyon
    closed_count = await sugar.close_all_positions()

    print(f"Closed {closed_count} positions")

# Output:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### Halimbawa 2: Isara ang posisyon para sa isang simbolo

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Buksan ang posisyon sa iba't ibang simbolo
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Isara lang ang mga posisyong EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Closed {eurusd_closed} EURUSD positions")
    print("GBPUSD position still open")

# Output:
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### Halimbawa 3: Paglilinis sa dulo ng araw

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Estratehiya sa araw...
    # (magbukas ng posisyon, mag-monitor, atbp.)

    # 5 PM, isara ang lahat ng posisyon
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("End of day - closing all positions")

            closed_count = await sugar.close_all_positions()
            print(f"Closed {closed_count} positions")

            # Ipakita ang huling balance
            balance = await sugar.get_balance()
            print(f"Final balance: ${balance}")

            break

        await asyncio.sleep(60)  # Suriin bawat minuto
```

---

## Karaniwang pagkakamali

**Pagkakamali 1: Inaasahan na lahat ay masisara**
```python
# May posisyon na maaaring hindi maisara
closed = await sugar.close_all_positions()

# Kung may 5 posisyon ka, maaaring 4 o 3 lang ang closed
# (may maaaring mabigo dahil sa kondisyon ng market, atbp.)
```

**Solusyon:** Suriin ang bilang na ibinabalik at i-verify
```python
# Kunin ang bilang bago isara
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Isara ang lahat
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Warning: Only {closed_count}/{initial_count} closed")
    # I-retry o imbestigahan
```

**Pagkakamali 2: Pagsasara ng posisyon habang may pending order**
```python
# Ang close_all_positions() ay POSISYON lang ang isinasara, hindi PENDING ORDER
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # Bukas na posisyon

closed = await sugar.close_all_positions()  # Posisyon lang ang isasara
# Aktibo pa rin ang pending order!
```

**Solusyon:** Kanselahin ang pending order nang hiwalay
```python
# Isara ang mga posisyon
await sugar.close_all_positions()

# Tandaan: ang close_all_positions() ay bukas na posisyon lang;
# hindi apektado ang pending order at kailangang kanselahin
# sa service/account layer.
```

**Pagkakamali 3: Hindi pag-handle ng bahagyang kabiguan**
```python
# Kung 1 sa 5 ang nabigo, maaaring hindi mo mapansin
closed = await sugar.close_all_positions()
# Tahimik na nagpapatuloy, 4 ang ibinabalik imbes na 5
```

**Solusyon:** I-log at suriin
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Failed to close {initial - closed} positions")

    # Alin ang natitirang bukas
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} still open")
```

---

## Mga Tip

**Tip 1: Kunin ang kabuuang profit bago isara**
```python
# Suriin ang kabuuang profit/lugi bago isara ang lahat
total_profit = await sugar.get_floating_profit()

print(f"Total P&L: ${total_profit:.2f}")

# Isara ang lahat ng posisyon
closed = await sugar.close_all_positions()

print(f"Closed {closed} positions with ${total_profit:.2f} P&L")
```

**Tip 2: Isara nang sunod-sunod ayon sa simbolo**
```python
# Isara ang posisyon ayon sa simbolo para mas kontrolado
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: closed {count} positions")
    total_closed += count

print(f"Total closed: {total_closed}")
```

**Tip 3: I-retry kapag may bahagyang kabiguan**
```python
# I-retry ang natitirang posisyon
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("All positions closed")
        break

    print(f"Attempt {attempt + 1}: Closing {remaining} positions")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("All positions closed")
        break

    await asyncio.sleep(2)  # Maghintay bago mag-retry
```

---

## 📚 Tingnan Din

- [close_position](close_position.md) — isara ang partikular na posisyon ayon sa ticket
- [close_position_partial](close_position_partial.md) — bahagyang isara ang posisyon
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — kabuuang floating (hindi pa na-realize na) profit