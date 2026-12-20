# အကောင့် အကျဉ်း အပြည့် ယူခြင်း

> **တောင်းဆိုမှု:** အရေးကြီးတဲ့ အချက် **အားလုံး** ပါတဲ့ အကောင့် အခြေအနေ အပြည့် ကို တစ်ခါတည်း (balance၊ equity၊ leverage၊ ငွေကြေး၊ server အချိန် စသဖြင့်)။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.account_summary(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **proto သတ်မှတ်ချက်:** `AccountSummary` (`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.AccountHelper`
* **မက်သဒ်:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** အရေးကြီးတဲ့ အချက် အားလုံး ပါတဲ့ အကောင့် အခြေအနေ အပြည့် ကို တစ်ခါတည်း ယူတယ်။
* **ဘာလို့ လိုသလဲ.** အကောင့် အချက် အများအပြား (balance၊ equity၊ leverage စသဖြင့်) ယူဖို့ အထိရောက်ဆုံး နည်း။
* **ဘယ်အချိန် သုံးမလဲ.** အထွေထွေ အကောင့် အချက် အတွက် ဒါကို သုံးပါ။ အချက် တစ်ခု တိတိ လိုမှ `account_info_*` မက်သဒ် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

အကောင့် အချက် အပြည့် ယူဖို့ သုံးပါ:

* အကောင့် အကျဉ်းချုပ် ယူဖို့ **အကြံပြု** မက်သဒ်
* balance၊ equity၊ credit ကို တစ်ခါတည်း ယူ
* အကောင့် login၊ အမည်၊ server၊ ကုမ္ပဏီ စစ်
* leverage နဲ့ အရောင်းအဝယ် ပုံစံ (demo/တကယ်) ယူ
* အကောင့် ငွေကြေး ယူ
* UTC ကွာခြားချက် နဲ့ server အချိန် ယူ
* ထိရောက်တယ် — ခေါ်မှု အများအစား အသွားအပြန် တစ်ကြိမ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [account_summary - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/1.%20Account_information_HOW/account_summary_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**တောင်းဆိုမှု စာ:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**property_id မလိုပါ** — ဒီ မက်သဒ် က ရနိုင်တဲ့ property အားလုံး ပြန်တယ်။

**deadline ရွေးချယ်မှု:**

```python
from datetime import datetime, timedelta, timezone

# deadline နဲ့ (အကြံပြု)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# ပယ်ဖျက် event နဲ့
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# deadline မပါ (သတ်မှတ်ထားရင် ပုံသေ timeout သုံး)
summary = await account.account_summary()
```

---

## ⬆️ ရလဒ် - `AccountSummaryData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login` | `int64` | `int` | အကောင့် နံပါတ် |
| `account_balance` | `double` | `float` | အပ်ငွေ ငွေကြေး နဲ့ အကောင့် balance |
| `account_equity` | `double` | `float` | အကောင့် equity (balance + floating အမြတ်/အရှုံး) |
| `account_user_name` | `string` | `str` | အကောင့် ပိုင်ရှင် အမည် |
| `account_leverage` | `int64` | `int` | အကောင့် leverage (ဥပမာ 1:100 အတွက် 100) |
| `account_trade_mode` | `MrpcEnumAccountTradeMode` | `int` | အရောင်းအဝယ် ပုံစံ: 0=DEMO, 1=CONTEST, 2=REAL |
| `account_company_name` | `string` | `str` | broker/ကုမ္ပဏီ အမည် |
| `account_currency` | `string` | `str` | အကောင့် ငွေကြေး (USD, EUR စသဖြင့်) |
| `server_time` | `google.protobuf.Timestamp` | `Timestamp` | လက်ရှိ server အချိန် |
| `utc_timezone_server_time_shift_minutes` | `int64` | `int` | UTC ကနေ server အချိန်ဇုန် ကွာခြားချက် (မိနစ်) |
| `account_credit` | `double` | `float` | အပ်ငွေ ငွေကြေး နဲ့ အကောင့် credit |
| `account_margin` | `double` | `float` | လက်ရှိ သုံးနေတဲ့ margin (အပ်ငွေ ငွေကြေး) |
| `server_utc_offset_seconds` | `int32` | `int` | UTC ကနေ server အချိန်ဇုန် ကွာခြားချက် (စက္ကန့်) |
| `server_time_utc` | `google.protobuf.Timestamp` | `Timestamp` | UTC နဲ့ လက်ရှိ server အချိန် |
| `account_margin_free` | `double` | `float` | သုံးလို့ရတဲ့ လွတ်နေတဲ့ margin (အပ်ငွေ ငွေကြေး) |
| `account_margin_level` | `double` | `float` | ရာခိုင်နှုန်း နဲ့ margin အဆင့် |
| `account_margin_mode` | `MrpcEnumAccountMarginMode` | `int` | margin တွက်ပုံ |
| `account_trade_allowed` | `bool` | `bool` | အကောင့် မှာ အရောင်းအဝယ် လုပ်လို့ရမရ |
| `account_trade_expert` | `bool` | `bool` | Expert Advisor အရောင်းအဝယ် လုပ်လို့ရမရ |
| `terminal_connected` | `bool` | `bool` | terminal က server နဲ့ ချိတ်ထားမထား |
| `terminal_trade_allowed` | `bool` | `bool` | terminal မှာ အရောင်းအဝယ် လုပ်လို့ရမရ |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က အကွက် အားလုံး ကို attribute အနေနဲ့ ဖတ်လို့ရတဲ့ `AccountSummaryData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** ဇယား တွေ က ဖတ်ရလွယ်အောင် ကိန်းသေ အမည် အတို ပြထားတယ်။
> Python ကုဒ် မှာ account_helper module က enum လမ်း အပြည့် သုံးပါ။

### `MrpcEnumAccountTradeMode`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | demo အကောင့် |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | contest အကောင့် |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | တကယ့် အကောင့် |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ကိန်းသေ သုံး
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# အကောင့် ပုံစံ စစ်
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("real အကောင့် - သတိထား!")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အကြံပြု မက်သဒ်:** အကောင့် အချက် ယူဖို့ အထိရောက်ဆုံး နည်း — `account_info_*` အများအပြား ခေါ်မယ့် အစား ဒါကို သုံးပါ။
* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **ချိတ်ဆက်မှု လိုတယ်:** ဒီ မက်သဒ် မသုံးခင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ရမယ်။
* **margin အချက် ပါတယ်:** ဒီ မက်သဒ် က `account_margin`၊ `account_margin_free`၊ `account_margin_level` (နဲ့ `account_margin_mode`) ကို ပြန်ပြီးသား — အဲဒီ အတွက် `account_info_double()` သီးခြား ခေါ်စရာ မလို။
* **server အချိန်:** `server_time` အကွက် က protobuf Timestamp — `.ToDatetime()` သို့မဟုတ် `.seconds` နဲ့ ပြောင်းပါ။

---

## 🔗 ဥပမာ

### 1) အကောင့် အကျဉ်း အပြည့် ယူခြင်း

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # အကောင့် instance ဆောက်
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # အရင် ချိတ်
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline သတ်မှတ်
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # အကျဉ်း ယူ
        summary = await account.account_summary(deadline=deadline)

        # အကွက် တွေ ကြည့်
        print(f"အကောင့် အကျဉ်း:")
        print(f"  login: {summary.account_login}")
        print(f"  အမည်: {summary.account_user_name}")
        print(f"  balance: ${summary.account_balance:.2f}")
        print(f"  equity: ${summary.account_equity:.2f}")
        print(f"  credit: ${summary.account_credit:.2f}")
        print(f"  ငွေကြေး: {summary.account_currency}")
        print(f"  leverage: 1:{summary.account_leverage}")
        print(f"  broker: {summary.account_company_name}")

        # အရောင်းအဝယ် ပုံစံ
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  mode: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) အကောင့် အချက် ကို ပုံစံချပြီး ပုံနှိပ်ခြင်း

```python
async def print_account_info(account: MT5Account):
    """အကောင့် အချက်အလက် ကို ပုံစံချပြီး ပြတယ်။"""
    summary = await account.account_summary()

    # အကောင့် အမျိုးအစား သတ်မှတ်
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # floating အမြတ်/အရှုံး တွက်
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"အကောင့် အချက်အလက်")
    print(f"{'='*60}")
    print(f"အကောင့်:     #{summary.account_login} ({summary.account_user_name})")
    print(f"အမျိုးအစား:        {mode}")
    print(f"broker:      {summary.account_company_name}")
    print(f"ငွေကြေး:    {summary.account_currency}")
    print(f"leverage:    1:{summary.account_leverage}")
    print(f"")
    print(f"balance:     ${summary.account_balance:,.2f}")
    print(f"credit:      ${summary.account_credit:,.2f}")
    print(f"equity:      ${summary.account_equity:,.2f}")
    print(f"ရေပေါ်:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# သုံးပုံ:
await print_account_info(account)
```

### 3) အကောင့် ကျန်းမာရေး စစ်ခြင်း

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    အကောင့် ကျန်းမာရေး ကို စုံစမ်း စစ်တယ်။

    Returns:
        ကျန်းမာရေး ကိန်းဂဏန်း နဲ့ အခြေအနေ ပါတဲ့ dictionary
    """
    summary = await account.account_summary()

    # တိုင်းတာချက် တွက်
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # ကျန်းမာရေး အခြေအနေ သတ်မှတ်
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # ကျန်းမာရေး အကဲဖြတ်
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

    print(f"အကောင့် ကျန်းမာရေး: {status}")
    print(f"  balance: ${balance:,.2f}")
    print(f"  equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# သုံးပုံ:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] အကောင့် ကို ဂရုစိုက်ဖို့ လိုတယ်!")
```

### 4) server အချိန် ယူခြင်း

```python
async def get_server_time(account: MT5Account):
    """server အချိန် နဲ့ timezone အချက်အလက် ယူတယ်။"""
    summary = await account.account_summary()

    # server ရဲ့ လက်ရှိ အချိန် UTC (မရှုပ်၊ အချိန်ဇုန် ပါ)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # server အချိန်ဇုန် က UTC နဲ့ ဘယ်လောက် ကွာ
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # server ရဲ့ နံရံနာရီ အချိန် = server UTC + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"server အချိန် (UTC): {server_utc}")
    print(f"UTC ကွာခြားချက်: {tz_offset_hours:+.1f} နာရီ")
    print(f"server ဒေသ အချိန်: {server_local}")

    return server_utc

# သုံးပုံ:
server_time = await get_server_time(account)
```

### 5) အရောင်းအဝယ် မလုပ်ခင် အကောင့် စစ်ခြင်း

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    အကောင့် က အရောင်းအဝယ် အတွက် အဆင်သင့် ဖြစ်မဖြစ် စစ်တယ်။

    Returns:
        စစ်ချက် အားလုံး အောင်ရင် True
    """
    summary = await account.account_summary()

    # စစ်ချက် 1: အနည်းဆုံး balance
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] balance အရမ်းနည်းတယ်: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # စစ်ချက် 2: equity က balance ထက် ကြီး (အရှုံး ကြီးကြီး မရှိ)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] အရှုံး ကြီးတယ်: ${pnl:.2f}")
        return False

    # စစ်ချက် 3: leverage သင့်တော်
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] ပုံမှန်မဟုတ်တဲ့ leverage: 1:{summary.account_leverage}")

    # စစ်ချက် 4: သုံးလို့ရတဲ့ ငွေကြေး
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] ဒီ ငွေကြေး မသုံးဘူး: {summary.account_currency}")

    print(f"[OK] အကောင့် စစ်ဆေးမှု အောင်တယ်:")
    print(f"   balance: ${summary.account_balance:.2f}")
    print(f"   equity: ${summary.account_equity:.2f}")
    print(f"   leverage: 1:{summary.account_leverage}")

    return True

# သုံးပုံ:
if await validate_for_trading(account):
    # အရောင်းအဝယ် စ
    pass
else:
    print("ဒီ အကောင့် မှာ အရောင်းအဝယ် မလုပ်နိုင်ဘူး")
```

### 6) session စတင်မှု မှတ်ခြင်း

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """session စတင်တာ ကို အကောင့် အသေးစိတ် အပြည့် နဲ့ မှတ်တယ်။"""
    summary = await account.account_summary()

    # မှတ်တမ်း ပြင်
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # ပုံစံ အမည် ယူ
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # session အချက် မှတ်
    logging.info("=" * 60)
    logging.info("အရောင်းအဝယ် session စတင်ပြီး")
    logging.info(f"အကောင့်: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"broker: {summary.account_company_name}")
    logging.info(f"ပုံစံ: {mode}")
    logging.info(f"balance: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"leverage: 1:{summary.account_leverage}")

    # server အချိန်
    server_time = summary.server_time.ToDatetime()
    logging.info(f"server အချိန်: {server_time}")
    logging.info("=" * 60)

# သုံးပုံ:
await log_session_start(account)
```

### 7) အကောင့် equity စောင့်ကြည့်ခြင်း

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    အကောင့် equity ပြောင်းလဲမှု ကို စောင့်ကြည့်တယ်။

    Args:
        account: MT5Account instance
        interval: update ကြားကာလ စက္ကန့်
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # ပြောင်းလဲမှု တွက်
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"equity: ${equity:,.2f} | "
                      f"ရေပေါ်: ${floating:+,.2f} | "
                      f"ပြောင်းလဲမှု: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"equity: ${equity:,.2f} | "
                      f"ရေပေါ်: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"အမှား: {e}")

        await asyncio.sleep(interval)

# သုံးပုံ:
# await monitor_equity(account, interval=10.0)  # 10 စက္ကန့် တစ်ခါ အပ်ဒိတ်
```

### 8) အကောင့် အများ နှိုင်းခြင်း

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
    အကောင့် အများအပြား ရဲ့ အကျဉ်း ယူတယ်။

    Args:
        accounts: MT5Account instance စာရင်း

    Returns:
        AccountSummary object စာရင်း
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

    # နှိုင်းချက် ပုံနှိပ်
    print("\nအကောင့် နှိုင်းယှဉ်ချက်:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# သုံးပုံ:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## အသုံးများတဲ့ ပုံစံ

### အကောင့် စတင် စစ်ချက်

```python
async def initialize_account(account: MT5Account):
    """အကောင့် ချိတ်ဆက်မှု စတင်ပြီး စစ်တယ်။"""
    # ချိတ်
    await account.connect_by_server_name("MetaQuotes-Demo")

    # ချိတ်မိမမိ စစ်ဖို့ အကျဉ်း ယူ
    summary = await account.account_summary()

    print(f"[OK] ချိတ်ထားတယ် အကောင့် #{summary.account_login}")
    print(f"   balance: ${summary.account_balance:.2f} {summary.account_currency}")

    # နောက်ထပ် သုံးဖို့ အကျဉ်း ပြန်ပေး
    return summary
```

### အန္တရာယ် ခန့်မှန်းချက်

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """အရောင်းအဝယ် risk အဆင့် ကို ခန့်မှန်းတယ်။"""
    summary = await account.account_summary()

    # အန္တရာယ် အချက် တွက်
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # အန္တရာယ် အမှတ်
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # လက်ရှိ အရှုံး စစ်
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"risk ခန့်မှန်းချက်: {risk}")
    print(f"  leverage: 1:{leverage}")
    print(f"  balance: ${balance:.2f}")
    print(f"  equity: ${equity:.2f}")

    return risk
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [account_info_double](./account_info_double.md) - double အကောင့် အချက် သီးသန့် ယူခြင်း (margin စသဖြင့်)
* [account_info_integer](./account_info_integer.md) - ကိန်းပြည့် အကောင့် အချက် သီးသန့် ယူခြင်း
* [account_info_string](./account_info_string.md) - စာသား အကောင့် အချက် သီးသန့် ယူခြင်း
