## account_info_string — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `account_info_string()` 攞**交易帳戶嘅字串屬性**。

呢個方法用嚟請求 MetaTrader 入面以字串表示嘅數值：伺服器名稱、帳戶名稱、存款幣別，同其他文字參數。

佢會做**一個請求**同傳返**一個字串數值（`str`）**。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `property_id` 指定**要請求邊一個字串屬性**
* `deadline` 同 `cancellation_event` 控制執行時間
* 結果以一般 Python 字串（`str`）形式傳返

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

喺呢個範例入面，`account_info_string()` 用嚟攞伺服器名稱，再驗證帳戶係咪連去預期嘅交易環境。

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

呢一步請求帳戶嘅單一字串屬性。

* `ACCOUNT_SERVER` 指定**要攞邊一個數值**
* 呢個方法以非同步方式等回應
* 結果係一般 Python 字串

呢度唔會發生嘅事：

* 唔驗證字串內容
* 唔做大小寫正規化
* 唔解讀數值

呢個方法只係傳返由終端機收到嘅文字值。

---

### 2️⃣ 處理攞到嘅字串

```python
if server.lower() != expected_server.lower():
```

攞到數值之後，就開始使用者應用程式邏輯。

喺呢個範例入面：

* `server` — 由終端機攞到嘅實際伺服器名稱
* `expected_server` — 使用者或者策略預期嘅伺服器名稱

兩個值都轉做小寫，方便做唔分大小寫嘅比較。

---

### 3️⃣ 對驗證結果作出反應

```python
print(f"[WARNING] 已連線至 {server}，但預期為 {expected_server}")
return False
```

如果伺服器唔相符：

* 會印出警告
* 函式傳返 `False`

呢個係應用程式碼刻意嘅決定。`account_info_string()` 方法本身：

* 唔知邊個伺服器先算正確
* 唔會對連線有效性作任何決定

---

```python
print(f"[OK] 已確認：已連線至 {server}")
return True
```

如果伺服器相符：

* 會印出確認訊息
* 函式傳返 `True`

---

## 摘要

喺呢個範例入面，`account_info_string()` 當做字串型帳戶參數嘅簡易來源。

呢個方法傳返一個字串數值，所有驗證邏輯同對結果嘅反應都完全喺呼叫端程式碼入面。