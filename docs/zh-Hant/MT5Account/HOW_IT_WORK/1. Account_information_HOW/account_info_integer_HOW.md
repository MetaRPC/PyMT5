## account_info_integer — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `account_info_integer()` 取得**整數型帳戶屬性**。

此方法用於請求在 MetaTrader 中以整數表示的數值：是否允許交易、槓桿大小、帳戶登入號、交易模式以及其他旗標或參數。

與 `account_info_double()` 不同，此方法一律回傳**整數（`int`）**。

---

## 方法簽章

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**重點：**

* 此方法為非同步，並以 `await` 呼叫。
* `property_id` 指定**要請求帳戶的哪一個整數屬性**。
* `deadline` 與 `cancellation_event` 控制呼叫的執行時間。
* 結果以一般的 Python `int` 形式回傳。

---

## 🧩 程式碼範例 — 交易前的帳戶預先驗證

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 檢查：此帳戶是否允許交易
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] 此帳戶已停用交易")
        return False

    # 檢查：槓桿是否設定正確
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] 槓桿設定無效")
        return False

    print(f"[OK] 帳戶已可交易（槓桿：1:{leverage}）")
    return True
```

在此範例中，`account_info_integer()` 被用作**旗標與參數**的來源，以進行帳戶是否可交易的基本驗證。

---

## 🟢 詳細說明

---

### 1️⃣ 檢查交易權限

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

此處請求單一整數型帳戶屬性 — 一個表示是否允許交易的旗標。

* 此方法執行一次非同步呼叫
* 回傳值為整數（`int`）

實務上，此數值被當作布林旗標使用：

* `0` — 已停用交易
* 非零值 — 允許交易

此方法本身**不會解讀**此數值 — 它只回傳一個數字。

---

### 2️⃣ 在應用程式邏輯中使用該數值

```python
if not trade_allowed:
    print("[ERROR] 此帳戶已停用交易")
    return False
```

在此階段，開始一般的使用者邏輯：

* 從 `account_info_integer()` 取得的數值被用於條件判斷
* 當交易停用時，函式執行終止

此決策完全**不在底層 API 的職責範圍內**。

---

### 3️⃣ 檢查槓桿

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

此處再次呼叫同一個方法，但使用不同的 `property_id`。

重點：

* 每次呼叫請求**恰好一個屬性**
* 此方法不快取數值
* 每個數值都獨立取得

---

### 4️⃣ 套用檢查

```python
if leverage < 1:
    print("[ERROR] 槓桿設定無效")
    return False
```

取得的數值被直接使用：

* 與預期門檻比較
* 當數值不正確時，中斷執行

與前一個情況相同：

* 此方法並不知道哪個槓桿才算可接受
* 數值解讀是呼叫端程式碼的職責

---

## 摘要

在此範例中，`account_info_integer()` 被用作整數型帳戶參數的簡易來源。

此方法以不同的 `property_id` 被多次呼叫，而所有決策邏輯都建構於回傳數值之上。

此做法能：

* 將資料取得與解讀分離
* 在不同策略中重複使用底層 API
* 明確控制交易邏輯的行為
