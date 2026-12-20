# MT5Account - ຂໍ້ມູນ Account - ພາບລວມ

> ລວມ balance, equity, margin, leverage, ສະກຸນເງິນ ແລະ properties ອື່ນໆຂອງ account. ໜ້ານີ້ຊ່ວຍເລືອກ API ສຳລັບອ່ານ state ຂອງ account.

## 📁 ວິທີອ່ານຂໍ້ມູນ

* **[account_summary](./account_summary.md)** - **ຂໍ້ມູນ account ທັງໝົດ** ໃນຄັ້ງດຽວ ເຊັ່ນ balance, equity, leverage, credit ແລະເວລາ server. **ແນະນຳ**
* **[account_info_double](./account_info_double.md)** - **ຄ່າດຽວປະເພດ double** ຈາກ account ເຊັ່ນ balance, equity, margin, profit, credit ຫຼື margin level.
* **[account_info_integer](./account_info_integer.md)** - **ຄ່າດຽວປະເພດ integer** ຈາກ account ເຊັ່ນ login, leverage, trade mode, limit orders ຫຼື trade allowed.
* **[account_info_string](./account_info_string.md)** - **ຄ່າດຽວປະເພດ string** ຈາກ account ເຊັ່ນ ຊື່, server, ສະກຸນເງິນ ຫຼືບໍລິສັດ.

---

## 📚 ບົດສອນເທື່ອລະຂັ້ນ

ຖ້າຕ້ອງການຄຳອະທິບາຍ code ແຕ່ລະແຖວ ໃຫ້ເບິ່ງຄູ່ມືເຫຼົ່ານີ້

* **[account_summary - ວິທີເຮັດວຽກ](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - ວິທີເຮັດວຽກ](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - ວິທີເຮັດວຽກ](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - ວິທີເຮັດວຽກ](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 ສະຫຼຸບການໃຊ້ງານ

* **account_summary** - ໃຊ້ອ່ານ **ຂໍ້ມູນ account ຄົບຊຸດ** ເຊັ່ນ balance, equity, leverage ແລະສະກຸນເງິນ.
* **account_info_double** - ອ່ານ **property ຕົວເລກຄ່າດຽວ** ເຊັ່ນ balance ຫຼື margin.
* **account_info_integer** - ອ່ານ **property ປະເພດ integer ຄ່າດຽວ** ເຊັ່ນ login ຫຼື leverage.
* **account_info_string** - ອ່ານ **property ຂໍ້ຄວາມຄ່າດຽວ** ເຊັ່ນຊື່ account ຫຼືສະກຸນເງິນ.

> ຖ້າຕ້ອງການ **ຂໍ້ມູນຄົບຊຸດ** ໃຫ້ໃຊ້ `account_summary()`. ຖ້າຕ້ອງການ **ຄ່າດຽວ** ໃຫ້ໃຊ້ `account_info_*` (double/integer/string).

---

## ເລືອກ method ຢ່າງວ່ອງໄວ

| ຖ້າຕ້ອງການ                                          | ໃຊ້                        | ຄ່າທີ່ສົ່ງກັບ                    | ຂໍ້ມູນເຂົ້າຫຼັກ                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| ຂໍ້ມູນ account ຄົບຊຸດ (ທຸກຄ່າ)               | `account_summary`         | AccountSummaryData         | *(ບໍ່ມີ)*                            |
| ຕົວເລກຄ່າດຽວ (balance, equity, margin ແລະອື່ນໆ)    | `account_info_double`     | ຄ່າດຽວ `float`             | Property enum (BALANCE, EQUITY, etc.) |
| ຈຳນວນເຕັມຄ່າດຽວ (login, leverage ແລະອື່ນໆ)            | `account_info_integer`    | ຄ່າດຽວ `int`               | Property enum (LOGIN, LEVERAGE, etc.) |
| ຂໍ້ຄວາມຄ່າດຽວ (ຊື່, ສະກຸນເງິນ, server ແລະອື່ນໆ)        | `account_info_string`     | ຄ່າດຽວ `str`               | Property enum (NAME, CURRENCY, etc.) |

---

## ℹ️ ລິ້ງທີ່ກ່ຽວຂ້ອງ ແລະຈຸດທີ່ຄວນລະວັງ

* **Margin Level** - ໃຊ້ `account_info_double(ACCOUNT_MARGIN_LEVEL)` ເພື່ອອ່ານຄ່າເປັນເປີເຊັນ.
* **Free Margin** - ໃຊ້ `account_info_double(ACCOUNT_MARGIN_FREE)` ເພື່ອອ່ານ margin ທີ່ຍັງເຫຼືອ.
* **account_summary** ມີຂໍ້ມູນພື້ນຖານ (balance, equity, leverage). ສຳລັບ margin ໃຫ້ໃຊ້ `account_info_double`.
* **account_info_*** ໃຊ້ resources ໜ້ອຍກວ່າຖ້າຕ້ອງການພຽງ property ດຽວ.
* **Currency** ມີຜົນຕໍ່ການຄຳນວນ profit ຄວນກວດສະກຸນເງິນຂອງ account ສະເໝີ.
* **Leverage** ກຳນົດ margin ທີ່ຕ້ອງໃຊ້ ຖ້າ leverage ສູງຂຶ້ນ ກໍຕ້ອງໃຊ້ margin ໜ້ອຍລົງ.
* **Deadline/timeout** - ກຳນົດ deadline ທີ່ເໝາະສົມສຳລັບ async calls.

---

## 🟢 ຕົວຢ່າງ code ແບບຫຍໍ້

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# ອ່ານຂໍ້ມູນ account ທັງໝົດ
summary = await account.account_summary()

print(f"ຍອດເງິນ: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# ອ່ານ property ດຽວຄື balance ຂອງ account
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"ຍອດເງິນ: ${balance:.2f}")
```

```python
# ອ່ານ leverage ຂອງ account
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"ອັດຕາ leverage: 1:{leverage}")
```

```python
# ອ່ານສະກຸນເງິນຂອງ account
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"ສະກຸນເງິນ: {currency}")
```

```python
# ກວດສະພາບ account
summary = await account.account_summary()

