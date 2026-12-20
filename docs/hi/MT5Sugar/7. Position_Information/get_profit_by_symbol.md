# Symbol के अनुसार profit लें (`get_profit_by_symbol`)

> **Sugar method:** किसी खास symbol का कुल unrealized profit/loss लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_profit_by_symbol(symbol)`
* **रिटर्न:** symbol का कुल floating P&L, float में
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Yes | - | trading symbol (जैसे, "EURUSD") |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `float` | account currency में symbol का कुल floating P&L (धनात्मक = profit, ऋणात्मक = loss) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- दिए गए symbol की सभी positions का profit/loss जोड़ता है
- उस symbol का कुल unrealized P&L लौटाता है
- उस symbol की कोई position न हो तो 0.0 लौटाता है
- account currency में गणना करता है

**मुख्य व्यवहार:**

- symbol का मिलान uppercase/lowercase के प्रति संवेदनशील है
- BUY और SELL, दोनों तरह की positions शामिल करता है
- कोई matching position न हो तो 0.0 लौटाता है
- केवल floating (unrealized) P&L

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**Call chain:**

1. Sugar Service.get_opened_orders() call करता है
2. Sugar position_infos को symbol के अनुसार filter करता है
3. matching positions का pos.profit जोड़ता है
4. कुल जोड़ लौटाता है (match न हो तो 0.0)

**संबंधित फ़ाइलें:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## कब उपयोग करें

**`get_profit_by_symbol()` का उपयोग करें, जब:**

- किसी symbol की performance monitor करनी हो
- symbol के आधार पर risk management करना हो
- अलग-अलग symbols की profitability की तुलना करनी हो
- किसी खास symbol पर केंद्रित strategy हो

**इन स्थितियों में उपयोग न करें:**

- सभी symbols का कुल profit चाहिए (`get_total_profit()` लें)
- किसी खास position का profit चाहिए (position.profit लें)
- realized profit चाहिए (history methods लें)

---

## 🔗 उदाहरण

### उदाहरण 1: symbol का बुनियादी P&L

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

    # EURUSD का profit लें
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD का profit: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD का loss: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven पर है या कोई position नहीं है")
```

### उदाहरण 2: symbols की performance की तुलना करें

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

    print("Symbol की performance:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: कोई position नहीं")
```

### उदाहरण 3: symbol के लिए अलग Stop Loss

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

    # EURUSD positions खोलें
    await sugar.buy_market(symbol, volume=0.1)

    print(f"monitor कर रहे हैं: {symbol}; अधिकतम नुकसान ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"अधिकतम loss सीमा पूरी हुई; {symbol} की सभी positions बंद की जा रही हैं")

            # सभी बंद करें symbol positions
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol} की {closed} positions बंद की गईं")
            break

        await asyncio.sleep(5)
```

---

## आम गलतियाँ

**गलती 1: Case-sensitive symbol**
```python
# त्रुटि: symbol के uppercase और lowercase अक्षरों का ध्यान रखें
profit = await sugar.get_profit_by_symbol("eurusd")
# symbol "EURUSD" की positions होने पर भी 0.0 लौटाता है
```

**समाधान:** Use uppercase symbols
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**गलती 2: Expecting None instead of 0**
```python
# कोई position न हो तो None नहीं, 0.0 लौटाता है
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("profit/loss हुआ है")
```

**समाधान:** Compare explicitly
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD में न profit है, न loss; या कोई position खुली नहीं है")
```

**गलती 3: Not checking if positions exist**
```python
# ऐसे symbol का profit लेना जिसमें कोई position नहीं है
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 0.0 लौटाता है; इन स्थितियों में अंतर नहीं बता सकता:
# 1. No positions
# 2. breakeven पर मौजूद positions
```

**समाधान:** Check position count first
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positions: ${profit:.2f}")
else:
    print("No XAUUSD positions")
```

---

## उपयोगी सुझाव

**सुझाव 1: Find best/worst performing symbol**
```python
# trade किए गए सभी symbols लें
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# सबसे अच्छा प्रदर्शन करने वाला symbol ढूँढ़ें
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"सबसे अच्छा: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"सबसे खराब: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**सुझाव 2: Symbol exposure with P&L**
```python
async def symbol_exposure(sugar, symbol):
    """symbol exposure की पूरी जानकारी लें।"""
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

# Usage
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**सुझाव 3: Close symbol if unprofitable**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """position बंद करेंs for symbols with loss > threshold."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"${profit:.2f} के loss पर {symbol} की {closed} positions बंद की गईं")
```

---

## 📚 यह भी देखें

- [get_total_profit](get_total_profit.md) - सभी symbols का कुल profit
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol की positions लें
- [count_open_positions](count_open_positions.md) - symbol के अनुसार गिनें
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - सभी बंद करें for symbol
