## account_info_double — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `account_info_double()` 攞**指定嘅數值型帳戶屬性**。

呢個方法嘅設計係請求**恰好一個以浮點數儲存嘅帳戶數值**（例如餘額、Equity、保證金程度）。

佢會做**一個請求**同傳返**一個 `float` 型別嘅數值**。

呢個方法唔會做任何彙總、驗證或者交易邏輯。

簡單講：

> 呢個方法只係請求 *「畀我呢個數值型帳戶屬性」*，
> 再以一般 Python `float` 形式傳返結果。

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

* 呢個方法係**非同步**，要用 `await` 呼叫。
* `property_id` 指定**要請求邊一個帳戶屬性**。
* `deadline` 同 `cancellation_event` 控制**呼叫嘅執行時間**。
* 傳返值係**一般嘅 Python `float`**。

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

喺呢個範例入面，`account_info_double()` 當做**基礎元件**，喺開倉前做簡單安全檢查。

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

呢一行針對單一數值型帳戶屬性做**一個請求**。

* `ACCOUNT_MARGIN_LEVEL` 指定**要攞邊一個數值**
* 呢個方法以非同步方式等終端機回應
* 成功之後會傳返一個 `float`

呢個階段：

* 唔會做驗證
* 唔會解讀數值
* 數字會完全跟終端機畀嘅原樣傳返

---

### 2️⃣ 處理傳返值

```python
print(f"保證金程度：{margin_level:.2f}%")
```

傳返值係**一般 Python 數字**。

* 冇 protobuf 物件
* 冇巢狀結構
* 唔使額外解析資料

你可以即刻用呢個數值做計算、寫 log 或者條件判斷。

---

### 3️⃣ 套用業務邏輯

```python
if margin_level < min_level:
    raise ValueError(...)
```

攞到數值之後，就開始**一般嘅使用者應用程式邏輯**。

喺呢個範例入面：

* `margin_level` 係 `account_info_double()` 傳返嘅數值
* `min_level` 係策略邏輯或者風險管理定嘅門檻

程式碼只係比較兩個數字再作決定：

* 保證金程度低於可接受範圍 — 中斷執行
* 條件滿足 — 函式順利完成

要清楚職責邊界：

* `account_info_double()` **只傳返一個數字**
* 比較、解讀同對數值嘅反應**唔屬於 API 一部份**

呢啲正正係底層方法嘅預期用法 — 當資料來源，喺上面砌你自己嘅策略邏輯。

---

## 呢個方法嘅作用

* 請求**一個數值型帳戶屬性**
* 執行**一次非同步呼叫**
* 傳返**一個 `float` 型別嘅數值**

典型用法：

* 檢查餘額
* 監控 Equity
* 控管保證金同可用保證金
* 風險管理條件


---

## 摘要

* `account_info_double()` 係數值型帳戶屬性嘅**底層 getter**。
* 每次呼叫攞**恰好一個屬性**。
* 呢個方法傳返**乾淨、可以直接用嘅 Python `float`**。
* 所有決策邏輯都留喺呼叫端程式碼。