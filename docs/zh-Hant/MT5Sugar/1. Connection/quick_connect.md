# 快速連線至 MT5 叢集 (`quick_connect`)

> **Sugar 方法：** 以叢集名稱連線至 MT5 伺服器的最簡單方式。

**API 資訊：**

* **方法：** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **回傳：** None（失敗時拋出例外）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | 是 | - | MT5 叢集識別碼（例如 "FxPro-MT5 Demo"） |
| `timeout_seconds` | `int` | 否 | `30` | 等待終端機就緒的秒數 |
| `**kwargs` | - | 否 | - | 保留供向前相容的連線選項使用 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `None` | 成功時不回傳任何值，失敗時拋出例外 |

**例外：**

- 若在 MT5Account 中無法存取憑證，拋出 `RuntimeError`
- 若連線至叢集失敗，拋出 `Exception`

---

## 🏛️ 要點

**它的作用：**

- 使用叢集名稱連線至 MT5 伺服器
- 使用來自 MT5Account 的憑證
- 與終端機驗證連線
- 最多等待 30 秒至終端機就緒
- 從伺服器更新 session GUID

**關鍵行為：**

- 最簡單的連線方法（只需叢集名稱）
- 內部使用 connect_by_server_name
- 會阻塞直到終端機就緒或逾時
- 非常適合重新連線或切換帳戶

---

## ⚡ 幕後原理

```
MT5Sugar.quick_connect()
    ↓ 驗證憑證
    ↓ 呼叫
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 終端機
    ↓ 等待終端機就緒（30 秒逾時）
    ↓ 更新 session GUID
```

**呼叫鏈：**

1. Sugar 存取底層的 MT5Account
2. 驗證 user 與 password 屬性是否存在
3. 以叢集名稱呼叫 Account.connect_by_server_name()
4. Account 向終端機送出 ConnectEx gRPC 請求
5. 終端機驗證憑證並連線
6. 以 30 秒逾時等待 terminal_is_alive
7. 從伺服器回應更新 session GUID
8. 成功時回傳，否則拋出例外

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## 使用時機

**在以下情況使用 `quick_connect()`：**

- 首次連線至 MT5 伺服器
- 斷線後重新連線
- 在 demo/live 叢集之間切換
- 無需複雜設定的簡單連線

**不要在以下情況使用：**

- 需要自訂連線參數
- 不知道叢集名稱
- 想要非阻塞式連線

---

## 🔗 範例

### 範例 1：基本連線

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # 以憑證建立 account
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 連線至 FxPro demo 叢集
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("連線成功")

    # 檢查連線
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"餘額：${balance}")
```

### 範例 2：使用自訂逾時連線

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 允許最多 60 秒至終端機就緒
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("已連線")
```

### 範例 3：失敗時自動重新連線

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"連線嘗試 {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("連線成功")
            break

        except Exception as e:
            print(f"第 {attempt} 次嘗試失敗：{e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2、4、6 秒
                print(f"{wait_time} 秒後重試...")
                await asyncio.sleep(wait_time)
            else:
                print("所有連線嘗試皆失敗")
                raise

    # 驗證連線
    if await sugar.ping():
        print("伺服器有回應")
```

---

## 常見陷阱

**陷阱 1：錯誤的叢集名稱**
```python
# 錯誤：叢集名稱不存在或打錯字
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # 連字號錯誤
except Exception as e:
    print(e)  # 連線失敗
```

**解法：** 使用來自經紀商的精確叢集名稱
```python
# 從經紀商的文件取得叢集名稱
await sugar.quick_connect("FxPro-MT5 Demo")  # 正確
```

**陷阱 2：未設定憑證**
```python
# 錯誤：建立 MT5Account 時未帶憑證
account = MT5Account(id_=uuid4())  # 無 user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # 「無法連線：無法存取憑證」
```

**解法：** 務必使用帶憑證的 create()
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**陷阱 3：未處理連線失敗**

```python
# 沒有錯誤處理
await sugar.quick_connect("FxPro-MT5 Demo")
# 若失敗，程式會當機
```

**解法：** 以 try-except 包裝
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("已連線")
except Exception as e:
    print(f"連線失敗：{e}")
    # 妥善處理
```

---

## 專家提示

**提示 1：將叢集名稱存放在設定檔中**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**提示 2：連線後驗證連線**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# 同時驗證通道與伺服器
assert sugar.is_connected(), "通道未連線"
assert await sugar.ping(), "伺服器無回應"

print("已完全連線並通過驗證")
```

**提示 3：在 demo 與 live 之間切換**
```python
# 連線至 demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("在 DEMO 上交易")

# 稍後：切換至 live（若使用不同帳戶）
# 注意：需要以 live 憑證建立新的 MT5Account
# quick_connect() 使用既有的憑證
```

**提示 4：使用 context 進行自動清理**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # 進行交易操作
        balance = await sugar.get_balance()
        print(f"餘額：${balance}")

    finally:
        # 視需要清理
        print("工作階段已結束")
```

---

## 📚 另請參閱

- [is_connected](is_connected.md) - 檢查連線狀態
- [ping](ping.md) - 測試伺服器回應能力
