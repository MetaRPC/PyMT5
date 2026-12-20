# खाते की पूरी summary प्राप्त करना

> **अनुरोध:** एक ही call में खाते का पूरा snapshot और **सभी ज़रूरी प्रॉपर्टी** (balance, equity, leverage, currency, server time आदि) प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.account_summary(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountHelper`
* **Proto परिभाषा:** `AccountSummary` (`mt5-term-api-account-helper.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.AccountHelper`
* **विधि:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **जनरेट किया गया Low-level client:** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** एक ही call में खाते का पूरा snapshot और सभी ज़रूरी प्रॉपर्टी देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** खाते की कई प्रॉपर्टी (balance, equity, leverage आदि) पाने का सबसे प्रभावी तरीका।
* **कब इस्तेमाल करें।** खाते की सामान्य जानकारी पाने के लिए इसे इस्तेमाल करें। सिर्फ एक खास property चाहिए हो, तभी `account_info_*` methods इस्तेमाल करें।

---

## 🎯 उद्देश्य

खाते की पूरी जानकारी पाने के लिए इसका इस्तेमाल करें:

* खाते का overview पाने के लिए यह **अनुशंसित** method है
* एक ही call में balance, equity और credit पाएँ
* खाते का login, नाम, server और company पता करें
* leverage और trade mode (demo/real) प्राप्त करें
* खाते की मुद्रा प्राप्त करें
* UTC offset के साथ server का समय प्राप्त करें
* अधिक प्रभावी — कई calls के बजाय एक round-trip

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [account_summary - यह कैसे काम करता है](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## मेथड सिग्नेचर

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request message:**

```protobuf
message AccountSummaryRequest {
  // खाली — किसी parameter की ज़रूरत नहीं
}
```

**Reply message:**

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

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation cancel करने के लिए event                    |

**property_id देने की ज़रूरत नहीं है** — यह method सभी उपलब्ध properties लौटाता है।

**Deadline के विकल्प:**

```python
from datetime import datetime, timedelta, timezone

# 1. Deadline के साथ (अनुशंसित)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. cancellation event के साथ
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. बिना deadline के (कॉन्फ़िगर होने पर default timeout इस्तेमाल होगा)
summary = await account.account_summary()
```

---

## ⬆️ आउटपुट - `AccountSummaryData`

| फ़ील्ड                                  | प्रकार                        | Python प्रकार | विवरण                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | खाते का नंबर                                       |
| `account_balance`                      | `double`                    | `float`     | खाते की जमा मुद्रा में balance                  |
| `account_equity`                       | `double`                    | `float`     | खाते की equity (balance + floating profit/loss)      |
| `account_user_name`                    | `string`                    | `str`       | खाते के मालिक का नाम                                   |
| `account_leverage`                     | `int64`                     | `int`       | खाते का leverage (जैसे 1:100 के लिए 100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | trade mode: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | broker/company का नाम                                  |
| `account_currency`                     | `string`                    | `str`       | खाते की मुद्रा (USD, EUR आदि)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | server का मौजूदा समय                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | UTC से server के timezone का अंतर (मिनट में)         |
| `account_credit`                       | `double`                    | `float`     | खाते की जमा मुद्रा में credit                   |
| `account_margin`                       | `double`                    | `float`     | अभी इस्तेमाल हो रहा margin (जमा मुद्रा में)             |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | UTC से server के timezone का अंतर (सेकंड में)         |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | UTC में server का मौजूदा समय                            |
| `account_margin_free`                  | `double`                    | `float`     | उपलब्ध free margin (जमा मुद्रा में)             |
| `account_margin_level`                 | `double`                    | `float`     | प्रतिशत में margin level                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | margin की गणना का mode                              |
| `account_trade_allowed`                | `bool`                      | `bool`      | खाते पर trading की अनुमति है या नहीं            |
| `account_trade_expert`                 | `bool`                      | `bool`      | Expert Advisor को trading की अनुमति है या नहीं            |
| `terminal_connected`                   | `bool`                      | `bool`      | terminal server से connected है या नहीं      |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | terminal में trading की अनुमति है या नहीं           |

**लौटाया गया मान:** method `AccountSummaryData` object लौटाता है। इसके सभी fields को attributes के रूप में access किया जा सकता है।

---

## 🧱 संबंधित enum (proto से)

> **ध्यान दें:** पढ़ने में आसानी के लिए तालिकाओं में constants के संक्षिप्त नाम दिए गए हैं।
> Python code में account_helper module से enum का पूरा path इस्तेमाल करें।

### `MrpcEnumAccountTradeMode`

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demo खाता |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Contest खाता |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | असली खाता |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# constants इस्तेमाल करें
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# खाते का mode जाँचें
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("असली खाता है — सावधानी बरतें!")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **अनुशंसित method:** खाते की जानकारी पाने का यह सबसे प्रभावी तरीका है — कई `account_info_*` calls के बजाय इसे इस्तेमाल करें।
* **Automatic reconnection:** अस्थायी gRPC error आने पर सभी `MT5Account` methods `execute_with_reconnect` के ज़रिए अपने आप फिर से connect करने की कोशिश करते हैं।
* **Default timeout:** अगर `deadline` की value `None` है, तो method response आने तक या server timeout होने तक प्रतीक्षा करेगा।
* **Connection ज़रूरी है:** इस method को इस्तेमाल करने से पहले `connect_by_host_port()` या `connect_by_server_name()` call करना ज़रूरी है।
* **Margin की जानकारी शामिल है:** यह method `account_margin`, `account_margin_free`, `account_margin_level` और `account_margin_mode` पहले से लौटाता है। इनके लिए अलग से `account_info_double()` call करने की ज़रूरत नहीं है।
* **Server का समय:** `server_time` field protobuf `Timestamp` है। इसे `.ToDatetime()` या `.seconds` से convert करें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) खाते का पूरा summary प्राप्त करें

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # account instance बनाएँ
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # पहले connect करें
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline तय करें
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # प्राप्त करें: summary
        summary = await account.account_summary(deadline=deadline)

        # fields देखें
        print(f"खाते की summary:")
        print(f"  login: {summary.account_login}")
        print(f"  नाम: {summary.account_user_name}")
        print(f"  balance: ${summary.account_balance:.2f}")
        print(f"  equity: ${summary.account_equity:.2f}")
        print(f"  credit: ${summary.account_credit:.2f}")
        print(f"  मुद्रा: {summary.account_currency}")
        print(f"  leverage: 1:{summary.account_leverage}")
        print(f"  broker: {summary.account_company_name}")

        # trade mode
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  mode: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) खाते की जानकारी को format करके दिखाएँ

```python
async def print_account_info(account: MT5Account):
    """खाते की जानकारी को साफ़-सुथरे format में print करें"""
    summary = await account.account_summary()

    # खाते का प्रकार निर्धारित करें
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # floating P/L की गणना करें
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"खाते की जानकारी")
    print(f"{'='*60}")
    print(f"खाता:        #{summary.account_login} ({summary.account_user_name})")
    print(f"प्रकार:       {mode}")
    print(f"broker:      {summary.account_company_name}")
    print(f"मुद्रा:       {summary.account_currency}")
    print(f"leverage:    1:{summary.account_leverage}")
    print(f"")
    print(f"balance:     ${summary.account_balance:,.2f}")
    print(f"credit:      ${summary.account_credit:,.2f}")
    print(f"equity:      ${summary.account_equity:,.2f}")
    print(f"floating P/L: ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# इस्तेमाल:
await print_account_info(account)
```

### 3) खाते की स्थिति की जाँच करें

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    खाते की स्थिति की व्यापक जाँच करें।

    Returns:
        स्थिति के metrics और status वाली dictionary
    """
    summary = await account.account_summary()

    # metrics की गणना करें
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # खाते की स्थिति निर्धारित करें
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # स्थिति का आकलन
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

    print(f"खाते की स्थिति: {status}")
    print(f"  balance: ${balance:,.2f}")
    print(f"  equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# इस्तेमाल:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] खाते पर ध्यान देने की ज़रूरत है!")
```

### 4) server का समय प्राप्त करें

```python
async def get_server_time(account: MT5Account):
    """server का समय और timezone की जानकारी प्राप्त करें"""
    summary = await account.account_summary()

    # UTC में server का मौजूदा समय (स्पष्ट और timezone-aware)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # UTC से server के timezone का अंतर
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # server का स्थानीय समय = server का UTC समय + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Server का समय (UTC): {server_utc}")
    print(f"UTC offset: {tz_offset_hours:+.1f} घंटे")
    print(f"Server का स्थानीय समय: {server_local}")

    return server_utc

# इस्तेमाल:
server_time = await get_server_time(account)
```

### 5) trade से पहले खाते की जाँच करें

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    जाँचें कि खाता ट्रेडिंग के लिए तैयार है या नहीं।

    Returns:
        सभी जाँचें सफल होने पर True
    """
    summary = await account.account_summary()

    # जाँच 1: न्यूनतम balance
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Balance बहुत कम है: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # जाँच 2: Equity > Balance (भारी नुकसान न हो)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] भारी नुकसान: ${pnl:.2f}")
        return False

    # जाँच 3: उचित leverage
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] असामान्य leverage: 1:{summary.account_leverage}")

    # जाँच 4: समर्थित मुद्रा
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] यह मुद्रा समर्थित नहीं है: {summary.account_currency}")

    print(f"[OK] खाते की जाँच सफल रही:")
    print(f"   balance: ${summary.account_balance:.2f}")
    print(f"   equity: ${summary.account_equity:.2f}")
    print(f"   leverage: 1:{summary.account_leverage}")

    return True

# इस्तेमाल:
if await validate_for_trading(account):
    # trading शुरू करें
    pass
else:
    print("इस खाते पर trading नहीं कर सकते")
```

### 6) session शुरू होने की जानकारी log करें

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """खाते की पूरी जानकारी के साथ session की शुरुआत log करें"""
    summary = await account.account_summary()

    # logging सेट करें
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # mode का नाम प्राप्त करें
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # session की जानकारी log करें
    logging.info("=" * 60)
    logging.info("ट्रेडिंग session शुरू हुआ")
    logging.info(f"खाता: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Mode: {mode}")
    logging.info(f"Balance: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    # server का समय
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Server का समय: {server_time}")
    logging.info("=" * 60)

# इस्तेमाल:
await log_session_start(account)
```

### 7) खाते की equity पर नज़र रखें

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    खाते की equity में होने वाले बदलावों पर नज़र रखें।

    Args:
        account: MT5Account instance
        interval: update का अंतराल, सेकंड में
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # बदलाव की गणना करें
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f} | "
                      f"Change: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"त्रुटि: {e}")

        await asyncio.sleep(interval)

# इस्तेमाल:
# await monitor_equity(account, interval=10.0)  # हर 10 सेकंड में update करें
```

### 8) कई खातों की तुलना करें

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
    कई खातों की summaries प्राप्त करें।

    Args:
        accounts: MT5Account instances की सूची

    Returns:
        AccountSummary objects की सूची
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

    # तुलना print करें
    print("\nखातों की तुलना:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# इस्तेमाल:
# पहला account बनाएँ: MT5Account(...)
# दूसरा account बनाएँ: MT5Account(...)
# दोनों accounts की तुलना करें: summaries = await compare_accounts([account1, account2])
```

---

## सामान्य उपयोग के तरीके

### खाते का initialization जाँचें

```python
async def initialize_account(account: MT5Account):
    """खाते का connection initialize करके उसकी पुष्टि करें"""
    # connect करें
    await account.connect_by_server_name("MetaQuotes-Demo")

    # connection की पुष्टि के लिए summary लें
    summary = await account.account_summary()

    print(f"[OK] खाते #{summary.account_login} से connection स्थापित है")
    print(f"   balance: ${summary.account_balance:.2f} {summary.account_currency}")

    # आगे इस्तेमाल के लिए summary लौटाएँ
    return summary
```

### जोखिम का आकलन

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """trading के जोखिम का स्तर आँकें"""
    summary = await account.account_summary()

    # जोखिम के कारकों की गणना करें
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # जोखिम का स्तर
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # मौजूदा नुकसान जाँचें
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"जोखिम का आकलन: {risk}")
    print(f"  leverage: 1:{leverage}")
    print(f"  balance: ${balance:.2f}")
    print(f"  equity: ${equity:.2f}")

    return risk
```

---

## 📚 यह भी देखें

* [account_info_double](./account_info_double.md) - खाते की खास double प्रॉपर्टी (margin आदि) प्राप्त करें
* [account_info_integer](./account_info_integer.md) - खाते की खास integer प्रॉपर्टी प्राप्त करें
* [account_info_string](./account_info_string.md) - खाते की खास string प्रॉपर्टी प्राप्त करें
