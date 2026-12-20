# 取得完整帳戶摘要

> **請求:** 以單次呼叫取得帶有**所有必要屬性**的完整帳戶快照(餘額、Equity、槓桿、貨幣、伺服器時間等)。

**API 資訊:**

* **低階 API:** `MT5Account.account_summary(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.AccountHelper`
* **Proto 定義:** `AccountSummary`(定義於 `mt5-term-api-account-helper.proto`)

### RPC

* **服務:** `mt5_term_api.AccountHelper`
* **方法:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **低階用戶端(產生的):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 以單次呼叫取得帶有所有必要屬性的完整帳戶快照。
* **為何需要它。** 取得多個帳戶屬性(餘額、Equity、槓桿等)最有效率的方式。
* **何時使用。** 一般帳戶資訊請使用此方法。僅在需要單一特定屬性時才使用 `account_info_*` 方法。

---

## 🎯 用途

用它來取得完整的帳戶資訊:

* 取得帳戶概覽的**建議**方法
* 以單次呼叫取得餘額、Equity、信用額
* 檢查帳戶登入帳號、名稱、伺服器、公司
* 取得槓桿與交易模式(demo/real)
* 取得帳戶貨幣
* 取得帶有 UTC 偏移的伺服器時間
* 有效率 - 一次往返而非多次呼叫

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [account_summary - 運作方式](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## 方法簽章

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**請求訊息:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**回覆訊息:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 輸入

| 參數          | 類型                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime`(選用)   | gRPC 呼叫的 deadline(UTC datetime)              |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                    |

**不需要 property_id** - 此方法會回傳所有可用屬性。

**Deadline 選項:**

```python
from datetime import datetime, timedelta, timezone

# 1. 使用 deadline(建議做法)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. 使用 cancellation event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. 無 deadline(若已設定則使用預設逾時)
summary = await account.account_summary()
```

---

## ⬆️ 輸出 - `AccountSummaryData`

| 欄位                                   | 類型                        | Python 類型 | 說明                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | 帳戶號碼                                       |
| `account_balance`                      | `double`                    | `float`     | 以存款貨幣計的帳戶餘額                  |
| `account_equity`                       | `double`                    | `float`     | 帳戶 Equity(餘額 + 浮動獲利/虧損)      |
| `account_user_name`                    | `string`                    | `str`       | 帳戶擁有者名稱                                   |
| `account_leverage`                     | `int64`                     | `int`       | 帳戶槓桿(例如 100 表示 1:100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | 交易模式: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | 經紀商/公司名稱                                  |
| `account_currency`                     | `string`                    | `str`       | 帳戶貨幣(USD、EUR 等)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | 目前的伺服器時間                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | 伺服器時區相對於 UTC 的偏移(分鐘)         |
| `account_credit`                       | `double`                    | `float`     | 以存款貨幣計的帳戶信用額                   |
| `account_margin`                       | `double`                    | `float`     | 目前已用的保證金(存款貨幣)             |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | 伺服器時區相對於 UTC 的偏移(秒)         |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | 目前以 UTC 計的伺服器時間                            |
| `account_margin_free`                  | `double`                    | `float`     | 可用的保證金(存款貨幣)             |
| `account_margin_level`                 | `double`                    | `float`     | 以百分比計的保證金比率                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | 保證金計算模式                              |
| `account_trade_allowed`                | `bool`                      | `bool`      | 帳戶是否允許交易            |
| `account_trade_expert`                 | `bool`                      | `bool`      | 是否允許 Expert Advisor 交易            |
| `terminal_connected`                   | `bool`                      | `bool`      | 終端機是否已連線至伺服器      |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | 終端機中是否允許交易           |

**回傳值:** 此方法回傳 `AccountSummaryData` 物件,所有欄位皆可作為屬性存取。

---

## 🧱 相關 enum(來自 proto)

> **備註:** 表格為方便閱讀而顯示簡化的常數名稱。
> 在 Python 程式碼中,請使用來自 account_helper 模組的完整 enum 路徑。

### `MrpcEnumAccountTradeMode`

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demo 帳戶 |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Contest 帳戶 |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Real 帳戶 |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 存取常數
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# 檢查帳戶模式
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Real 帳戶 - 請小心!")
```

---

## 🧩 備註與提示

* **建議方法:** 這是取得帳戶資訊最有效率的方式 - 請用它取代多次 `account_info_*` 呼叫。
* **自動重新連線:** 所有 `MT5Account` 方法都內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **需要連線:** 使用此方法前必須先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **已包含保證金資訊:** 此方法已回傳 `account_margin`、`account_margin_free` 與 `account_margin_level`(加上 `account_margin_mode`)— 這些無需另外呼叫 `account_info_double()`。
* **伺服器時間:** `server_time` 欄位是 protobuf Timestamp - 以 `.ToDatetime()` 或 `.seconds` 轉換。

---

## 🔗 使用範例

### 1) 取得完整帳戶摘要

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # 取得摘要
        summary = await account.account_summary(deadline=deadline)

        # 存取欄位
        print(f"帳戶摘要:")
        print(f"  登入帳號: {summary.account_login}")
        print(f"  名稱: {summary.account_user_name}")
        print(f"  餘額: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  信用額: ${summary.account_credit:.2f}")
        print(f"  貨幣: {summary.account_currency}")
        print(f"  槓桿: 1:{summary.account_leverage}")
        print(f"  經紀商: {summary.account_company_name}")

        # 交易模式
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  模式: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 列印格式化的帳戶資訊

```python
async def print_account_info(account: MT5Account):
    """列印格式美觀的帳戶資訊"""
    summary = await account.account_summary()

    # 判斷帳戶類型
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # 計算浮動 P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"帳戶資訊")
    print(f"{'='*60}")
    print(f"帳戶:        #{summary.account_login} ({summary.account_user_name})")
    print(f"類型:        {mode}")
    print(f"經紀商:      {summary.account_company_name}")
    print(f"貨幣:        {summary.account_currency}")
    print(f"槓桿:        1:{summary.account_leverage}")
    print(f"")
    print(f"餘額:        ${summary.account_balance:,.2f}")
    print(f"信用額:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"浮動:        ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# 用法:
await print_account_info(account)
```

### 3) 檢查帳戶健康狀態

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    完整的帳戶健康檢查。

    Returns:
        帶有健康指標與狀態的字典
    """
    summary = await account.account_summary()

    # 計算指標
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # 判斷健康狀態
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # 健康評估
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"帳戶健康: {status}")
    print(f"  餘額: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# 用法:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] 帳戶需要關注!")
```

### 4) 取得伺服器時間

```python
async def get_server_time(account: MT5Account):
    """取得伺服器時間與時區資訊"""
    summary = await account.account_summary()

    # 伺服器目前以 UTC 計的時間(明確、帶時區)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # 伺服器時區相對於 UTC 的偏移
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # 伺服器的當地掛鐘時間 = 伺服器 UTC + 偏移
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"伺服器時間 (UTC): {server_utc}")
    print(f"UTC 偏移: {tz_offset_hours:+.1f} 小時")
    print(f"伺服器當地時間: {server_local}")

    return server_utc

# 用法:
server_time = await get_server_time(account)
```

### 5) 交易前驗證帳戶

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    驗證帳戶已可進行交易。

    Returns:
        若帳戶通過所有檢查則為 True
    """
    summary = await account.account_summary()

    # 檢查 1: 最低餘額
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] 餘額過低: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # 檢查 2: Equity > 餘額(無重大虧損)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] 重大虧損: ${pnl:.2f}")
        return False

    # 檢查 3: 合理的槓桿
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] 不尋常的槓桿: 1:{summary.account_leverage}")

    # 檢查 4: 支援的貨幣
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] 不支援的貨幣: {summary.account_currency}")

    print(f"[OK] 帳戶驗證通過:")
    print(f"   餘額: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   槓桿: 1:{summary.account_leverage}")

    return True

