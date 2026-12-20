## symbols_total — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbols_total()` 取得**交易商品的數量**，並以此為基礎計算 Market Watch 的使用率。

`symbols_total()` 方法只回傳一個數值 — 商品的總數量。所有分析與解讀都在使用者程式碼端執行。

---

## 方法簽章

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `selected_only=True` — 僅計算 Market Watch 中的商品
* `selected_only=False` — 計算伺服器上所有可用的商品
* 此方法回傳一個包含數值 `total` 的物件

---

## 🧩 程式碼範例 — 計算 Market Watch 使用率

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch 使用率：")
    print(f"  正在使用 {total} 個商品中的 {used} 個（{usage_pct:.1f}%）")

    return result
```

在此範例中，此方法以不同參數被呼叫兩次，以比較商品總數量與加入 Market Watch 的商品數量。

---

## 🟢 詳細說明

---

### 1️⃣ 取得商品總數量

```python
all_data = await account.symbols_total(selected_only=False)
```

在此步驟中：

* 執行一次非同步呼叫
* 伺服器回傳平台上所有可用商品的數量
* 數值可在 `all_data.total` 欄位取得

---

### 2️⃣ 取得 Market Watch 商品數量

```python
mw_data = await account.symbols_total(selected_only=True)
```

此處再次使用此方法，但針對不同的資料切片：

* 僅計算已加入 Market Watch 的商品
* 結果同樣回傳於 `mw_data.total` 欄位

---

### 3️⃣ 擷取數值

```python
total = all_data.total
used = mw_data.total
```

在此階段：

* 不再使用 API
* 接下來是在 Python 中對數字的一般處理

---

### 4️⃣ 計算使用百分比

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

使用者程式碼：

* 防範除以零
* 計算加入 Market Watch 的商品百分比

---

### 5️⃣ 組出結果

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` 方法只回傳一個數字，而結果結構則完全在使用者端組出。

---

## 底層方法的作用

明確的職責邊界：

**`symbols_total()`**：

* 回傳商品數量
* 不比較數值
* 不計算百分比
* 不得出結論

**`calculate_mw_usage()`**：

* 以不同參數呼叫此方法
* 比較結果
* 執行計算
* 組出統計資料

---

## 摘要

此範例說明了一個簡單但重要的處理底層 API 的模式：

> **取得數值 → 執行計算 → 解讀結果**

`symbols_total()` 方法提供基本資料，而所有分析與結論都保留在使用者程式碼端。
