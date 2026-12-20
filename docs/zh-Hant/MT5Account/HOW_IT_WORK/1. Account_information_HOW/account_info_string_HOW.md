## account_info_string — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `account_info_string()` 取得**交易帳戶的字串屬性**。

此方法用於請求在 MetaTrader 中以字串表示的數值：伺服器名稱、帳戶名稱、存款幣別以及其他文字參數。

此方法執行**一個請求**並回傳**一個字串數值（`str`）**。

---

## 方法簽章

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

重點：

* 此方法為非同步，必須以 `await` 呼叫
* `property_id` 指定**要請求哪一個字串屬性**
* `deadline` 與 `cancellation_event` 控制執行時間
* 結果以一般的 Python 字串（`str`）形式回傳

---

## 🧩 程式碼範例 — 驗證伺服器連線

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] 已連線至 {server}，但預期為 {expected_server}")
        return False

    print(f"[OK] 已確認：已連線至 {server}")
    return True
```

在此範例中，`account_info_string()` 被用來取得伺服器名稱，隨後驗證帳戶是否已連線至預期的交易環境。

---

## 🟢 詳細說明

---

### 1️⃣ 請求字串屬性

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

在此步驟中，請求帳戶的單一字串屬性。

* `ACCOUNT_SERVER` 指定**要取得哪一個數值**
* 此方法以非同步方式等待回應
* 結果為一般的 Python 字串

此處不會發生的事：

* 不驗證字串內容
* 不進行大小寫正規化
* 不解讀數值

此方法只是回傳從終端機收到的文字值。

---

### 2️⃣ 處理取得的字串

```python
if server.lower() != expected_server.lower():
```

取得數值後，便開始使用者應用程式邏輯。

在此範例中：

* `server` — 從終端機取得的實際伺服器名稱
* `expected_server` — 使用者或策略預期的伺服器名稱

兩個值都轉為小寫，以便進行不分大小寫的比較。

---

### 3️⃣ 對驗證結果做出反應

```python
print(f"[WARNING] 已連線至 {server}，但預期為 {expected_server}")
return False
```

若伺服器不相符：

* 印出警告
* 函式回傳 `False`

這是應用程式碼中刻意做出的決策。`account_info_string()` 方法本身：

* 並不知道哪個伺服器才算正確
* 不對連線有效性做出任何決策

---

```python
print(f"[OK] 已確認：已連線至 {server}")
return True
```

若伺服器相符：

* 印出確認訊息
* 函式回傳 `True`

---

## 摘要

在此範例中，`account_info_string()` 被用作字串型帳戶參數的簡易來源。

此方法回傳一個字串數值，而所有驗證邏輯與對結果的反應都完全在呼叫端程式碼之內。
