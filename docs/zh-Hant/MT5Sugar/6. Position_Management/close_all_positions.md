# 關閉所有部位 (`close_all_positions`)

> **Sugar 方法：** 關閉所有未平倉部位，可選擇依商品篩選。

**API 資訊：**

* **方法：** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **回傳：** 已關閉的部位數量 (`int`)
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 若指定，則只關閉此商品的部位 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 成功關閉的部位數量 |

---

## 🏛️ 要點

**它的功能：**

- 從終端機取得所有未平倉部位
- 逐一關閉每個部位
- 可選擇依商品篩選
- 即使部分失敗仍繼續關閉

**關鍵行為：**

- 回傳成功關閉的部位數量
- 若有提供商品則依商品篩選
- 個別失敗時繼續執行（會記錄 error）
- 對空部位清單是安全的（回傳 0）

---

## ⚡ 幕後原理

```
MT5Sugar.close_all_positions()
    ↓ 取得所有部位
MT5Service.get_opened_orders()
    ↓ 逐一處理並關閉每一個
MT5Sugar.close_position() (每一個)
    ↓ 呼叫
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders() 以取得所有部位
2. Sugar 逐一處理 position_infos 清單
3. 若有提供商品篩選，則略過不符合商品的部位
4. 對每個部位，內部呼叫 close_position()
5. 計算成功關閉的數量（close_position 回傳 True 的）
6. 即使個別關閉失敗仍繼續執行（會記錄 error）
7. 回傳成功關閉的總數

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- 內部關閉: `src/pymt5/mt5_sugar.py:1141`

---

## 使用時機

**在以下情況使用 `close_all_positions()`：**

- 交易日/交易時段結束時的清理
- 緊急退出所有部位
- 策略重設或重新啟動
- 帳戶層級的風險管理

**不要在以下情況使用：**

- 想關閉特定部位（使用 `close_position()`）
- 需要部分關閉（使用 `close_position_partial()`）
- 想保留部分部位開著

---

## 🔗 範例

### 範例 1：關閉所有部位（無篩選）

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

    # 開立數個部位
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"已開立部位: #{ticket1}, #{ticket2}, #{ticket3}")

    # 關閉所有部位
    closed_count = await sugar.close_all_positions()

    print(f"已關閉 {closed_count} 個部位")

# 輸出:
# 已開立部位: #123456, #123457, #123458
# 已關閉 3 個部位
```

### 範例 2：關閉特定商品的部位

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

    # 在不同商品上開立部位
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # 只關閉 EURUSD 部位
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"已關閉 {eurusd_closed} 個 EURUSD 部位")
    print("GBPUSD 部位仍開著")

# 輸出:
# 已關閉 2 個 EURUSD 部位
# GBPUSD 部位仍開著
```

### 範例 3：交易日結束時的清理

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

    # 一天中的交易邏輯...
    # (開立部位、監控等等)

    # 下午 5 點，關閉所有部位
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 下午 5:00

        if now >= close_time:
            print("交易日結束 - 關閉所有部位")

            closed_count = await sugar.close_all_positions()
            print(f"已關閉 {closed_count} 個部位")

            # 顯示最終餘額
            balance = await sugar.get_balance()
            print(f"最終餘額: ${balance}")

            break

        await asyncio.sleep(60)  # 每分鐘檢查一次
```

---

## 常見陷阱

**陷阱 1：預期所有部位都會關閉**
```python
# 有些部位可能關閉失敗
closed = await sugar.close_all_positions()

# 若你有 5 個部位，closed 可能是 4 或 3
# (有些可能因市場狀況等原因失敗)
```

**解法：** 檢查回傳值並驗證
```python
# 關閉前先取得數量
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# 關閉所有
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"警告: 只關閉了 {closed_count}/{initial_count} 個")
    # 重試或調查
```

**陷阱 2：關閉含有掛單的部位**
```python
# close_all_positions() 只關閉部位，不關閉掛單
await sugar.buy_limit(price=1.0840)  # 掛單
await sugar.buy_market()              # 未平倉部位

closed = await sugar.close_all_positions()  # 只關閉部位
# 掛單仍然有效！
```

**解法：** 另外取消掛單
```python
# 關閉部位
await sugar.close_all_positions()

# 注意: close_all_positions() 只關閉未平倉部位；掛單
# 不受影響，必須透過 service/account 層取消。
```

**陷阱 3：未處理部分失敗**
```python
# 若 5 個中有 1 個失敗，你可能不會注意到
closed = await sugar.close_all_positions()
# 靜默地繼續，回傳 4 而非 5
```

**解法：** 記錄並檢查
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"有 {initial - closed} 個部位關閉失敗")

    # 檢查還剩下哪些部位
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"部位 #{pos.ticket} 仍開著")
```

---

## 專業提示

**提示 1：關閉前取得總獲利**
```python
# 關閉所有部位前檢查總盈虧
total_profit = await sugar.get_floating_profit()

print(f"總 P&L: ${total_profit:.2f}")

# 關閉所有部位
closed = await sugar.close_all_positions()

print(f"已關閉 {closed} 個部位，P&L 為 ${total_profit:.2f}")
```

**提示 2：依商品依序關閉**
```python
# 逐一依商品關閉部位以獲得更好的控制
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: 已關閉 {count} 個部位")
    total_closed += count

print(f"總共關閉: {total_closed}")
```

**提示 3：部分失敗時重試**
```python
# 重試關閉剩餘部位
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("所有部位已關閉")
        break

    print(f"第 {attempt + 1} 次嘗試: 關閉 {remaining} 個部位")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("所有部位已關閉")
        break

    await asyncio.sleep(2)  # 重試前等待
```

---

## 📚 另請參閱

- [close_position](close_position.md) - 依票號關閉特定部位
- [close_position_partial](close_position_partial.md) - 部分關閉部位
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - 取得總未實現獲利
