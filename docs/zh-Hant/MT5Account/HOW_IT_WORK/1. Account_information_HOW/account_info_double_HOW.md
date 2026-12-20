## account_info_double — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `account_info_double()` 取得**特定的數值型帳戶屬性**。

此方法的設計目的是請求**恰好一個以浮點數儲存的帳戶數值**（例如餘額、Equity、保證金程度）。

它執行**一個請求**並回傳**一個 `float` 型別的數值**。

此方法不執行任何彙總、驗證或交易邏輯。

簡而言之：

> 此方法只是請求 *「給我這個數值型帳戶屬性」*，
> 並以一般的 Python `float` 形式回傳結果。

---

## 方法簽章

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**重點：**

* 此方法為**非同步**，必須以 `await` 呼叫。
* `property_id` 指定**要請求哪一個帳戶屬性**。
* `deadline` 與 `cancellation_event` 控制**呼叫的執行時間**。
* 回傳值為**一般的 Python `float`**。

---

## 🧩 程式碼範例 — 交易前檢查保證金程度

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"保證金程度：{margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"保證金程度 {margin_level:.2f}% 低於最低值 {min_level:.2f}%"
        )

    return True
```

在此範例中，`account_info_double()` 被用作一個**基礎元件**，於開倉前進行簡單的安全檢查。

---

## 🟢 詳細說明

---

### 1️⃣ 方法呼叫

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

這一行針對單一數值型帳戶屬性執行**一個請求**。

* `ACCOUNT_MARGIN_LEVEL` 指定**要取得哪一個數值**
* 此方法以非同步方式等待終端機的回應
* 執行成功後，回傳一個 `float`

在此階段：

* 不執行任何驗證
* 不進行任何數值解讀
* 數值會完全依照終端機提供的內容原樣回傳

---

### 2️⃣ 處理回傳值

```python
print(f"保證金程度：{margin_level:.2f}%")
```

回傳值為**一般的 Python 數字**。

* 沒有 protobuf 物件
* 沒有巢狀結構
* 不需要額外的資料解析

此數值可立即用於計算、記錄或條件判斷。

---

### 3️⃣ 套用業務邏輯

```python
if margin_level < min_level:
    raise ValueError(...)
```

取得數值後，便開始**一般的使用者應用程式邏輯**。

在此範例中：

* `margin_level` 是從 `account_info_double()` 回傳的數值
* `min_level` 是由策略邏輯或風險管理所定義的門檻

程式碼只是比較兩個數字並做出決策：

* 若保證金程度低於可接受範圍 — 中斷執行
* 若條件滿足 — 函式成功完成

理解職責邊界很重要：

* `account_info_double()` **只回傳一個數字**
* 比較、解讀以及對數值的反應**不屬於 API 的一部分**

這正是底層方法的預期使用方式 — 作為資料來源，在其之上建構你自己的策略邏輯。

---

## 此方法的作用

* 請求**一個數值型帳戶屬性**
* 執行**一次非同步呼叫**
* 回傳**一個 `float` 型別的數值**

典型使用情境：

* 檢查餘額
* 監控 Equity
* 控管保證金與可用保證金
* 風險管理條件


---

## 摘要

* `account_info_double()` 是用於數值型帳戶屬性的**底層 getter**。
* 每次呼叫取得**恰好一個屬性**。
* 此方法回傳**乾淨、可直接使用的 Python `float`**。
* 所有決策邏輯都保留在呼叫端的程式碼中。
