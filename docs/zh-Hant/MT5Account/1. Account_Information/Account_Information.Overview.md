# MT5Account - 帳戶資訊 - 總覽

> 帳戶餘額、Equity、保證金、槓桿、貨幣以及其他帳戶屬性。使用本頁來選擇存取帳戶狀態的正確 API。

## 📁 這裡有什麼

* **[account_summary](./account_summary.md)** - 一次取得**所有帳戶資訊**(餘額、Equity、槓桿、信用額、伺服器時間等)。**建議做法**
* **[account_info_double](./account_info_double.md)** - 從帳戶取得**單一 double 值**(餘額、Equity、保證金、獲利、信用額、保證金比率等)。
* **[account_info_integer](./account_info_integer.md)** - 從帳戶取得**單一 integer 值**(登入帳號、槓桿、交易模式、掛單上限、是否允許交易等)。
* **[account_info_string](./account_info_string.md)** - 從帳戶取得**單一 string 值**(名稱、伺服器、貨幣、公司)。

---

## 📚 逐步教學

想要附帶逐行程式碼解析的詳細說明嗎?請參閱這些指南:

* **[account_summary - 運作方式](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - 運作方式](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - 運作方式](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - 運作方式](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 白話說明

* **account_summary** - 取得完整帳戶快照的**一站式服務**(餘額、Equity、槓桿、貨幣等)。
* **account_info_double** - 當你只需要餘額或保證金時,抓取**單一數值屬性**。
* **account_info_integer** - 抓取**單一 integer 屬性**,例如登入帳號或槓桿。
* **account_info_string** - 抓取**單一文字屬性**,例如帳戶名稱或貨幣。

> 經驗法則:需要**完整快照** - `account_summary()`;需要**單一特定值** - `account_info_*`(double/integer/string)。

---

## 快速選擇

| 若你需要                                              | 使用                       | 回傳                       | 主要輸入                             |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| 完整帳戶快照(所有值)                                 | `account_summary`         | AccountSummaryData         | *(無)*                              |
| 單一數值(餘額、Equity、保證金等)                      | `account_info_double`     | 單一 `float`               | 屬性 enum (BALANCE, EQUITY 等) |
| 單一 integer 值(登入帳號、槓桿等)                     | `account_info_integer`    | 單一 `int`                 | 屬性 enum (LOGIN, LEVERAGE 等) |
| 單一文字值(名稱、貨幣、伺服器等)                      | `account_info_string`     | 單一 `str`                 | 屬性 enum (NAME, CURRENCY 等) |

---

## ℹ️ 交叉參照與注意事項

* **保證金比率** - 使用 `account_info_double(ACCOUNT_MARGIN_LEVEL)` 以百分比取得。
* **可用保證金** - 使用 `account_info_double(ACCOUNT_MARGIN_FREE)` 取得可用保證金。
* **account_summary** 包含基本資訊(餘額、Equity、槓桿);保證金請使用 `account_info_double`。
* **account_info_*** 方法在你只需要單一屬性時較為輕量。
* **貨幣** 會影響獲利的計算方式 - 務必檢查帳戶貨幣。
* **槓桿** 決定保證金需求 - 槓桿越高 = 所需保證金越少。
* **Deadline/逾時** - 記得為 async 呼叫設定適當的 deadline。

---

## 🟢 最小程式片段

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# 取得完整帳戶快照
summary = await account.account_summary()

print(f"餘額: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"槓桿: 1:{summary.account_leverage}")
```

```python
# 取得單一屬性 - 帳戶餘額
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"餘額: ${balance:.2f}")
```

```python
# 取得帳戶槓桿
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"槓桿: 1:{leverage}")
```

```python
# 取得帳戶貨幣
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"貨幣: {currency}")
```

```python
# 檢查帳戶健康狀態
summary = await account.account_summary()

# 取得保證金比率(account_summary 不含保證金,需要另外呼叫)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] 保證金比率已達危急!")
elif margin_level < 200:
    print("[WARNING] 保證金比率偏低")
else:
    print("[OK] 保證金比率健康")
```

```python
# 交易前驗證帳戶
summary = await account.account_summary()

# 檢查是否允許交易
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("此帳戶已停用交易")

# 檢查最低餘額
if summary.account_balance < 100:
    raise ValueError(f"餘額過低: ${summary.account_balance:.2f}")

print(f"[OK] 帳戶已可交易")
print(f"   餘額: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   槓桿: 1:{summary.account_leverage}")
```

```python
# 即時監控帳戶 Equity
async def monitor_equity(interval: float = 5.0):
    """每 N 秒監控一次 Equity"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"浮動 P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# 取得所有帳戶詳細資料以供記錄
async def log_account_details():
    """記錄完整的帳戶資訊"""
    summary = await account.account_summary()

    # 取得額外的保證金資訊
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"帳戶詳細資料")
    print(f"{'='*60}")
    print(f"登入帳號:        #{summary.account_login}")
    print(f"名稱:            {summary.account_user_name}")
    print(f"經紀商:          {summary.account_company_name}")
    print(f"模式:            {mode}")
    print(f"貨幣:            {summary.account_currency}")
    print(f"槓桿:            1:{summary.account_leverage}")
    print(f"")
    print(f"餘額:            ${summary.account_balance:,.2f}")
    print(f"Equity:          ${summary.account_equity:,.2f}")
    print(f"信用額:          ${summary.account_credit:,.2f}")
    print(f"可用保證金:      ${free_margin:,.2f}")
    print(f"保證金比率:      {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 另請參閱

* **商品資訊:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - 取得商品/市場資料
* **部位與訂單:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - 管理部位與訂單
* **交易:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 下單與管理交易
