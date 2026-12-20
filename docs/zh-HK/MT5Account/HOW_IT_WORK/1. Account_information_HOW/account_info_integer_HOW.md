## account_info_integer — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `account_info_integer()` 攞**整數型帳戶屬性**。

呢個方法用嚟請求 MetaTrader 入面以整數表示嘅數值：可唔可以交易、槓桿大細、帳戶登入號、交易模式，同其他旗標或者參數。

同 `account_info_double()` 唔同，呢個方法一律傳返**整數（`int`）**。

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

* 呢個方法係非同步，要用 `await` 呼叫。
* `property_id` 指定**要請求帳戶邊一個整數屬性**。
* `deadline` 同 `cancellation_event` 控制呼叫嘅執行時間。
* 結果以一般 Python `int` 形式傳返。

---

## 🧩 程式碼範例 — 交易前預先驗證帳戶

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 檢查：呢個帳戶可唔可以交易
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] 此帳戶已停用交易")
        return False

    # 檢查：槓桿係咪設定正確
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

喺呢個範例入面，`account_info_integer()` 當做**旗標同參數**嘅來源，做帳戶可唔可以交易嘅基本驗證。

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

呢度請求單一整數型帳戶屬性 — 一個表示可唔可以交易嘅旗標。

* 呢個方法做一次非同步呼叫
* 傳返值係整數（`int`）

實際用法上，呢個數值當布林旗標用：

* `0` — 已停用交易
* 非零值 — 允許交易

呢個方法本身**唔會解讀**呢個數值 — 只係傳返一個數字。

---

### 2️⃣ 喺應用程式邏輯入面用該數值

```python
if not trade_allowed:
    print("[ERROR] 此帳戶已停用交易")
    return False
```

呢個階段開始一般使用者邏輯：

* 由 `account_info_integer()` 攞到嘅數值用喺條件判斷
* 交易停用時，函式會停落嚟

呢個決策完全**唔屬於底層 API 職責**。

---

### 3️⃣ 檢查槓桿

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

呢度再呼叫同一個方法，但用唔同嘅 `property_id`。

重點：

* 每次呼叫請求**恰好一個屬性**
* 呢個方法唔會快取數值
* 每個數值都獨立攞

---

### 4️⃣ 套用檢查

```python
if leverage < 1:
    print("[ERROR] 槓桿設定無效")
    return False
```

攞到嘅數值直接用：

* 同預期門檻比較
* 數值唔啱就中斷執行

同之前一樣：

* 呢個方法唔知邊個槓桿先算可接受
* 解讀數值係呼叫端程式碼嘅責任

---

## 摘要

喺呢個範例入面，`account_info_integer()` 當做整數型帳戶參數嘅簡易來源。

呢個方法會用唔同嘅 `property_id` 呼叫多次，所有決策邏輯都砌喺傳返嘅數值上面。

呢種做法可以：

* 將資料攞同解讀分開
* 喺唔同策略重複用底層 API
* 清楚控制交易邏輯行為