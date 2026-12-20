# 取得帳戶 Double 屬性

> **請求:** 使用屬性識別碼從 **MT5** 終端機取得特定的 double 類型帳戶屬性。

**API 資訊:**

* **低階 API:** `MT5Account.account_info_double(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.AccountInformation`
* **Proto 定義:** `AccountInfoDouble`(定義於 `mt5-term-api-account-information.proto`)

### RPC

* **服務:** `mt5_term_api.AccountInformation`
* **方法:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **低階用戶端(產生的):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 依 ID 取得特定的 double 類型帳戶屬性(餘額、Equity、保證金等)。
* **為何需要它。** 取得個別帳戶指標而不必抓取所有資料。適合用於聚焦的檢查。
* **何時使用。** 多個屬性請使用 `account_summary()`。單一屬性查詢請使用此方法。

---

## 🎯 用途

用它來查詢特定的數值帳戶屬性:

* 交易前檢查帳戶餘額
* 監控保證金使用量與保證金比率
* 確認可用保證金的充足性
* 追蹤浮動獲利/虧損
* 監控 margin call 與 stop out 水準

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [account_info_double - 運作方式](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## 方法簽章

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**請求訊息:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**回覆訊息:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 輸入

| 參數          | 類型                              | 說明                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | 指定要取得哪個屬性的屬性識別碼 |
| `deadline`    | `datetime`(選用)             | gRPC 呼叫的 deadline(UTC datetime)              |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                           |

**Deadline 選項:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 使用 deadline(建議做法)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. 使用 cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# 之後: cancel_event.set()

# 3. 無 deadline(若已設定則使用預設逾時)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ 輸出

| 欄位              | 類型      | Python 類型 | 說明                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | 所請求帳戶屬性的值      |

**回傳值:** 此方法直接回傳 `float`(從 `AccountInfoDoubleData.requested_value` 擷取)。

---

## 🧱 相關 enum(來自 proto)

> **💡 備註:** 表格為方便閱讀而顯示簡化的常數名稱。
> 在 Python 程式碼中,你可以使用完整或簡短形式:
>
> **完整格式:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **簡短格式:** `account_info_pb2.ACCOUNT_BALANCE`
>
> 兩種形式在 Python protobuf 中皆有效。為求簡潔,我們建議使用**簡短格式**。

### `AccountInfoDoublePropertyType`

定義於 `mt5-term-api-account-information.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | 以存款貨幣計的帳戶餘額 |
| `ACCOUNT_CREDIT` | 1 | 以存款貨幣計的帳戶信用額 |
| `ACCOUNT_PROFIT` | 2 | 以存款貨幣計的帳戶目前獲利 |
| `ACCOUNT_EQUITY` | 3 | 以存款貨幣計的帳戶 Equity |
| `ACCOUNT_MARGIN` | 4 | 以存款貨幣計的帳戶已用保證金 |
| `ACCOUNT_MARGIN_FREE` | 5 | 以存款貨幣計的帳戶可用保證金 |
| `ACCOUNT_MARGIN_LEVEL` | 6 | 以百分比計的帳戶保證金比率 |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin call 水準(以 % 或存款貨幣計) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Margin stop out 水準(以 % 或存款貨幣計) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | 起始保證金(為掛單保留) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | 維持保證金(保留的最低 Equity) |
| `ACCOUNT_ASSETS` | 11 | 帳戶目前的資產 |
| `ACCOUNT_LIABILITIES` | 12 | 帳戶目前的負債 |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | 目前凍結的手續費金額 |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 直接存取常數
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# 或使用完整 enum 名稱
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 備註與提示

* **自動重新連線:** 所有 `MT5Account` 方法都內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **屬性類型:** Margin call 與 stop out 水準可以百分比或存款貨幣表示,視帳戶設定而定。
* **執行緒安全:** 所有 async 方法皆可從多個 asyncio 工作併發呼叫。

---

## 🔗 使用範例

### 1) 取得帳戶餘額

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 建立帳戶實例
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # 先連線
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # 設定 deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # 取得餘額
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"帳戶餘額: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 取得目前 Equity

```python
async def get_equity(account: MT5Account) -> float:
    """取得目前的帳戶 Equity"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# 用法:
equity = await get_equity(account)
print(f"目前 Equity: ${equity:.2f}")
```

### 3) 交易前檢查保證金比率

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    檢查保證金比率是否高於最低門檻。

    Args:
        account: MT5Account 實例
        min_level: 所需的最低保證金比率 (%)

    Returns:
        若保證金比率足夠則為 True

    Raises:
        ValueError: 若保證金比率低於最低值
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"保證金比率: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"保證金比率 {margin_level:.2f}% 低於最低值 {min_level:.2f}%"
        )

    return True

# 用法:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] 可安全交易")
except ValueError as e:
    print(f"[ERROR] 無法交易: {e}")
```

### 4) 取得可用保證金

```python
async def get_free_margin(account: MT5Account) -> float:
    """取得可用的保證金"""
    # 無 deadline - 使用預設逾時
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# 用法:
free_margin = await get_free_margin(account)
print(f"可用保證金: ${free_margin:.2f}")
```

### 5) 監控浮動獲利/虧損

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """每 N 秒監控一次浮動 P/L"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] 浮動 P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"錯誤: {e}")

        await asyncio.sleep(interval)

# 用法:
# await monitor_profit(account, interval=5.0)  # 每 5 秒更新一次
```

### 6) 依序檢查多個屬性

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """取得完整的保證金資訊"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 取得已用保證金
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # 取得可用保證金
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # 取得保證金比率
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# 用法:
info = await get_margin_info(account)
print(f"保證金資訊:")
print(f"  已用: ${info.used_margin:.2f}")
print(f"  可用: ${info.free_margin:.2f}")
print(f"  比率: {info.margin_level:.2f}%")

# 備註: 為求更好的效能,請改用 account_summary()
# 以單次呼叫取得所有屬性
```

### 7) 使用 cancellation event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """取得餘額,並支援取消"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("操作已取消")
        raise

# 用法:
cancel_event = asyncio.Event()

# 開始操作
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1 秒後取消
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("已由使用者取消")
```

---

## 🔧 常見模式

### 安全交易檢查

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    檢查帳戶是否有足夠的可用保證金進行交易。

    Args:
        account: MT5Account 實例
        required_margin: 交易所需的保證金

    Returns:
        若可用保證金足夠則為 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] 保證金不足: 需要 ${required_margin:.2f}, 擁有 ${free_margin:.2f}")
        return False

    print(f"[OK] 保證金充足: 可用 ${free_margin:.2f}")
    return True
```

### 保證金比率警示系統

```python
async def check_margin_warning(account: MT5Account):
    """檢查保證金比率,過低時發出警示"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] 保證金比率 {level:.2f}% - Stop out 迫在眉睫!")
    elif level < 200:
        print(f"[WARNING] 保證金比率 {level:.2f}% - Margin call 區間")
    elif level < 500:
        print(f"[CAUTION] 保證金比率 {level:.2f}% - 請密切監控")
    else:
        print(f"[OK] 保證金比率 {level:.2f}%")
```

### 帳戶健康檢查

```python
async def check_account_health(account: MT5Account):
    """完整的帳戶健康檢查"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 取得所有關鍵指標
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"帳戶健康報告:")
    print(f"  餘額: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  浮動 P/L: ${profit:+.2f}")
    print(f"  保證金比率: {margin_level:.2f}%")

    # 健康評分
    if margin_level > 500 and equity >= balance:
        print("  狀態: [HEALTHY]")
    elif margin_level > 200:
        print("  狀態: [MODERATE]")
    else:
        print("  狀態: [RISKY]")
```

---

## 📚 另請參閱

* [account_summary](./account_summary.md) - 以單次呼叫取得所有帳戶屬性(建議做法)
* [account_info_integer](./account_info_integer.md) - 取得特定的 integer 帳戶屬性
* [account_info_string](./account_info_string.md) - 取得特定的 string 帳戶屬性