# ອ່ານລະດັບ margin (ຕ້ອງເອີ້ນແຍກຈາກ account_summary)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] ລະດັບ margin ຢູ່ໃນຂັ້ນວິກິດ!")
elif margin_level < 200:
    print("[WARNING] ລະດັບ margin ຕ່ຳ")
else:
    print("[OK] ລະດັບ margin ປົກກະຕິ")
```

```python
# ກວດ account ກ່ອນຊື້ຂາຍ
summary = await account.account_summary()

# ກວດວ່າອະນຸຍາດໃຫ້ຊື້ຂາຍຫຼືບໍ່
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("ບໍ່ອະນຸຍາດໃຫ້ຊື້ຂາຍໃນ account ນີ້")

# ກວດ balance ຂັ້ນຕ່ຳ
if summary.account_balance < 100:
    raise ValueError(f"Balance ຕ່ຳເກີນໄປ: ${summary.account_balance:.2f}")

print(f"[OK] Account ພ້ອມຊື້ຂາຍ")
print(f"   ຍອດເງິນ: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   ອັດຕາ leverage: 1:{summary.account_leverage}")
```

```python
# ຕິດຕາມ equity ຂອງ account ແບບ real-time
async def monitor_equity(interval: float = 5.0):
     """ຕິດຕາມ equity ທຸກໆ N ວິນາທີ"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
       f"Equity: ${summary.account_equity:,.2f} | "
              f"Floating P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# ອ່ານລາຍລະອຽດ account ທັງໝົດເພື່ອບັນທຶກ log
async def log_account_details():
     """ບັນທຶກຂໍ້ມູນ account ທັງໝົດຢ່າງຄົບຖ້ວນ"""
    summary = await account.account_summary()

    # ອ່ານຂໍ້ມູນ margin ເພີ່ມ
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"ລາຍລະອຽດ ACCOUNT")
    print(f"{'='*60}")
    print(f"ເລກ login:          #{summary.account_login}")
    print(f"ຊື່:           {summary.account_user_name}")
    print(f"ນາຍໜ້າ:         {summary.account_company_name}")
    print(f"ໂໝດ:           {mode}")
    print(f"ສະກຸນເງິນ:       {summary.account_currency}")
    print(f"ອັດຕາ leverage:       1:{summary.account_leverage}")
    print(f"")
    print(f"ຍອດເງິນ:        ${summary.account_balance:,.2f}")
    print(f"ມູນຄ່າບັນຊີ:         ${summary.account_equity:,.2f}")
    print(f"ເຄຣດິດ:         ${summary.account_credit:,.2f}")
    print(f"Free Margin (margin ທີ່ຍັງເຫຼືອ):    ${free_margin:,.2f}")
    print(f"ລະດັບ Margin:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - ອ່ານຂໍ້ມູນ symbol ແລະຕະຫຼາດ
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - ຈັດການ positions ແລະ orders
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ສົ່ງແລະຈັດການ trades
