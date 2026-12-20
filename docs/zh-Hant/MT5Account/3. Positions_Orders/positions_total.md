# 取得未平倉部位總數

> **請求：** 交易帳戶上目前未平倉部位的總數。

**API 資訊：**

* **低階 API：** `MT5Account.positions_total(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服務：** `mt5_term_api.TradeFunctions`
* **Proto 定義：** `PositionsTotal`（定義於 `mt5-term-api-trade-functions.proto`）
* **本方法中的列舉：** 0 個列舉（僅單純計數）

### RPC

* **服務：** `mt5_term_api.TradeFunctions`
* **方法：** `PositionsTotal(Empty) -> PositionsTotalReply`
* **低階用戶端（產生的）：** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得未平倉部位的總數，而不取得詳細的部位資料。
* **為何需要它。** 快速檢查未平倉部位。對風險管理與交易邏輯很有用。
* **何時使用。** 當你只需要計數時使用本方法。需要完整部位詳情用 `opened_orders()`。

---

## 🎯 用途

用它來取得未平倉部位的簡單計數：

* 檢查是否有任何未平倉部位
* 在下新單前監控部位計數
* 實作部位上限（最大同時部位數）
* 無需載入完整部位資料的快速狀態檢查
* 高效率 - 傳輸資料量極少

---

## 📚 教學

如需含範例的逐行詳細說明，請參閱：
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## 方法簽章

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**請求訊息：**

```protobuf
message Empty {
  // No parameters needed
}
```

**回覆訊息：**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 輸入

| 參數          | 型別                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime`（選用）      | gRPC 呼叫的截止時間（UTC datetime）                    |
| `cancellation_event` | `asyncio.Event`（選用） | 用於取消操作的事件                               |

**無額外參數** - 本方法僅回傳總數。

**Deadline 選項：**

```python
from datetime import datetime, timedelta, timezone

# 1. 含截止時間（建議）
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. 含取消事件
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. 不含截止時間（若有設定則使用預設逾時）
result = await account.positions_total()
```

---

## ⬆️ 輸出 - `PositionsTotalData`

| 欄位              | 型別    | Python 型別 | 說明                                             |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | 目前未平倉部位的總數                             |

**回傳值：** 本方法回傳 `PositionsTotalData` 物件，`total_positions` 欄位可作為屬性存取。

**存取計數：**

```python
data = await account.positions_total()
count = data.total_positions
print(f"未平倉部位: {count}")
```

---

## 🧩 注意事項與提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建保護機制，可透過 `execute_with_reconnect` 在暫時性 gRPC 錯誤時自動重新連線。
* **預設逾時：** 若 `deadline` 為 `None`，方法將無限期等待（或直到伺服器逾時）。
* **輕量：** 本方法僅回傳計數 - 若要取得完整部位詳情請使用 `opened_orders()`。
* **需要連線：** 使用本方法前必須先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **即時計數：** 計數反映呼叫當下的目前狀態。
* **執行緒安全：** 所有非同步方法皆可從多個 asyncio 任務並行呼叫。
* **UUID 處理：** 若未提供，終端機實例 UUID 會由伺服器自動產生。若要明確控制（例如在串流情境中），請將 `id_=uuid4()` 傳入建構式。

---

## 🔗 使用範例

### 1) 取得未平倉部位總數

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # 建立 account 實例
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # 先連線
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 設定截止時間
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # 取得部位總數
        data = await account.positions_total(deadline=deadline)

        print(f"未平倉部位總數: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 檢查是否有任何未平倉部位

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    檢查是否有任何未平倉部位。

    Returns:
        若有未平倉部位則為 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] 有 {data.total_positions} 個部位未平倉")
    else:
        print("[OK] 無未平倉部位")

    return has_positions

# 用法:
if await has_open_positions(account):
    print("帳戶有活躍部位")
else:
    print("帳戶無部位")