# 用法:
if await validate_for_trading(account):
    # 開始交易
    pass
else:
    print("無法在此帳戶上交易")
```

### 6) 記錄工作階段開始

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """記錄工作階段開始,附帶完整的帳戶詳細資料"""
    summary = await account.account_summary()

    # 設定記錄
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # 取得模式名稱
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # 記錄工作階段資訊
    logging.info("=" * 60)
    logging.info("交易工作階段已開始")
    logging.info(f"帳戶: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"經紀商: {summary.account_company_name}")
    logging.info(f"模式: {mode}")
    logging.info(f"餘額: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"槓桿: 1:{summary.account_leverage}")

    # 伺服器時間
    server_time = summary.server_time.ToDatetime()
    logging.info(f"伺服器時間: {server_time}")
    logging.info("=" * 60)

# 用法:
await log_session_start(account)
```

### 7) 監控帳戶 Equity

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    監控帳戶 Equity 的變化。

    Args:
        account: MT5Account 實例
        interval: 更新間隔(秒)
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # 計算變化量
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"浮動: ${floating:+,.2f} | "
                      f"變化: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"浮動: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"錯誤: {e}")

        await asyncio.sleep(interval)

# 用法:
# await monitor_equity(account, interval=10.0)  # 每 10 秒更新一次
```

### 8) 比較多個帳戶

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    取得多個帳戶的摘要。

    Args:
        accounts: MT5Account 實例清單

    Returns:
        AccountSummary 物件清單
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # 列印比較
    print("\n帳戶比較:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# 用法:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## 常見模式

### 帳戶初始化檢查

```python
async def initialize_account(account: MT5Account):
    """初始化並驗證帳戶連線"""
    # 連線
    await account.connect_by_server_name("MetaQuotes-Demo")

    # 取得摘要以確認連線
    summary = await account.account_summary()

    print(f"[OK] 已連線至帳戶 #{summary.account_login}")
    print(f"   餘額: ${summary.account_balance:.2f} {summary.account_currency}")

    # 回傳摘要以供後續使用
    return summary
```

### 風險評估

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """評估交易風險等級"""
    summary = await account.account_summary()

    # 計算風險因子
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # 風險評分
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # 檢查目前的虧損
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"風險評估: {risk}")
    print(f"  槓桿: 1:{leverage}")
    print(f"  餘額: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 另請參閱

* [account_info_double](./account_info_double.md) - 取得特定的 double 帳戶屬性(保證金等)
* [account_info_integer](./account_info_integer.md) - 取得特定的 integer 帳戶屬性
* [account_info_string](./account_info_string.md) - 取得特定的 string 帳戶屬性
