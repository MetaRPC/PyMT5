## symbol_params_many — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_params_many()`，透過分頁載入取得**所有商品的參數**。

`symbol_params_many()` 方法的設計目的是一次批次取得多個商品的資訊。由於商品的數量可能很大，此 API 使用**分頁**。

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

* 此方法為非同步，並以 `await` 呼叫
* 請求參數透過 `SymbolParamsManyRequest` 物件傳入
* 分頁設定在請求中指定
* 此方法每次呼叫回傳一頁資料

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

在此範例中，`symbol_params_many()` 方法被置於迴圈中使用，以依序取得所有頁面。

---

## 🟢 詳細說明

---

### 1️⃣ 初始化分頁參數

```python
page_number = 0
items_per_page = 100
```

* `page_number` 指定頁碼（編號從 `0` 開始）
* `items_per_page` 決定每頁的最大商品數量

頁面大小由使用者依速度與資料量之間的平衡來選擇。

---

### 2️⃣ 組出請求

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

在迴圈的每一步：

* 建立一個新的請求物件
* 在其中設定目前的頁面參數

此方法不儲存分頁狀態 — 所有頁面管理都在使用者程式碼端。

---

### 3️⃣ 取得一頁資料

```python
data = await account.symbol_params_many(request)
```

在此步驟中：

* 執行一次非同步呼叫
* 伺服器回傳一頁商品
* 回應包含：

  * 目前頁面的商品參數清單
  * 商品的總數量（`symbols_total`）

---

### 4️⃣ 累積結果

```python
all_symbols.extend(data.symbol_infos)
```

取得的資料被加入整體清單。

此 API 不會自動彙整頁面 — 這是在使用者程式碼中手動完成的。

---

### 5️⃣ 迴圈退出條件

```python
if len(all_symbols) >= data.symbols_total:
    break
```

當下列情況時迴圈終止：

* 已收集的商品數量達到總數

---

```python
if len(data.symbol_infos) == 0:
    break
```

額外的安全檢查：

* 若伺服器回傳一個空頁面
* 進一步的請求便失去意義

---

### 6️⃣ 前往下一頁

```python
page_number += 1
```

處理完目前頁面之後，頁碼遞增並繼續迴圈。

---

## 底層方法的作用

明確的職責邊界：

**`symbol_params_many()`**：

* 回傳一頁商品參數
* 回報商品的總數量
* 不管理分頁
* 不彙整資料

**`get_all_symbols()`**：

* 管理頁碼
* 累積結果
* 決定終止條件
* 組出最終清單

---

## 摘要

此範例示範了使用分頁底層方法時的標準模式：

> **請求頁面 → 處理資料 → 檢查條件 → 請求下一頁**

`symbol_params_many()` 方法提供以頁面為單位的資料存取，而所有迭代與彙整邏輯都在使用者程式碼端實作。
