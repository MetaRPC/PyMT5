# 取得帳戶 String 屬性

> **請求:** 使用屬性識別碼從 **MT5** 終端機取得特定的 string 類型帳戶屬性。

**API 資訊:**

* **低階 API:** `MT5Account.account_info_string(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.AccountInformation`
* **Proto 定義:** `AccountInfoString`(定義於 `mt5-term-api-account-information.proto`)

### RPC

* **服務:** `mt5_term_api.AccountInformation`
* **方法:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **低階用戶端(產生的):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 依 ID 取得特定的 string 類型帳戶屬性(名稱、伺服器、貨幣、公司)。
* **為何需要它。** 取得個別帳戶文字屬性而不必抓取所有資料。適合用於記錄與設定。
* **何時使用。** 多個屬性請使用 `account_summary()`。單一屬性查詢請使用此方法。

---

## 🎯 用途

用它來查詢特定的 string 帳戶屬性:

* 取得帳戶擁有者名稱
* 取得交易伺服器名稱
* 取得帳戶貨幣(USD、EUR 等)
* 取得經紀商/公司名稱
* 確認伺服器連線
* 記錄帳戶詳細資料

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [account_info_string - 運作方式](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 方法簽章

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**請求訊息:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**回覆訊息:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 輸入

| 參數          | 類型                              | 說明                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | 指定要取得哪個屬性的屬性識別碼 |
| `deadline`    | `datetime`(選用)             | gRPC 呼叫的 deadline(UTC datetime)              |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                           |

**Deadline 選項:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 使用 deadline(建議做法)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. 使用 cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. 無 deadline(若已設定則使用預設逾時)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ 輸出

| 欄位              | 類型     | Python 類型 | 說明                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | 所請求帳戶屬性的值      |

**回傳值:** 此方法直接回傳 `str`(從 `AccountInfoStringData.requested_value` 擷取)。

---

## 🧱 相關 enum(來自 proto)

> **備註:** 在 Python 程式碼中,為了類型安全與清晰,你應使用完整的 enum 類別路徑:
>
> **建議:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **也有效:** `account_info_pb2.ACCOUNT_CURRENCY`(直接存取)
>
> 為求更好的 IDE 支援並避免不同屬性類型之間的混淆,我們建議使用**完整格式**。

### `AccountInfoStringPropertyType`

定義於 `mt5-term-api-account-information.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | 客戶名稱 |
| `ACCOUNT_SERVER` | 1 | 交易伺服器名稱 |
| `ACCOUNT_CURRENCY` | 2 | 帳戶貨幣(USD、EUR 等) |
| `ACCOUNT_COMPANY` | 3 | 為帳戶提供服務的公司名稱 |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 建議: 使用完整 enum 類別路徑
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# 也有效: 直接存取(但較不清晰)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 備註與提示

* **優先使用 account_summary:** 多個屬性請改用 `account_summary()`,以避免多次往返。
* **需要連線:** 使用此方法前必須先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **貨幣格式:** 貨幣以 3 個字母的代碼回傳(USD、EUR、GBP 等)。

---

## 🔗 使用範例

### 1) 取得帳戶貨幣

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

        # 取得貨幣
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"帳戶貨幣: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 取得帳戶擁有者名稱

```python
async def get_account_name(account: MT5Account) -> str:
    """取得帳戶擁有者名稱"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# 用法:
name = await get_account_name(account)
print(f"帳戶名稱: {name}")
```

### 3) 取得交易伺服器名稱

```python
async def get_server_name(account: MT5Account) -> str:
    """取得交易伺服器名稱"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# 用法:
server = await get_server_name(account)
print(f"交易伺服器: {server}")
```

### 4) 取得經紀商公司名稱

```python
async def get_broker_name(account: MT5Account) -> str:
    """取得經紀商/公司名稱"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# 用法:
broker = await get_broker_name(account)
print(f"經紀商: {broker}")
```

### 5) 記錄帳戶詳細資料

```python
async def log_account_details(account: MT5Account):
    """記錄所有 string 帳戶屬性"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 取得所有 string 屬性
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # 記錄詳細資料
    print(f"=" * 50)
    print(f"帳戶詳細資料:")
    print(f"  擁有者: {name}")
    print(f"  伺服器: {server}")
    print(f"  貨幣: {currency}")
    print(f"  經紀商: {company}")
    print(f"=" * 50)

# 用法:
await log_account_details(account)
```

### 6) 確認伺服器連線

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    確認我們已連線至預期的伺服器。

    Args:
        account: MT5Account 實例
        expected_server: 預期的伺服器名稱

    Returns:
        若連線至正確的伺服器則為 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] 已連線至 {server}, 預期為 {expected_server}")
        return False

    print(f"[OK] 已確認: 已連線至 {server}")
    return True

# 用法:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("伺服器錯誤!")
```

### 7) 依貨幣進行格式化

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    以帳戶貨幣符號格式化餘額。

    Args:
        account: MT5Account 實例
        balance: 餘額金額

    Returns:
        格式化後的餘額字串
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # 將貨幣代碼對應至符號
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # 依貨幣格式化
    if currency == "JPY":
        # JPY 不使用小數位數
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# 用法:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"餘額: {formatted}")  # 輸出: 餘額: $10000.50
```

### 8) 產生工作階段標頭

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """取得完整的工作階段資訊以供記錄"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 取得所有 string 屬性
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# 用法:
session = await get_session_info(account)
print(f"工作階段已開始: {session.timestamp}")
print(f"帳戶: {session.account_name}")
print(f"經紀商: {session.broker} ({session.server})")
print(f"貨幣: {session.currency}")
```

---

## 常見模式

### 帳戶識別

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    產生唯一的帳戶識別碼以供記錄。

    Returns:
        識別碼字串: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# 用法:
account_id = await get_account_identifier(account)
print(f"交易身分: {account_id}")
# 輸出: 交易身分: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### 貨幣驗證器

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    驗證帳戶貨幣在允許清單中。

    Args:
        account: MT5Account 實例
        allowed_currencies: 允許的貨幣代碼清單(例如 ["USD", "EUR"])

    Returns:
        若貨幣獲允許則為 True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] 貨幣 {currency} 不被允許。允許: {allowed_currencies}")
        return False

    print(f"[OK] 貨幣 {currency} 有效")
    return True

# 用法:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("不支援此帳戶貨幣")
```

### 伺服器環境檢查器

```python
async def get_environment(account: MT5Account) -> str:
    """
    根據伺服器名稱判斷環境(production/demo)。

    Returns:
        "PRODUCTION"、"DEMO" 或 "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# 用法:
env = await get_environment(account)
print(f"環境: {env}")

if env == "PRODUCTION":
    print("[WARNING] 正在 PRODUCTION 伺服器上交易!")
```

---

## 📚 另請參閱

* [account_summary](./account_summary.md) - 以單次呼叫取得所有帳戶屬性(建議做法)
* [account_info_double](./account_info_double.md) - 取得特定的 double 帳戶屬性
* [account_info_integer](./account_info_integer.md) - 取得特定的 integer 帳戶屬性
