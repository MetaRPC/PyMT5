# 依商品取得獲利 (`get_profit_by_symbol`)

> **Sugar 方法：** 回傳特定商品的總未實現盈虧。

**API 資訊：**

* **方法：** `sugar.get_profit_by_symbol(symbol)`
* **回傳：** 該商品的總浮動 P&L，以 float 表示
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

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
| `float` | 該商品以帳戶貨幣計的總浮動 P&L（正值 = 獲利，負值 = 虧損） |

---

## 🏛️ 要點

**它的功能：**

- 加總指定商品所有部位的盈虧
- 回傳該商品的總未實現 P&L
- 若該商品無部位則回傳 0.0
- 以帳戶貨幣計算

**關鍵行為：**

- 商品比對區分大小寫
- 同時包含 BUY 與 SELL 部位
- 若無符合部位則回傳 0.0
- 僅浮動（未實現）P&L

---

## ⚡ 幕後原理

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
2. Sugar 依商品篩選 position_infos
3. 加總符合部位的 pos.profit
4. 回傳總和（若無符合項則為 0.0）

**相關檔案：**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用時機

**在以下情況使用 `get_profit_by_symbol()`：**

- 監控特定商品的績效
- 以商品為基礎的風險管理
- 比較各商品的獲利能力
- 以商品為核心的策略

**不要在以下情況使用：**

- 需要所有商品的總獲利（使用 `get_total_profit()`）
- 需要特定部位的獲利（使用 position.profit）
- 需要已實現獲利（使用歷史方法）

---

## 🔗 範例

### 範例 1：基本商品 P&L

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

    # 取得 EURUSD 的獲利
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD 獲利: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD 虧損: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD 損益兩平或無部位")
```

### 範例 2：比較商品績效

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

    print("商品績效:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "獲利" if profit > 0 else "虧損"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: 無部位")
```

### 範例 3：特定商品停損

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
    max_loss = -50.0  # 若虧損超過 $50 則關閉 EURUSD

    # 開立 EURUSD 部位
    await sugar.buy_market(symbol, volume=0.1)

    print(f"監控 {symbol} 的最大虧損 ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"已達最大虧損，關閉所有 {symbol} 部位")

            # 關閉該商品所有部位
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"已關閉 {closed} 個 {symbol} 部位")
            break

        await asyncio.sleep(5)
```

---

## 常見陷阱

**陷阱 1：商品區分大小寫**
```python
# 錯誤: 商品大小寫有差
profit = await sugar.get_profit_by_symbol("eurusd")
# 若部位為 "EURUSD" 則回傳 0.0
```

**解法：** 使用大寫商品
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**陷阱 2：預期為 None 而非 0**
```python
# 若無部位則回傳 0.0，而非 None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 為 falsy
    print("有盈虧")
```

**解法：** 明確比較
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD 無部位或無盈虧")
```

**陷阱 3：未檢查部位是否存在**
```python
# 取得沒有部位的商品獲利
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 回傳 0.0，無法區分:
# 1. 沒有部位
# 2. 部位處於損益兩平
```

**解法：** 先檢查部位計數
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} 個部位: ${profit:.2f}")
else:
    print("沒有 XAUUSD 部位")
```

---

## 專業提示

**提示 1：找出表現最佳/最差的商品**
```python
# 取得所有已交易商品
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# 找出表現最佳者
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"最佳: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"最差: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**提示 2：商品曝險含 P&L**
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
print(f"{exposure['symbol']}: {exposure['count']} 個部位, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**提示 3：若商品不獲利則關閉**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """關閉虧損超過門檻的商品部位。"""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"已關閉 {closed} 個 {symbol} 部位（虧損: ${profit:.2f}）")
```

---

## 📚 另請參閱

- [get_total_profit](get_total_profit.md) - 所有商品的總獲利
- [get_positions_by_symbol](get_positions_by_symbol.md) - 取得商品部位
- [count_open_positions](count_open_positions.md) - 依商品計數
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 關閉某商品全部
