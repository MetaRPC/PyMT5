## symbols_total — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbols_total()` 攞**交易商品數量**，再以此計算 Market Watch 使用率。

`symbols_total()` 方法只傳返一個數 — 商品總數。所有分析同解讀都喺使用者程式碼度做。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `selected_only=True` — 只計 Market Watch 入面嘅商品
* `selected_only=False` — 計伺服器上所有可用商品
* 呢個方法傳返包含數值 `total` 嘅物件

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

喺呢個範例入面，呢個方法用唔同參數呼叫兩次，比較商品總數同房加入 Market Watch 嘅數量。

---

## 🟢 詳細說明

---

### 1️⃣ 攞商品總數

```python
all_data = await account.symbols_total(selected_only=False)
```

呢一步：

* 做一次非同步呼叫
* 伺服器傳返平台上所有可用商品數量
* 數值喺 `all_data.total` 欄位攞

---

### 2️⃣ 攞 Market Watch 商品數量

```python
mw_data = await account.symbols_total(selected_only=True)
```

呢度再用一次呢個方法，但針對唔同資料切片：

* 只計已加入 Market Watch 嘅商品
* 結果同樣喺 `mw_data.total` 欄位

---

### 3️⃣ 擷取數值

```python
total = all_data.total
used = mw_data.total
```

呢個階段：

* 唔再用 API
* 跟住係 Python 入面對數字嘅一般處理

---

### 4️⃣ 計算使用百分比

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

使用者程式碼：

* 防範除以零
* 計算加入 Market Watch 嘅商品百分比

---

### 5️⃣ 組出結果

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` 方法只傳返一個數字，結果結構完全喺使用者端砌出嚟。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`symbols_total()`**：

* 傳返商品數量
* 唔比較數值
* 唔計百分比
* 唔得出結論

**`calculate_mw_usage()`**：

* 用唔同參數呼叫呢個方法
* 比較結果
* 執行計算
* 組出統計資料

---

## 摘要

呢個範例說明處理底層 API 嘅簡單但重要模式：

> **攞數值 → 計算 → 解讀結果**

`symbols_total()` 提供基本資料，所有分析同結論都留喺使用者程式碼度。