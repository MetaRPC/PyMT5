# 檢查連線狀態 (`is_connected`)

> **Sugar 方法：** 檢查與 MT5 伺服器的 gRPC 連線是否處於作用中。

**API 資訊：**

* **方法：** `sugar.is_connected()`
* **回傳：** 已連線時為 `True`，否則為 `False`
* **層級：** HIGH (MT5Sugar)
* **型態：** 同步方法（無 async/await）

---

## 方法簽章

```python
def is_connected(self) -> bool
```

---

## 🔽 輸入參數

無

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 若 gRPC 通道為 READY 或 IDLE 則為 `True`，否則為 `False` |

---

## 🏛️ 要點

**它的作用：**

- 檢查 gRPC 通道的連線狀態
- 在 READY 或 IDLE 狀態時回傳 True
- 若通道不可用或處於錯誤狀態則回傳 False
- 不會嘗試連線（非阻塞式檢查）

**關鍵行為：**

- 同步方法（無需 await）
- 隨時呼叫都安全（會捕捉例外）
- 不會修改連線狀態
- 發生任何例外時回傳 False

---

## ⚡ 幕後原理

```
MT5Sugar.is_connected()
    ↓ 存取
MT5Service.get_account()
    ↓ 檢查通道狀態
grpc.Channel.get_state(try_to_connect=False)
    ↓ 回傳
ChannelConnectivity enum (READY/IDLE/...)
```

**呼叫鏈：**

1. Sugar 從 service 存取底層的 MT5Account
2. 檢查 account 是否具有 channel 屬性
3. 以 try_to_connect=False 呼叫 channel.get_state()
4. 將狀態與 READY 或 IDLE 比對
5. 已連線時回傳 True，否則回傳 False
6. 捕捉所有例外並回傳 False

**相關檔案：**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## 使用時機

**在以下情況使用 `is_connected()`：**

- 在操作前檢查連線
- 實作連線健康監控
- 在關鍵操作前驗證狀態
- 建構連線重試邏輯

**不要在以下情況使用：**

- 想 ping 伺服器時（改用 `ping()`）
- 需要測試伺服器實際回應能力
- 想建立連線時（使用 quick_connect()）

---

## 🔗 範例

### 範例 1：基本連線檢查

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# 建立 MT5Sugar 實例
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# 檢查連線（無需 await - 同步）
if sugar.is_connected():
    print("已連線至 MT5 伺服器")
else:
    print("未連線")

# 輸出：
# 已連線至 MT5 伺服器
```

### 範例 2：條件式操作

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 先連線
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 操作前先檢查
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"餘額：${balance}")
    else:
        print("無法取得餘額 - 未連線")
```

### 範例 3：連線監控迴圈

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 每 10 秒監控一次連線
    while True:
        if sugar.is_connected():
            print("連線正常")
        else:
            print("連線中斷 - 重新連線中...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## 常見陷阱

**陷阱 1：與 ping 混淆**
```python
# is_connected() 只檢查通道狀態，而非伺服器健康狀況
if sugar.is_connected():
    # 通道已開啟，但伺服器可能不會回應
    pass
```

**解法：** 使用 ping() 進行實際的伺服器健康檢查
```python
# 檢查通道狀態
channel_ok = sugar.is_connected()

# 檢查伺服器回應能力
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("已完全連線且有回應")
```

**陷阱 2：使用 await（它是同步的）**
```python
# 錯誤：is_connected() 並非 async
connected = await sugar.is_connected()  # SyntaxError
```

**解法：** 不使用 await 呼叫
```python
# 正確：同步呼叫
connected = sugar.is_connected()
```

**陷阱 3：誤以為 False 代表永久性失敗**
```python
if not sugar.is_connected():
    print("連線已永久中斷")
    # 未必如此 - 可能只是正在初始化
```

**解法：** 搭配重試邏輯
```python
if not sugar.is_connected():
    print("未連線 - 嘗試連線中")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## 專家提示

**提示 1：快速的事前檢查**
```python
# 在關鍵操作前檢查
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# 繼續進行操作
balance = await sugar.get_balance()
```

**提示 2：在除錯時用於斷言**
```python
# 在測試中確保已連線
assert sugar.is_connected(), "測試前必須已連線"

# 執行測試操作
await sugar.buy_market(volume=0.01)
```

**提示 3：記錄連線狀態變化**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("連線已恢復")
        else:
            print("連線中斷")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 另請參閱

- [ping](ping.md) - 測試伺服器回應能力
- [quick_connect](quick_connect.md) - 連線至 MT5 叢集
