# 取得帳戶 Integer 屬性

> **請求:** 使用屬性識別碼從 **MT5** 終端機取得特定的 integer 類型帳戶屬性。

**API 資訊:**

* **低階 API:** `MT5Account.account_info_integer(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.AccountInformation`
* **Proto 定義:** `AccountInfoInteger`(定義於 `mt5-term-api-account-information.proto`)

### RPC

* **服務:** `mt5_term_api.AccountInformation`
* **方法:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **低階用戶端(產生的):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 依 ID 取得特定的 integer 類型帳戶屬性(登入帳號、槓桿、交易模式等)。
* **為何需要它。** 取得個別帳戶設定而不必抓取所有資料。適合用於設定檢查。
* **何時使用。** 多個屬性請使用 `account_summary()`。單一屬性查詢請使用此方法。

---

## 🎯 用途

用它來查詢特定的 integer 帳戶屬性:

* 取得帳戶登入帳號
* 檢查帳戶槓桿
* 確認交易權限(是否允許交易、是否允許 expert)
* 檢查帳戶交易模式(demo/real/contest)
* 取得掛單數量上限
* 確認保證金計算模式
* 檢查 FIFO 平倉與對沖設定

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [account_info_integer - 運作方式](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## 方法簽章

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**請求訊息:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**回覆訊息:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 輸入

| 參數          | 類型                              | 說明                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | 指定要取得哪個屬性的屬性識別碼 |
| `deadline`    | `datetime`(選用)             | gRPC 呼叫的 deadline(UTC datetime)              |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                           |

**Deadline 選項:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 使用 deadline(建議做法)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. 使用 cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. 無 deadline(若已設定則使用預設逾時)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ 輸出

| 欄位              | 類型    | Python 類型 | 說明                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | 所請求帳戶屬性的值      |

**回傳值:** 此方法直接回傳 `int`(從 `AccountInfoIntegerData.requested_value` 擷取)。

---

## 🧱 相關 enum(來自 proto)

> **備註:** 表格為方便閱讀而顯示簡化的常數名稱。
> 在 Python 程式碼中,你可以使用完整或簡短形式:
>
> **完整格式:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **簡短格式:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> 兩種形式在 Python protobuf 中皆有效。為求簡潔,我們建議使用**簡短格式**。

### `AccountInfoIntegerPropertyType`

定義於 `mt5-term-api-account-information.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | 帳戶號碼 |
| `ACCOUNT_TRADE_MODE` | 1 | 帳戶交易模式(demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | 帳戶槓桿 |
| `ACCOUNT_LIMIT_ORDERS` | 3 | 允許的作用中掛單數量上限 |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | 設定最低允許保證金的模式 |
| `ACCOUNT_TRADE_ALLOWED` | 5 | 目前帳戶是否允許交易 |
| `ACCOUNT_TRADE_EXPERT` | 6 | 是否允許 Expert Advisor 交易 |
| `ACCOUNT_MARGIN_MODE` | 7 | 保證金計算模式 |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | 帳戶貨幣小數點後的位數 |
| `ACCOUNT_FIFO_CLOSE` | 9 | 標示部位只能依 FIFO 規則平倉的旗標 |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | 允許對沖 |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 直接存取常數
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# 或使用完整 enum 名稱
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 備註與提示

* **自動重新連線:** 所有 `MT5Account` 方法都內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **優先使用 account_summary:** 多個屬性請改用 `account_summary()`,以避免多次往返。
* **需要連線:** 使用此方法前必須先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **布林值:** 像 `TRADE_ALLOWED`、`TRADE_EXPERT`、`FIFO_CLOSE`、`HEDGE_ALLOWED` 這類屬性會回傳 1(true)或 0(false)。
* **執行緒安全:** 所有 async 方法皆可從多個 asyncio 工作併發呼叫。
* **UUID 處理:** 若未提供,終端機實例的 UUID 會由伺服器自動產生。
  若需明確控制(例如在串流情境中),請將 `id_=uuid4()` 傳入建構式。

---

## 🔗 使用範例

### 1) 取得帳戶槓桿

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

        # 取得槓桿
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"帳戶槓桿: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 取得帳戶登入帳號

```python
async def get_account_login(account: MT5Account) -> int:
    """取得帳戶登入帳號"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# 用法:
login = await get_account_login(account)
print(f"帳戶登入帳號: {login}")
```

### 3) 檢查是否允許交易

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    檢查此帳戶是否允許交易。

    Returns:
        若允許交易則為 True,否則為 False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 回傳 1(true)或 0(false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] 允許交易")
    else:
        print("[ERROR] 交易已停用")

    return is_allowed

# 用法:
if await is_trading_allowed(account):
    # 下單
    pass
else:
    print("無法在此帳戶上交易")
```

### 4) 檢查 Expert Advisor 權限

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """檢查是否允許 Expert Advisor 交易"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# 用法:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor 可以交易")
else:
    print("[ERROR] Expert Advisor 已停用")
```

### 5) 取得掛單數量上限

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """取得允許的掛單數量上限"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# 用法:
max_orders = await get_max_pending_orders(account)
print(f"掛單數量上限: {max_orders}")

if max_orders == 0:
    print("[WARNING] 掛單無上限(或不限數量)")
```

### 6) 檢查帳戶類型(demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    取得帳戶交易模式。

    Returns:
        "DEMO"、"CONTEST" 或 "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # 對應至可讀名稱
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"帳戶類型: {mode_name}")

    return mode_name

# 用法:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] 正在 demo 帳戶上執行")
elif account_type == "REAL":
    print("[CRITICAL] 正在 real 帳戶上執行 - 請小心!")
```

### 7) 檢查對沖設定

```python
async def check_hedging_settings(account: MT5Account):
    """檢查是否啟用對沖與 FIFO 平倉"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 檢查是否允許對沖
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # 檢查 FIFO 平倉規則
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"對沖設定:")
    print(f"  允許對沖: {'是' if hedge_allowed else '否'}")
    print(f"  FIFO 平倉: {'已啟用' if fifo_close else '已停用'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# 用法:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] 可在同一商品上開立相反部位")
else:
    print("[INFO] 無法對沖 - 僅限 netting 模式")
```

---

## 常見模式

### 交易前驗證

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    驗證帳戶已可進行交易。

    Returns:
        若帳戶已可交易則為 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 檢查是否允許交易
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] 此帳戶已停用交易")
        return False

    # 檢查槓桿是否合理
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] 無效的槓桿設定")
        return False

    print(f"[OK] 帳戶已可交易(槓桿: 1:{leverage})")
    return True
```

### 帳戶類型檢查器

```python
async def require_demo_account(account: MT5Account):
    """確保我們是在 demo 帳戶上執行(安全檢查)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] 此腳本需要 DEMO 帳戶! 目前模式: {trade_mode}"
        )

    print("[OK] 已確認: 正在 DEMO 帳戶上執行")
```

---

## 📚 另請參閱

* [account_summary](./account_summary.md) - 以單次呼叫取得所有帳戶屬性(建議做法)
* [account_info_double](./account_info_double.md) - 取得特定的 double 帳戶屬性
* [account_info_string](./account_info_string.md) - 取得特定的 string 帳戶屬性
