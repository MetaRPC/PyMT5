# Ping MT5 伺服器 (`ping`)

> **Sugar 方法：** 以輕量請求測試伺服器的回應能力。

**API 資訊：**

* **方法：** `sugar.ping(timeout: float = 5.0)`
* **回傳：** 伺服器有回應時為 `True`，否則為 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | 否 | `5.0` | ping 嘗試的逾時秒數 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 若伺服器在逾時內回應則為 `True`，否則為 `False` |

---

## 🏛️ 要點

**它的作用：**

- 向 MT5 伺服器送出輕量請求
- 在逾時期間內等待回應
- 測試伺服器的實際健康狀況（不只是通道狀態）
- 逾時或發生任何錯誤時回傳 False

**關鍵行為：**

- 使用 get_symbols_total() 作為 ping 請求
- 預設 5 秒逾時
- 捕捉 TimeoutError 與所有例外
- 不會修改任何狀態

---

## ⚡ 幕後原理

```
MT5Sugar.ping()
    ↓ 以 asyncio.timeout 包裝
MT5Service.get_symbols_total(selected_only=True)
    ↓ 呼叫
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 以 asyncio.timeout context 包裝請求
2. 以 selected_only=True 呼叫 Service.get_symbols_total()
3. Service 轉發至 Account.symbols_total()
4. Account 向終端機送出 gRPC 請求
5. 若在逾時內回應，回傳 True
6. 若逾時或發生例外，回傳 False

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## 使用時機

**在以下情況使用 `ping()`：**

- 測試伺服器的實際回應能力
- 逾時後驗證連線
- 監控系統中的健康檢查
- 在關鍵操作之前

**不要在以下情況使用：**

- 只需要通道狀態時（使用 `is_connected()`）
- 執行實際操作時（無需先 ping）
- 高頻率檢查時（負擔過大）

---

## 🔗 範例

### 範例 1：基本的伺服器 Ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping 伺服器
    responsive = await sugar.ping()

    if responsive:
        print("伺服器有回應")
    else:
        print("伺服器無回應")

# 輸出：
# 伺服器有回應
```

### 範例 2：使用自訂逾時的 Ping

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 以 2 秒逾時快速 ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("伺服器在 2 秒內回應")
    else:
        print("伺服器緩慢或無回應")
```

### 範例 3：連線健康監控

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # 同時檢查通道與伺服器
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("健康狀況：正常")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"健康狀況：失敗 ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("重新連線中...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## 常見陷阱

**陷阱 1：每次操作都使用**
```python
# 不佳：每次操作前都 ping
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # 負擔過大！
```

**解法：** 定期 ping，而非每次操作前都 ping
```python
# 一開始 ping 一次
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# 之後執行操作而不 ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**陷阱 2：逾時太短**
```python
# 錯誤：0.1 秒逾時太短
responsive = await sugar.ping(timeout=0.1)
# 即使連線良好也可能失敗
```

**解法：** 使用合理的逾時（2-5 秒）
```python
# 給予足夠時間進行網路往返
responsive = await sugar.ping(timeout=3.0)
```

**陷阱 3：未處理 False 結果**
```python
# ping 失敗時沒有動作
if not await sugar.ping():
    pass  # 接下來呢？
```

**解法：** 實作復原邏輯
```python
if not await sugar.ping():
    print("Ping 失敗 - 嘗試重新連線")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"重新連線失敗：{e}")
```

---

## 專家提示

**提示 1：搭配 is_connected 進行完整檢查**

```python
# 完整的連線檢查
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # 快速的通道檢查
    server_ok = await sugar.ping()     # 實際的伺服器測試

    return channel_ok and server_ok

# 在關鍵操作前使用
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**提示 2：使用漸進式逾時**
```python
# 先嘗試快速 ping，再嘗試較長的
async def smart_ping(sugar):
    # 快速嘗試（1 秒）
    if await sugar.ping(timeout=1.0):
        return True

    # 較慢嘗試（5 秒）
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**提示 3：記錄 ping 延遲**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping：{latency:.1f}ms")
    else:
        print("Ping：逾時")

    return responsive
```

---

## 📚 另請參閱

- [is_connected](is_connected.md) - 檢查通道狀態
- [quick_connect](quick_connect.md) - 連線至 MT5 叢集
