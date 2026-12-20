# ອ່ານຂໍ້ມູນ Account ທັງໝົດ

> **Request:** ອ່ານຂໍ້ມູນ account **ຄົບຊຸດ** ໃນຄັ້ງດຽວ ເຊັ່ນ balance, equity, leverage, ສະກຸນເງິນ ແລະເວລາ server.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.account_summary(...)` (ກຳນົດໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountHelper`
* **ຄຳນິຍາມ proto:** `AccountSummary` (ກຳນົດໃນ `mt5-term-api-account-helper.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountHelper`
* **ວິທີ:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **ແມ່ນຫຍັງ.** ອ່ານ properties ສຳຄັນທັງໝົດຂອງ account ໃນຄັ້ງດຽວ.
* **ໃຊ້ເພື່ອຫຍັງ.** ເປັນວິທີທີ່ປະຢັດການເອີ້ນ server ເມື່ອຕ້ອງການຫຼາຍ properties ເຊັ່ນ balance, equity ແລະ leverage.
* **ເວລາໃຊ້.** ໃຊ້ເມື່ອຕ້ອງການຂໍ້ມູນ account ໂດຍລວມ. ຖ້າຕ້ອງການຄ່າດຽວ ໃຫ້ໃຊ້ methods `account_info_*`.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອອ່ານຂໍ້ມູນ account ທີ່ຄົບຖ້ວນ

* **ແນະນຳ** ສຳລັບອ່ານຂໍ້ມູນ account ໂດຍລວມ
* ອ່ານ balance, equity ແລະ credit ໃນຄັ້ງດຽວ
* ກວດ login, ຊື່, server ແລະບໍລິສັດຂອງ account
* ອ່ານ leverage ແລະ trade mode (demo/real)
* ອ່ານສະກຸນເງິນຂອງ account
* ອ່ານເວລາ server ພ້ອມສ່ວນຕ່າງຈາກ UTC
* ເອີ້ນ server ຄັ້ງດຽວເພື່ອອ່ານຫຼາຍຄ່າ

---

## 📚 ບົດສອນ

ອ່ານຄູ່ມືນີ້ ເພື່ອເບິ່ງຄຳອະທິບາຍລະອຽດແຕ່ລະຂັ້ນຕອນພ້ອມຕົວຢ່າງ:
**-> [account_summary - ວິທີເຮັດວຽກ](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## ຮູບແບບການເອີ້ນ method

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**ຂໍ້ຄວາມ request:**

```protobuf
message AccountSummaryRequest {
  // ວ່າງ - ບໍ່ຕ້ອງໃຊ້ parameters
}
```

**ຂໍ້ຄວາມ reply:**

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

## 🔽 ຂໍ້ມູນເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຍົກເລີກການດຳເນີນການ                    |

**ບໍ່ຕ້ອງລະບຸ property_id** method ນີ້ສົ່ງ properties ທີ່ມີທັງໝົດກັບມາ.

**ວິທີກຳນົດ deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. ກຳນົດ deadline (ແນະນຳ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. ໃຊ້ cancellation event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. ບໍ່ກຳນົດ deadline (ໃຊ້ timeout ເລີ່ມຕົ້ນຖ້າຕັ້ງໄວ້)
summary = await account.account_summary()
```

---

## ⬆️ ຜົນລັບ - `AccountSummaryData`

| ຟິວ | ປະເພດ | Python Type | ຄຳອະທິບາຍ |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`        | ເລກ account                                       |
| `account_balance`                      | `double`                    | `float`     | Balance ຂອງ account ໃນສະກຸນເງິນຝາກ                  |
| `account_equity`                       | `double`                    | `float`     | Equity ຂອງ account (balance + floating P/L)      |
| `account_user_name`                    | `string`                    | `str`       | ຊື່ເຈົ້າຂອງ account                                   |
| `account_leverage`                     | `int64`                     | `int`       | Leverage ຂອງ account (ເຊັ່ນ 100 ສຳລັບ 1:100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | ໂໝດຊື້ຂາຍ: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | ຊື່ broker/ບໍລິສັດ                                  |
| `account_currency`                     | `string`                    | `str`       | ສະກຸນເງິນ account (USD, EUR ແລະອື່ນໆ)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | ເວລາ server ປັດຈຸບັນ                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | ສ່ວນຕ່າງເວລາ server ຈາກ UTC (ນາທີ)         |
| `account_credit`                       | `double`                    | `float`     | Credit ຂອງ account ໃນສະກຸນເງິນຝາກ                   |
| `account_margin`                       | `double`                    | `float`     | Margin ທີ່ໃຊ້ຢູ່ (ສະກຸນເງິນຝາກ)             |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | ສ່ວນຕ່າງເວລາ server ຈາກ UTC (ວິນາທີ)         |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | ເວລາ server ປັດຈຸບັນໃນ UTC                            |
| `account_margin_free`                  | `double`                    | `float`     | Free margin ທີ່ເຫຼືອ (ສະກຸນເງິນຝາກ)             |
| `account_margin_level`                 | `double`                    | `float`     | ລະດັບ margin ເປັນເປີເຊັນ                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`        | ວິທີຄຳນວນ margin                              |
| `account_trade_allowed`                | `bool`                      | `bool`      | ອະນຸຍາດໃຫ້ account ຊື້ຂາຍຫຼືບໍ່            |
| `account_trade_expert`                 | `bool`                      | `bool`      | ອະນຸຍາດໃຫ້ Expert Advisor ຊື້ຂາຍຫຼືບໍ່            |
| `terminal_connected`                   | `bool`                      | `bool`      | Terminal ເຊື່ອມຕໍ່ກັບ server ຫຼືບໍ່      |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | ອະນຸຍາດໃຫ້ terminal ຊື້ຂາຍຫຼືບໍ່           |

**ຄ່າທີ່ສົ່ງກັບ:** Method ສົ່ງ object `AccountSummaryData` ເຊິ່ງເຂົ້າເຖິງທຸກ field ໄດ້ຜ່ານ attributes.

---

## 🧱 Enums ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ຕາຕະລາງໃຊ້ຊື່ constant ແບບຫຍໍ້ເພື່ອໃຫ້ອ່ານງ່າຍ.
> ໃນ Python code ໃຫ້ໃຊ້ path ເຕັມຂອງ enum ຈາກ module account_helper.

### `MrpcEnumAccountTradeMode`

ກຳນົດໃນ `mt5-term-api-account-helper.proto`.

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-----|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demo account (ບັນຊີທົດລອງ) |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Contest account (ບັນຊີແຂ່ງຂັນ) |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Real account (ບັນຊີຈິງ) |

**ການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ເຂົ້າເຖິງ constants
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# ກວດ mode ຂອງ account
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("ເປັນ real account ລະວັງດ້ວຍ!")
```

---

## 🧩 ໝາຍເຫດ ແລະ ຄຳແນະນຳ

* **ແນະນຳ:** ຖ້າຕ້ອງການຫຼາຍຄ່າ ໃຫ້ໃຊ້ method ນີ້ແທນການເອີ້ນ `account_info_*` ຫຼາຍຄັ້ງ.
* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ທຸກ methods ຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວ ໂດຍເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນໃຊ້ method ນີ້.
* **ລວມຂໍ້ມູນ margin:** Method ນີ້ສົ່ງ `account_margin`, `account_margin_free`, `account_margin_level` ແລະ `account_margin_mode` ກັບມາແລ້ວ ຈຶ່ງບໍ່ຕ້ອງເອີ້ນ `account_info_double()` ແຍກ.
* **ເວລາ server:** Field `server_time` ເປັນ protobuf Timestamp ໃຊ້ `.ToDatetime()` ຫຼື `.seconds` ເພື່ອແປງຄ່າ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານຂໍ້ມູນ account ຄົບຊຸດ

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # ສ້າງ account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # ເຊື່ອມຕໍ່ກ່ອນ
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # ກຳນົດ deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # ອ່ານ summary
        summary = await account.account_summary(deadline=deadline)

        # ເຂົ້າເຖິງ fields
        print(f"ສະຫຼຸບ account:")
        print(f"  ເລກ login: {summary.account_login}")
        print(f"  ຊື່: {summary.account_user_name}")
        print(f"  ຍອດເງິນ: ${summary.account_balance:.2f}")
        print(f"  ມູນຄ່າບັນຊີ: ${summary.account_equity:.2f}")
        print(f"  ເຄຣດິດ: ${summary.account_credit:.2f}")
        print(f"  ສະກຸນເງິນ: {summary.account_currency}")
        print(f"  ອັດຕາ leverage: 1:{summary.account_leverage}")
        print(f"  ນາຍໜ້າ: {summary.account_company_name}")

        # ໂໝດຊື້ຂາຍ
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  ໂໝດ: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ພິມຂໍ້ມູນ account ທີ່ຈັດຮູບແບບແລ້ວ

```python
async def print_account_info(account: MT5Account):
    """ພິມຂໍ້ມູນ account ໃນຮູບແບບທີ່ອ່ານງ່າຍ"""
    summary = await account.account_summary()

    # ລະບຸປະເພດ account
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # ຄຳນວນ floating P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"ຂໍ້ມູນ ACCOUNT")
    print(f"{'='*60}")
    print(f"ບັນຊີ:     #{summary.account_login} ({summary.account_user_name})")
    print(f"ປະເພດ:        {mode}")
    print(f"ນາຍໜ້າ:      {summary.account_company_name}")
    print(f"ສະກຸນເງິນ:    {summary.account_currency}")
    print(f"ອັດຕາ leverage:    1:{summary.account_leverage}")
    print(f"")
    print(f"ຍອດເງິນ:     ${summary.account_balance:,.2f}")
    print(f"ເຄຣດິດ:      ${summary.account_credit:,.2f}")
    print(f"ມູນຄ່າບັນຊີ:      ${summary.account_equity:,.2f}")
    print(f"P/L ທີ່ຍັງລອຍຢູ່:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# ການໃຊ້:
await print_account_info(account)
```

### 3) ກວດສະພາບ account

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    ກວດສະພາບ account ຢ່າງລະອຽດ.

    ຄ່າທີ່ສົ່ງກັບ:
        Dictionary ທີ່ມີຄ່າປະເມີນສະພາບແລະ status
    """
    summary = await account.account_summary()

    # ຄຳນວນຄ່າຕ່າງໆ
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # ກຳນົດສະພາບ account
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # ປະເມີນສະພາບ account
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

    print(f"ສະພາບ account: {status}")
    print(f"  ຍອດເງິນ: ${balance:,.2f}")
    print(f"  ມູນຄ່າບັນຊີ: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# ການໃຊ້:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] ຄວນກວດສະພາບ account!")
```

### 4) ອ່ານເວລາ server

```python
async def get_server_time(account: MT5Account):
    """ອ່ານເວລາ server ແລະຂໍ້ມູນ timezone"""
    summary = await account.account_summary()

    # ເວລາປັດຈຸບັນຂອງ server ໃນ UTC (ມີ timezone ກຳກັບ)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # ສ່ວນຕ່າງເວລາຂອງ server ຈາກ UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # ເວລາທ້ອງຖິ່ນຂອງ server = server UTC + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"ເວລາ server (UTC): {server_utc}")
    print(f"ສ່ວນຕ່າງຈາກ UTC: {tz_offset_hours:+.1f} ຊົ່ວໂມງ")
    print(f"ເວລາທ້ອງຖິ່ນຂອງ server: {server_local}")

    return server_utc

# ການໃຊ້:
server_time = await get_server_time(account)
```

### 5) ກວດ account ກ່ອນຊື້ຂາຍ

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    ກວດວ່າ account ພ້ອມຊື້ຂາຍຫຼືບໍ່.

    ຄ່າທີ່ສົ່ງກັບ:
        True ຖ້າ account ຜ່ານທຸກການກວດ
    """
    summary = await account.account_summary()

    # ກວດ 1: balance ຂັ້ນຕ່ຳ
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] ຍອດເງິນຕ່ຳເກີນໄປ: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # ກວດ 2: Equity > Balance (ບໍ່ຂາດທຶນໜັກ)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] ຂາດທຶນຫຼາຍ: ${pnl:.2f}")
        return False

    # ກວດ 3: leverage ທີ່ເໝາະສົມ
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] ອັດຕາ leverage ຜິດປົກກະຕິ: 1:{summary.account_leverage}")

    # ກວດ 4: ສະກຸນເງິນທີ່ຮອງຮັບ
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] ບໍ່ຮອງຮັບສະກຸນເງິນ: {summary.account_currency}")

    print(f"[OK] ກວດ account ຜ່ານແລ້ວ:")
    print(f"   ຍອດເງິນ: ${summary.account_balance:.2f}")
    print(f"   ມູນຄ່າບັນຊີ: ${summary.account_equity:.2f}")
    print(f"   ອັດຕາ leverage: 1:{summary.account_leverage}")

    return True

# ການໃຊ້:
if await validate_for_trading(account):
    # ເລີ່ມຊື້ຂາຍ
    pass
else:
    print("ບໍ່ສາມາດຊື້ຂາຍໃນ account ນີ້")
```

### 6) ບັນທຶກການເລີ່ມ session

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """ບັນທຶກການເລີ່ມ session ພ້ອມລາຍລະອຽດ account"""
    summary = await account.account_summary()

    # ຕັ້ງຄ່າ logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # ອ່ານຊື່ mode
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # ບັນທຶກຂໍ້ມູນ session
    logging.info("=" * 60)
    logging.info("ເລີ່ມ TRADING SESSION ແລ້ວ")
    logging.info(f"Account: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"ໂໝດ: {mode}")
    logging.info(f"ຍອດເງິນ: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    # ເວລາ server
    server_time = summary.server_time.ToDatetime()
    logging.info(f"ເວລາ Server: {server_time}")
    logging.info("=" * 60)

# ການໃຊ້:
await log_session_start(account)
```

### 7) ຕິດຕາມ equity ຂອງ account

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    ຕິດຕາມການປ່ຽນແປງ equity ຂອງ account.

    ພາຣາມິເຕີ:
        account: MT5Account instance
        interval: ໄລຍະຫ່າງລະຫວ່າງການອັບເດດເປັນວິນາທີ
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # ຄຳນວນການປ່ຽນແປງ
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating P/L: ${floating:+,.2f} | "
                      f"ການປ່ຽນແປງ: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating P/L: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# ການໃຊ້:
# await monitor_equity(account, interval=10.0)  # ອັບເດດທຸກ 10 ວິນາທີ
```

### 8) ປຽບທຽບຫຼາຍ accounts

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
    ອ່ານ summary ຂອງຫຼາຍ accounts.

    ພາຣາມິເຕີ:
        accounts: ລາຍຊື່ MT5Account instances

    ຄ່າທີ່ສົ່ງກັບ:
        ລາຍຊື່ AccountSummary objects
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

    # ພິມຜົນການປຽບທຽບ
    print("\nການປຽບທຽບ accounts:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# ການໃຊ້:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## ຮູບແບບທີ່ໃຊ້ປະຈຳ

### ກວດ account ຫຼັງເຊື່ອມຕໍ່

```python
async def initialize_account(account: MT5Account):
    """ເລີ່ມແລະກວດ connection ຂອງ account"""
    # ເຊື່ອມຕໍ່
    await account.connect_by_server_name("MetaQuotes-Demo")

    # ອ່ານ summary ເພື່ອກວດ connection
    summary = await account.account_summary()

    print(f"[OK] ເຊື່ອມຕໍ່ກັບ account ແລ້ວ #{summary.account_login}")
    print(f"   ຍອດເງິນ: ${summary.account_balance:.2f} {summary.account_currency}")

    # ສົ່ງ summary ກັບເພື່ອໃຊ້ຕໍ່
    return summary
```

### ປະເມີນ risk

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """ປະເມີນລະດັບ risk ຂອງການຊື້ຂາຍ"""
    summary = await account.account_summary()

    # ຄຳນວນປັດໄຈ risk
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # ປະເມີນ risk
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # ກວດການຂາດທຶນປັດຈຸບັນ
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"ການປະເມີນ risk: {risk}")
    print(f"  ອັດຕາ leverage: 1:{leverage}")
    print(f"  ຍອດເງິນ: ${balance:.2f}")
    print(f"  ມູນຄ່າບັນຊີ: ${equity:.2f}")

    return risk
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [account_info_double](./account_info_double.md) - ອ່ານ account property ປະເພດ double ເຊັ່ນ margin
* [account_info_integer](./account_info_integer.md) - ອ່ານ account property ປະເພດ integer ທີ່ລະບຸ
* [account_info_string](./account_info_string.md) - ອ່ານ account property ປະເພດ string ທີ່ລະບຸ