```

### 3) 部位上限檢查器

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    檢查目前部位計數是否低於上限。

    Args:
        account: MT5Account 實例
        max_positions: 允許的最大未平倉部位數

    Returns:
        若可開更多部位則為 True
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] 已達部位上限: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] 還可再開 {remaining} 個部位")
    return True

# 用法:
if await check_position_limit(account, max_positions=5):
    # 下新單
    pass
else:
    print("無法開新部位 - 已達上限")
```

### 4) 監控部位計數

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    每 N 秒監控部位計數。

    Args:
        account: MT5Account 實例
        interval: 更新間隔（秒）
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] 部位已開: 共 {count} 個")
                else:
                    print(f"[-] 部位已平倉: 共 {count} 個")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] 部位: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法:
# await monitor_positions(account, interval=5.0)  # 每 5 秒更新
```

### 5) 交易前驗證

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    驗證帳戶是否可接受新部位。

    Args:
        account: MT5Account 實例
        max_positions: 允許的最大同時部位數

    Returns:
        若允許交易則為 True
    """
    # 取得部位計數
    data = await account.positions_total()
    count = data.total_positions

    # 檢查部位上限
    if count >= max_positions:
        print(f"[ERROR] 超過部位上限: {count}/{max_positions}")
        return False

    print(f"[OK] 目前部位: {count}/{max_positions}")
    return True

# 用法:
if await validate_can_trade(account, max_positions=10):
    # 下單
    pass
else:
    print("交易已封鎖 - 部位過多")
```

### 6) 等待部位平倉

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    等待直到所有部位平倉。

    Args:
        account: MT5Account 實例
        timeout_seconds: 最長等待時間
        check_interval: 檢查頻率

    Raises:
        TimeoutError: 若部位在逾時內未平倉
    """
    import time
    start_time = time.time()

    print("正在等待所有部位平倉...")

    while True:
        # 檢查逾時
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"逾時: 經過 {timeout_seconds}s 後仍有 {data.total_positions} 個部位未平倉"
            )

        # 取得部位計數
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] 所有部位已平倉")
            return

        print(f"[INFO] 等待中... 仍有 {count} 個部位未平倉")
        await asyncio.sleep(check_interval)

# 用法:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) 部位計數警示系統

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    當部位計數達到門檻時發出警示。

    Args:
        account: MT5Account 實例
        warning_threshold: 達此計數時警告
        critical_threshold: 達此計數時為危急
        interval: 檢查間隔（秒）
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} 個部位 - 已達上限！")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} 個部位 - 接近上限")
            else:
                print(f"[OK] {count} 個部位")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) 將部位計數與目標比較

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    將目前部位與目標比較。

    Args:
        account: MT5Account 實例
        target_positions: 目標部位數

    Returns:
        含比較資料的字典
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] 剛好達到目標: {current} 個部位")
    elif difference > 0:
        print(f"[INFO] 高於目標 {abs(difference)} 個 ({current}/{target_positions})")
    else:
        print(f"[INFO] 低於目標 {abs(difference)} 個 ({current}/{target_positions})")

    return result

# 用法:
result = await compare_with_target(account, target_positions=5)
print(f"狀態: {result['status']}")
```

---

## 常見模式

### 快速部位檢查

```python
async def is_flat(account: MT5Account) -> bool:
    """檢查帳戶是否無未平倉部位"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### 部位上限防護

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """檢查是否可再開一個部位"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### 交易前風險檢查

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """交易前的完整風險檢查"""
    data = await account.positions_total()

    # 同時部位不超過 10 個
    if data.total_positions >= 10:
        print("[ERROR] 未平倉部位過多")
        return False

    print(f"[OK] 風險檢查通過（{data.total_positions} 個部位）")
    return True
```

---

## 📚 另請參閱

* [opened_orders](./opened_orders.md) - 取得所有未平倉訂單與部位的完整詳情
* [opened_orders_tickets](./opened_orders_tickets.md) - 僅取得 ticket ID（比 opened_orders 更輕量）
* [positions_history](./positions_history.md) - 取得歷史已平倉部位
