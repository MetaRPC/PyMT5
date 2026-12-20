# 平晒倉位 (`close_all_positions`)

> **Sugar 方法：** 平晒未平倉，可以選擇按商品篩選。

**API 資訊：**

* **方法：** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **回傳：** 已平倉的倉位數量 (`int`)
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 如果指定，就淨係平此商品的倉位 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 成功平倉的倉位數量 |

---

## 🏛️ 重點

**佢做啲咩：**

- 由終端機攞晒所有未平倉
- 逐個逐個平部位
- 可以選擇按商品篩選
- 即使部分失敗仍繼續平倉

**重點行為：**

- 回傳成功平倉的倉位數量
- 如果有提供商品則按商品篩選
- 單獨失敗嗰陣繼續執行（會記低 error）
- 對空倉位清單是安全嘅（回傳 0）

---

## ⚡ 背後原理

```
MT5Sugar.close_all_positions()
    ↓ 取得所有部位
MT5Service.get_opened_orders()
    ↓ 逐一處理並平倉每一個
MT5Sugar.close_position() (每一個)
    ↓ 呼叫
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders() 以攞晒所有倉
2. Sugar 逐個處理 position_infos 清單
3. 如果有提供商品篩選，就跳過唔符合商品的部位
4. 對每個倉，內部會呼叫 close_position()
5. 計算成功平倉的數量（close_position 回傳 True 的）
6. 即使個別平倉失敗仍繼續執行（會記低 error）
7. 回傳成功平倉的總數

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- 內部平倉: `src/pymt5/mt5_sugar.py:1141`

---

## 幾時用

**以下情況適合用 `close_all_positions()`：**

- 交易日/交易時段結束時嘅收尾
- 緊急退出所有倉
- 策略重置或重新啟動
- 帳戶層面嘅風險管理

**以下情況唔好用：**

- 想平指定倉位（用 `close_position()`）
- 需要部分平倉（用 `close_position_partial()`）
- 想保留部分有倉開住

---

## 🔗 例子

### 例子 1：平晒部位（冇篩選）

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

    # 開倉數個倉
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"已開倉: #{ticket1}, #{ticket2}, #{ticket3}")

    # 平晒部位
    closed_count = await sugar.close_all_positions()

    print(f"已平倉 {closed_count} 個倉")

# 輸出：
# 已開倉: #123456, #123457, #123458
# 已平倉 3 個倉
```

### 例子 2：平倉指定商品的部位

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

    # 喺唔同商品上開倉
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # 淨係平倉 EURUSD 部位
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"已平倉 {eurusd_closed} 個 EURUSD 部位")
    print("GBPUSD 部位仲開住")

# 輸出：
# 已平倉 2 個 EURUSD 部位
# GBPUSD 部位仲開住
```

### 例子 3：交易日收市時嘅收尾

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
    # (開倉、監控等等)

    # 下午 5 點，平晒部位
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 下午 5:00

        if now >= close_time:
            print("交易日收市 - 平晒部位")

            closed_count = await sugar.close_all_positions()
            print(f"已平倉 {closed_count} 個倉")

            # 顯示最終餘額
            balance = await sugar.get_balance()
            print(f"最終餘額: ${balance}")

            break

        await asyncio.sleep(60)  # 每分鐘檢查一次
```

---

## 常見陷阱

**陷阱 1：以為會所有倉都會平倉**
```python
# 有啲倉可能平倉失敗
closed = await sugar.close_all_positions()

# 如果你有 5 個倉，closed 可能是 4 或 3
# (有啲可能因為為市場狀況等原因失敗)
```

**點搞：** 檢查回傳值並驗證
```python
# 平倉之前先取得數量
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# 平晒
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"警告: 淨係平了 {closed_count}/{initial_count} 個")
    # 重試或追查
```

**陷阱 2：平倉含有掛單的部位**
```python
# close_all_positions() 淨係平倉，唔會取消掛單
await sugar.buy_limit(price=1.0840)  # 掛單
await sugar.buy_market()              # 未平倉部位

closed = await sugar.close_all_positions()  # 淨係平倉
# 掛單仍然有效！
```

**點搞：** 另外取消掛單
```python
# 平倉
await sugar.close_all_positions()

# 注意： close_all_positions() 淨係平未平倉；掛單
# 不受影響，一定要透過 service/account 層取消。
```

**陷阱 3：未處理部分失敗**
```python
# 如果 5 個中有 1 個失敗，你可能唔會注意到
closed = await sugar.close_all_positions()
# 靜靜咁繼續，回傳 4 而非 5
```

**點搞：** 記低同檢查
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"有 {initial - closed} 個倉平倉失敗")

    # 檢查仲剩邊啲部位
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"倉位 #{pos.ticket} 仲開住")
```

---

## 實戰貼士

**貼士 1：平倉之前攞總盈利**
```python
# 平晒部位前檢查總盈虧
total_profit = await sugar.get_floating_profit()

print(f"總 P&L: ${total_profit:.2f}")

# 平晒部位
closed = await sugar.close_all_positions()

print(f"已平倉 {closed} 個倉，P&L 為 ${total_profit:.2f}")
```

**貼士 2：按商品依序平倉**
```python
# 逐個按商品平倉為咗得到更好的控制
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: 已平倉 {count} 個倉")
    total_closed += count

print(f"總共平倉: {total_closed}")
```

**貼士 3：部分失敗嗰陣重試**
```python
# 重試平走剩低部位
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("所有倉已平倉")
        break

    print(f"第 {attempt + 1} 次嘗試: 平倉 {remaining} 個倉")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("所有倉已平倉")
        break

    await asyncio.sleep(2)  # 重試前等待
```

---

## 📚 可以睇埋

- [close_position](close_position.md) - 按 ticket 平倉指定倉位
- [close_position_partial](close_position_partial.md) - 部分平倉
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - 攞總未實現獲利
