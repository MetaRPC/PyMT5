# Account-இன் முழுச் சுருக்கத்தைப் பெறுதல்

> கணக்கு இருப்பு, equity, leverage, நாணயம், சேவையக நேரம் உள்ளிட்ட முக்கியக் கணக்கு விவரங்கள் அனைத்தையும் ஒரே அழைப்பில் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.account_summary(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.AccountHelper`
* **Protobuf வரையறை:** `AccountSummary` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** கணக்கின் தற்போதைய நிலையை அறியத் தேவையான முக்கியப் பண்புகள் அனைத்தையும் ஒரே அழைப்பில் வழங்குகிறது.
* **எதற்குப் பயன்படும்?** பல account property-களை (balance, equity, leverage போன்றவை) பெறுவதற்கான மிகவும் திறமையான வழி.
* **எப்போது பயன்படுத்த வேண்டும்?** பொதுவான account தகவல்களுக்கு இதைப் பயன்படுத்துங்கள். ஒரு குறிப்பிட்ட property மட்டும் தேவைப்பட்டால் `account_info_*` method-களைப் பயன்படுத்துங்கள்.

---

## 🎯 நோக்கம்

account பற்றிய முழுமையான தகவலைப் பெற இதைப் பயன்படுத்துங்கள்:

* account overview-ஐப் பெற **பரிந்துரைக்கப்படும்** method
* balance, equity, credit ஆகியவற்றை ஒரே அழைப்பில் பெற
* account login, பெயர், server, நிறுவனம் ஆகியவற்றைச் சரிபார்க்க
* leverage மற்றும் trade mode-ஐ (demo/real) பெற
* account நாணயத்தைப் பெற
* UTC offset உடன் server நேரத்தைப் பெற
* பல அழைப்புகளுக்குப் பதிலாக ஒரே round-trip போதும்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [account_summary - செயல்படும் விதம்](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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
  // காலியாக உள்ளது - அளவுருக்கள் தேவையில்லை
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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் event             |

**property_id தேவையில்லை** - கிடைக்கக்கூடிய property-கள் அனைத்தையும் இந்த method திருப்பும்.

**Deadline அமைக்கும் வழிகள்:**

```python
from datetime import datetime, timedelta, timezone

# 1. deadline உடன் (பரிந்துரைக்கப்படுகிறது)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. cancellation event உடன்
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. deadline இல்லாமல் (அமைக்கப்பட்டிருந்தால் இயல்புநிலை timeout பயன்படுத்தப்படும்)
summary = await account.account_summary()
```

---

## ⬆️ வெளியீடு - `AccountSummaryData`

| புலம்                                  | வகை                        | Python Type | விளக்கம்                                            |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | account login எண்                                    |
| `account_balance`                      | `double`                    | `float`     | வைப்பு நாணயத்தில் உள்ள account balance              |
| `account_equity`                       | `double`                    | `float`     | account equity (balance + மிதக்கும் profit/loss)     |
| `account_user_name`                    | `string`                    | `str`       | account உரிமையாளரின் பெயர்                          |
| `account_leverage`                     | `int64`                     | `int`       | account leverage (எ.கா., 1:100-க்கு 100)            |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | வர்த்தக முறை: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | broker/நிறுவனப் பெயர்                                |
| `account_currency`                     | `string`                    | `str`       | account நாணயம் (USD, EUR போன்றவை)                   |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | தற்போதைய server நேரம்                               |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | UTC-இலிருந்து server நேர மண்டல வேறுபாடு (நிமிடங்களில்) |
| `account_credit`                       | `double`                    | `float`     | வைப்பு நாணயத்தில் உள்ள account credit               |
| `account_margin`                       | `double`                    | `float`     | தற்போது பயன்படுத்தப்படும் margin (வைப்பு நாணயத்தில்) |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | UTC-இலிருந்து server நேர மண்டல வேறுபாடு (விநாடிகளில்) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | UTC-இல் தற்போதைய server நேரம்                       |
| `account_margin_free`                  | `double`                    | `float`     | பயன்படுத்தக் கிடைக்கும் free margin (வைப்பு நாணயத்தில்) |
| `account_margin_level`                 | `double`                    | `float`     | margin level சதவீதத்தில்                            |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | margin கணக்கீட்டு mode                               |
| `account_trade_allowed`                | `bool`                      | `bool`      | account-இல் trading அனுமதிக்கப்பட்டுள்ளதா             |
| `account_trade_expert`                 | `bool`                      | `bool`      | Expert Advisor மூலம் trading செய்ய அனுமதி உள்ளதா     |
| `terminal_connected`                   | `bool`                      | `bool`      | terminal server-உடன் இணைக்கப்பட்டுள்ளதா               |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | terminal-இல் trading அனுமதிக்கப்பட்டுள்ளதா            |

**திரும்பும் மதிப்பு:** எல்லா field-களையும் attribute-களாக அணுகக்கூடிய `AccountSummaryData` object-ஐ method திருப்பும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** படிக்க எளிதாக இருக்க அட்டவணைகளில் சுருக்கமான constant பெயர்கள் காட்டப்பட்டுள்ளன.
> Python code-இல் account_helper module-இன் முழு enum path-ஐப் பயன்படுத்துங்கள்.

### `MrpcEnumAccountTradeMode`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | சோதனைக் கணக்கு |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | போட்டிக் கணக்கு |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | உண்மைப் பணக் கணக்கு |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# constant-களை அணுகுதல்
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# account mode-ஐச் சரிபார்த்தல்
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Real account - கவனமாகச் செயல்படுங்கள்!")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **பரிந்துரைக்கப்படும் method:** account தகவல்களைப் பெறுவதற்கான மிகவும் திறமையான வழி இது; பல `account_info_*` call-களுக்குப் பதிலாக இதைப் பயன்படுத்துங்கள்.
* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **Connection அவசியம்:** இந்த method-ஐப் பயன்படுத்தும் முன் `connect_by_host_port()` அல்லது `connect_by_server_name()`-ஐ அழைக்க வேண்டும்.
* **Margin தகவலும் அடங்கும்:** இந்த method ஏற்கெனவே `account_margin`, `account_margin_free`, `account_margin_level` மற்றும் `account_margin_mode`-ஐத் திருப்புகிறது; இவற்றுக்காக `account_info_double()`-ஐத் தனியாக அழைக்க வேண்டியதில்லை.
* **Server நேரம்:** `server_time` field protobuf Timestamp ஆகும்; `.ToDatetime()` அல்லது `.seconds` மூலம் மாற்றிப் பயன்படுத்துங்கள்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) Account சுருக்கம் முழுவதையும் பெறுதல்

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # account instance-ஐ உருவாக்குதல்
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # முதலில் இணைக்கவும்
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline அமைக்கவும்
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # சுருக்கத்தைப் பெறுதல்
        summary = await account.account_summary(deadline=deadline)

        # field-களை அணுகுதல்
        print(f"Account சுருக்கம்:")
        print(f"  Login: {summary.account_login}")
        print(f"  பெயர்: {summary.account_user_name}")
        print(f"  இருப்பு: ${summary.account_balance:.2f}")
        print(f"  கணக்கின் நிகர மதிப்பு: ${summary.account_equity:.2f}")
        print(f"  Credit: ${summary.account_credit:.2f}")
        print(f"  நாணயம்: {summary.account_currency}")
        print(f"  கடன் பெருக்க விகிதம்: 1:{summary.account_leverage}")
        print(f"  தரகர்: {summary.account_company_name}")

        # trade mode-ஐத் தேர்ந்தெடுத்தல்
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  வகை: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) வடிவமைத்த account தகவலைக் காட்டுதல்

```python
async def print_account_info(account: MT5Account):
    """account தகவல்களை ஒழுங்காக வடிவமைத்துக் காட்டுகிறது."""
    summary = await account.account_summary()

    # account வகையைத் தீர்மானித்தல்
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # floating P/L-ஐக் கணக்கிடுதல்
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"ACCOUNT தகவல்")
    print(f"{'='*60}")
    print(f"கணக்கு:     #{summary.account_login} ({summary.account_user_name})")
    print(f"வகை:        {mode}")
    print(f"தரகர்:      {summary.account_company_name}")
    print(f"நாணயம்:      {summary.account_currency}")
    print(f"கடன் பெருக்க விகிதம்:    1:{summary.account_leverage}")
    print(f"")
    print(f"இருப்பு:     ${summary.account_balance:,.2f}")
    print(f"Credit:      ${summary.account_credit:,.2f}")
    print(f"கணக்கின் நிகர மதிப்பு:      ${summary.account_equity:,.2f}")
    print(f"மிதக்கும் P/L: ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# பயன்பாடு:
await print_account_info(account)
```

### 3) Account நிலையைச் சரிபார்த்தல்

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    account நிலையை முழுமையாகச் சரிபார்க்கிறது.

    திருப்பும் மதிப்பு:
        நிலை அளவீடுகள் மற்றும் status கொண்ட Dictionary
    """
    summary = await account.account_summary()

    # அளவீடுகளைக் கணக்கிடுதல்
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # நிலையைத் தீர்மானித்தல்
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # நிலை மதிப்பீடு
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

    print(f"Account நிலை: {status}")
    print(f"  இருப்பு: ${balance:,.2f}")
    print(f"  கணக்கின் நிகர மதிப்பு: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# பயன்பாடு:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[எச்சரிக்கை] Account-ஐ கவனிக்க வேண்டும்!")
```

### 4) Server நேரத்தைப் பெறுதல்

```python
async def get_server_time(account: MT5Account):
    """server நேரம் மற்றும் timezone தகவலைப் பெறுகிறது."""
    summary = await account.account_summary()

    # UTC-இல் server-இன் தற்போதைய நேரம் (தெளிவானது; timezone தகவலுடன்)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # UTC-இலிருந்து server timezone offset
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # server-இன் உள்ளூர் நேரம் = server UTC + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Server நேரம் (UTC): {server_utc}")
    print(f"UTC offset: {tz_offset_hours:+.1f} மணி")
    print(f"Server உள்ளூர் நேரம்: {server_local}")

    return server_utc

# பயன்பாடு:
server_time = await get_server_time(account)
```

### 5) Trading-க்கு முன் account-ஐச் சரிபார்த்தல்

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    account trading-க்கு தயாராக உள்ளதா எனச் சரிபார்க்கிறது.

    திருப்பும் மதிப்பு:
        எல்லா சரிபார்ப்புகளிலும் account தேர்ச்சி பெற்றால் True
    """
    summary = await account.account_summary()

    # சரிபார்ப்பு 1: குறைந்தபட்ச balance
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[பிழை] Balance குறைவாக உள்ளது: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # சரிபார்ப்பு 2: Equity > Balance (பெரிய இழப்பு இல்லை)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[பிழை] பெரிய இழப்பு: ${pnl:.2f}")
        return False

    # சரிபார்ப்பு 3: பொருத்தமான leverage
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[எச்சரிக்கை] வழக்கத்திற்கு மாறான leverage: 1:{summary.account_leverage}")

    # சரிபார்ப்பு 4: ஆதரிக்கப்படும் நாணயம்
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[எச்சரிக்கை] ஆதரிக்கப்படாத நாணயம்: {summary.account_currency}")

    print(f"[OK] Account சரிபார்ப்பு வெற்றியடைந்தது:")
    print(f"   இருப்பு: ${summary.account_balance:.2f}")
    print(f"   கணக்கின் நிகர மதிப்பு: ${summary.account_equity:.2f}")
    print(f"   கடன் பெருக்க விகிதம்: 1:{summary.account_leverage}")

    return True

# பயன்பாடு:
if await validate_for_trading(account):
    # trading-ஐத் தொடங்குதல்
    pass
else:
    print("இந்த account-இல் trading செய்ய முடியாது")
```

### 6) Session தொடக்கத்தைப் பதிவு செய்தல்

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """account விவரங்கள் அனைத்துடன் session தொடக்கத்தைப் பதிவு செய்கிறது."""
    summary = await account.account_summary()

    # logging-ஐ அமைத்தல்
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # mode பெயரைப் பெறுதல்
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # session தகவலைப் பதிவு செய்தல்
    logging.info("=" * 60)
    logging.info("TRADING SESSION தொடங்கியது")
    logging.info(f"Account: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"நிலை: {mode}")
    logging.info(f"Balance: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    # server நேரம்
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Server நேரம்: {server_time}")
    logging.info("=" * 60)

# பயன்பாடு:
await log_session_start(account)
```

### 7) Account equity-ஐக் கண்காணித்தல்

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    account equity-யில் ஏற்படும் மாற்றங்களைக் கண்காணிக்கிறது.

    அளவுருக்கள்:
        account: MT5Account instance
        interval: Update இடைவெளி, விநாடிகளில்
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # மாற்றத்தைக் கணக்கிடுதல்
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"மிதக்கும் P/L: ${floating:+,.2f} | "
                      f"மாற்றம்: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"பிழை: {e}")

        await asyncio.sleep(interval)

# பயன்பாடு:
# await monitor_equity(account, interval=10.0)  # ஒவ்வொரு 10 விநாடிக்கும் update
```

### 8) பல account-களை ஒப்பிடுதல்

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
    பல account-களின் சுருக்கத் தகவல்களைப் பெறுகிறது.

    அளவுருக்கள்:
        accounts: MT5Account instance-களின் பட்டியல்

    திருப்பும் மதிப்பு:
        AccountSummary object-களின் பட்டியல்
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

    # ஒப்பீட்டைக் காட்டுதல்
    print("\nAccount ஒப்பீடு:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# பயன்பாடு:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## பொதுவான நடைமுறைகள்

### Account தொடக்கநிலைச் சரிபார்ப்பு

```python
async def initialize_account(account: MT5Account):
    """account connection-ஐத் தொடங்கி சரிபார்க்கிறது."""
    # இணைத்தல்
    await account.connect_by_server_name("MetaQuotes-Demo")

    # சுருக்கத்தைப் பெறுதல் to verify connection
    summary = await account.account_summary()

    print(f"[OK] account #{summary.account_login}-உடன் இணைக்கப்பட்டது")
    print(f"   இருப்பு: ${summary.account_balance:.2f} {summary.account_currency}")

    # பின்னர் பயன்படுத்த summary-ஐத் திருப்புதல்
    return summary
```

### அபாய மதிப்பீடு

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """trading அபாய அளவை மதிப்பிடுகிறது."""
    summary = await account.account_summary()

    # அபாயக் காரணிகளைக் கணக்கிடுதல்
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # அபாய மதிப்பீடு
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # தற்போதைய இழப்புகளைச் சரிபார்த்தல்
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"அபாய மதிப்பீடு: {risk}")
    print(f"  கடன் பெருக்க விகிதம்: 1:{leverage}")
    print(f"  இருப்பு: ${balance:.2f}")
    print(f"  கணக்கின் நிகர மதிப்பு: ${equity:.2f}")

    return risk
```

---

## 📚 மேலும் பார்க்க

* [account_info_double](./account_info_double.md) - குறிப்பிட்ட double account property-களைப் பெற (margin போன்றவை)
* [account_info_integer](./account_info_integer.md) - குறிப்பிட்ட integer account property-களைப் பெற
* [account_info_string](./account_info_string.md) - குறிப்பிட்ட string account property-களைப் பெற
