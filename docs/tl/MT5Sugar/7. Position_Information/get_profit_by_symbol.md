# Kunin ang Kita ayon sa Simbolo (`get_profit_by_symbol`)

> **Metodong Sugar:** Kinukuha ang kabuuang floating profit para sa isang simbolo.

**Impormasyon ng API:**

* **Metode:** `sugar.get_profit_by_symbol(symbol)`
* **Ibinabalik:** Kabuuang floating P/L para sa simbolo bilang float
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oo | - | Simbolo ng trading (hal. "EURUSD") |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `float` | Kabuuang floating P/L para sa simbolo (positibo = kita, negatibo = lugi) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Pinagsasama ang profit/loss ng lahat ng posisyon sa simbolo
- Nagbabalik ng kabuuang unrealized P&L para sa simbolong iyon
- `0.0` kung walang posisyon sa simbolo
- Kinakalkula sa currency ng account

**Mahahalagang asal:**

- Case-sensitive ang pagtutugma ng simbolo
- Kasama ang BUY at SELL na posisyon
- Nagbabalik ng `0.0` kung walang tumutugmang posisyon
- Floating (hindi pa na-realize) na P/L lang

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_profit_by_symbol()
    ↓ tumatawag sa
MT5Service.get_opened_orders(sort_mode=0)
    ↓ nagsasala ayon sa simbolo
    ↓ pinagsasama ang pos.profit kung pos.symbol == symbol
    ↓ nagbabalik ng total
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_opened_orders()`
2. Nagsasala ang Sugar ng `position_infos` ayon sa simbolo
3. Pinagsasama ang `pos.profit` ng mga tumutugmang posisyon
4. Ibinabalik ang kabuuan (`0.0` kung walang tumutugma)

**Mga kaugnay na file:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kailan Gamitin

**Gamitin ang `get_profit_by_symbol()` kapag:**

- Subaybayan ang performance ayon sa simbolo
- Risk management batay sa simbolo
- Ihambing ang kita sa iba't ibang simbolo
- Strategy na nakatuon sa simbolo

**Huwag gamitin kapag:**

- Kabuuang kita sa lahat ng simbolo (gamitin ang `get_total_profit()`)
- Kita ng isang partikular na posisyon (gamitin ang `position.profit`)
- Na-realize na kita (gamitin ang mga history method)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Batayang P/L ayon sa Simbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get profit for EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD profit: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD loss: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven or no positions")
```

### Halimbawa 2: Ihambing ang Performance ng Simbolo

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Symbol Performance:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: no positions")
```

### Halimbawa 3: Stop Loss ayon sa Simbolo

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Close EURUSD if loss exceeds $50

    # Open EURUSD positions
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Monitoring {symbol} for max loss ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Max loss reached, closing all {symbol} positions")

            # Close all symbol positions
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Closed {closed} {symbol} positions")
            break

        await asyncio.sleep(5)
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Case-sensitive na simbolo**
```python
# ERROR: Mahalaga ang laki ng titik (case) ng simbolo
profit = await sugar.get_profit_by_symbol("eurusd")
# Nagbabalik ng 0.0 kung ang posisyon ay "EURUSD"
```

**Solusyon:** Gamitin ang uppercase na simbolo
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Karaniwang Mali 2: Inaasahan ang None sa halip na 0**
```python
# Nagbabalik ng 0.0 kung walang posisyon, hindi None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # falsy ang 0.0
    print("May profit/loss")
```

**Solusyon:** Mag-compare nang eksplisito
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("Flat ang EURUSD o walang posisyon")
```

**Karaniwang Mali 3: Hindi sinusuri kung may posisyon**
```python
# Kinukuha ang kita para sa simbolo nang walang posisyon
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Nagbabalik ng 0.0; hindi makikilala ang pagitan ng:
# 1. Walang posisyon
# 2. Posisyon sa breakeven
```

**Solusyon:** Suriin muna ang bilang ng posisyon
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positions: ${profit:.2f}")
else:
    print("No XAUUSD positions")
```

---

## Mga Tip

**Tip 1: Hanapin ang pinakamahusay/pinakamasamang simbolo**
```python
# Kunin ang lahat ng na-trade na simbolo
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Hanapin ang pinakamahusay na performer
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Best: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Worst: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Tip 2: Exposure sa simbolo kasama ang P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Kunin ang kumpletong impormasyon ng exposure sa simbolo."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Paggamit
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Tip 3: Isara ang simbolo kung lugi**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Isara ang posisyon ng mga simbolong lagpas sa threshold ng lugi."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Closed {closed} {symbol} positions (loss: ${profit:.2f})")
```

---

## 📚 Tingnan Din

- [get_total_profit](get_total_profit.md) — kabuuang kita sa lahat ng simbolo
- [get_positions_by_symbol](get_positions_by_symbol.md) — kunin ang mga posisyon ayon sa simbolo
- [count_open_positions](count_open_positions.md) — bilang ayon sa simbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — isara ang lahat para sa simbolo
