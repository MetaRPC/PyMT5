# 按商品取得盈利 (`get_profit_by_symbol`)

> **Sugar 方法：** 回傳指定商品的總未實現盈虧。

**API 資訊：**

* **方法：** `sugar.get_profit_by_symbol(symbol)`
* **回傳：** 該商品的總浮動 P&L，float
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易商品（例如 "EURUSD"） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `float` | 該商品以帳戶貨幣計嘅總浮動 P&L（正值 = 獲利，負值 = 虧損） |

---

## 🏛️ 重點

**佢做啲咩：**

- 加總指定商品所有倉的盈虧
- 回傳該商品的總未實現 P&L
- 若該商品冇倉就回傳 0.0
- 以帳戶貨幣計算

**重點行為：**

- 商品比對大細寫有分別
- 同時包含 BUY 與 SELL 部位
- 如果冇符合部位就回傳 0.0
- 僅浮動（未實現）P&L

---

## ⚡ 背後原理

```
MT5Sugar.get_profit_by_symbol()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 依商品篩選
    ↓ 加總 pos.symbol == symbol 的 pos.profit
    ↓ 回傳總和
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. Sugar 按商品篩選 position_infos
3. 加總符合部位的 pos.profit
4. 回傳總和（如果冇符合項就係 0.0）

**相關檔案：**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## 幾時用

**以下情況適合用 `get_profit_by_symbol()`：**

- 監控指定商品的表現
- 按商品為基礎的風險管理
- 比較各商品的盈利能力
- 按商品為核心的策略

**以下情況唔好用：**

- 需要所有商品的總盈利（用 `get_total_profit()`）
- 需要指定倉位的獲利（用 position.profit）
- 需要已實現盈利（用歷史相關方法）

---

## 🔗 例子

### 例子 1：基本商品 P&L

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

    # 攞 EURUSD 的獲利
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD 獲利: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD 虧損: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD 打和（保本）或冇倉")
```

### 例子 2：比較商品表現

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

    print("商品表現:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "獲利" if profit > 0 else "虧損"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: 冇倉")
```

### 例子 3：指定商品止蝕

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
    max_loss = -50.0  # 若虧損超過 $50 則平倉 EURUSD

    # 開倉 EURUSD 部位
    await sugar.buy_market(symbol, volume=0.1)

    print(f"監控 {symbol} 的最大虧損 ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"已達最大虧損，平晒 {symbol} 部位")

            # 平晒該商品所有倉
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"已平倉 {closed} 個 {symbol} 部位")
            break

        await asyncio.sleep(5)
```

---

## 常見陷阱

**陷阱 1：商品大細寫有分別**
```python
# 錯： 商品大小寫有分別
profit = await sugar.get_profit_by_symbol("eurusd")
# 如果部位為 "EURUSD" 就回傳 0.0
```

**點搞：** 用大寫商品
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**陷阱 2：以為會為 None 而非 0**
```python
# 如果冇倉就回傳 0.0，而唔係 None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 為 falsy
    print("有盈虧")
```

**點搞：** 明確比較
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD 冇倉或無盈虧")
```

**陷阱 3：未檢查倉位是否存在**
```python
# 攞冇倉的商品獲利
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 回傳 0.0，做唔到區分:
# 1. 冇倉
# 2. 部位處於打和（保本）
```

**點搞：** 先檢查倉位數量
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} 個倉: ${profit:.2f}")
else:
    print("冇 XAUUSD 部位")
```

---

## 實戰貼士

**貼士 1：找出表現最好/最差的商品**
```python
# 攞所有已交易商品
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# 搵出表現最好者
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"最佳: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"最差: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**貼士 2：商品曝險含 P&L**
```python
async def symbol_exposure(sugar, symbol):
    """取得完整的商品曝險資訊。"""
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

# 用法
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} 個倉, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**貼士 3：若商品不獲利則平倉**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """平倉虧損超過門檻的商品部位。"""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"已平倉 {closed} 個 {symbol} 部位（虧損: ${profit:.2f}）")
```

---

## 📚 可以睇埋

- [get_total_profit](get_total_profit.md) - 所有商品的總盈利
- [get_positions_by_symbol](get_positions_by_symbol.md) - 攞商品部位
- [count_open_positions](count_open_positions.md) - 按商品計數
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 平倉某商品全部
