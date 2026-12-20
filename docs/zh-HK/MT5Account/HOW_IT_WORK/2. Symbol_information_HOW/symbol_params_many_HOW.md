## symbol_params_many — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_params_many()`，透過分頁載入攞**所有商品參數**。

`symbol_params_many()` 設計係一次過批次攞多個商品資訊。商品數量可能好大，所以 API 用**分頁**。

---

## 方法簽章

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* 請求參數透過 `SymbolParamsManyRequest` 物件傳入
* 分頁設定喺請求入面指定
* 呢個方法每次呼叫傳返一頁資料

---

## 🧩 程式碼範例 — 迭代所有頁面

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"第 {page_number} 頁：取得了 {len(data.symbol_infos)} 個商品")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"取得的商品總數：{len(all_symbols)}")
    return all_symbols
```

喺呢個範例入面，`symbol_params_many()` 放喺迴圈入面依次攞晒所有頁面。

---

## 🟢 詳細說明

---

### 1️⃣ 初始化分頁參數

```python
page_number = 0
items_per_page = 100
```

* `page_number` 指定頁碼（由 `0` 開始編號）
* `items_per_page` 決定每頁最多幾多商品

頁面大小由使用者喺速度同資料量之間揀平衡。

---

### 2️⃣ 組出請求

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

迴圈每一步：

* 建立新請求物件
* 設定目前頁面參數

呢個方法唔儲存分頁狀態 — 所有分頁管理都喺使用者程式碼度。

---

### 3️⃣ 攞一頁資料

```python
data = await account.symbol_params_many(request)
```

呢一步：

* 做一次非同步呼叫
* 伺服器傳返一頁商品
* 回應包含：

  * 目前頁面商品參數清單
  * 商品總數（`symbols_total`）

---

### 4️⃣ 累積結果

```python
all_symbols.extend(data.symbol_infos)
```

攞到嘅資料加入整體清單。

API 唔會自動彙整頁面 — 要喺使用者程式碼手動做。

---

### 5️⃣ 迴圈退出條件

```python
if len(all_symbols) >= data.symbols_total:
    break
```

以下情況迴圈會停：

* 已收集數量達到總數

---

```python
if len(data.symbol_infos) == 0:
    break
```

額外安全檢查：

* 伺服器傳返空頁面
* 再請求就冇意義

---

### 6️⃣ 去下一頁

```python
page_number += 1
```

處理完目前頁面，頁碼加一，繼續迴圈。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`symbol_params_many()`**：

* 傳返一頁商品參數
* 回報商品總數
* 唔管理分頁
* 唔彙整資料

**`get_all_symbols()`**：

* 管理頁碼
* 累積結果
* 決定終止條件
* 砌出最終清單

---

## 摘要

呢個範例示範用分頁底層方法嘅標準模式：

> **請求頁面 → 處理資料 → 檢查條件 → 請求下一頁**

`symbol_params_many()` 提供以頁為單位嘅資料存取，所有迭代同彙整邏輯都喺使用者程式碼度實作。