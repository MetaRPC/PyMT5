## positions_total — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `positions_total()` 攞帳戶上**目前未平倉部位數量**，再同指定目標值比較。

呢種情境常見於風險管理同房交易狀態控管：

* 限制部位最大數量
* 維持指定交易數量
* 控管帳戶過載

呢個方法純粹當實際狀態來源用。

---

## 方法簽章

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* 唔接受篩選條件或者參數
* **只傳返未平倉部位數量**
* 唔做檢查或者比較

---

## 🧩 程式碼範例 — 將部位數量同目標值比較

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] 恰好達到目標：{current} 個部位")
    elif difference > 0:
        print(f"[INFO] 高於目標 {abs(difference)} 個（{current}/{target_positions}）")
    else:
        print(f"[INFO] 低於目標 {abs(difference)} 個（{current}/{target_positions}）")

    return result
```

呢個範例示範針對指定上限檢查交易狀態嘅實用檢查。

---

## 🟢 詳細說明

---

### 1️⃣ 攞目前部位數量

```python
data = await account.positions_total()
current = data.total_positions
```

呢一步：

* 執行一個非同步請求
* 伺服器傳返**未平倉**部位數量
* 唔會傳輸額外資訊

呢個方法傳返目前狀態，唔係歷史。

---

### 2️⃣ 同目標值比較

```python
difference = current - target_positions
```

使用者邏輯由呢度開始：

* 計算同目標偏差
* 正數表示超過上限
* 負數表示部位不足

---

### 3️⃣ 砌出狀態

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

狀態完全由使用者定義：

* `exact` — 目前數量符合目標
* `above` — 部位多過所需
* `below` — 部位少過所需

API 唔解讀結果。

---

### 4️⃣ 對結果作出反應

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

呢一步：

* 作決定
* 做記錄
* 必要時交易邏輯可以放喺呢度（平倉／開倉）

---

### 5️⃣ 傳返彙整結果

```python
return result
```

呢個函式傳返包含已解讀狀態嘅結構。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`positions_total()`**：

* 只傳返未平倉部位數量
* 唔知「目標」或者「上限」咩意思
* 唔作決定

**使用者程式碼**：

* 設定目標值
* 將目前狀態同目標比較
* 解讀結果
* 採取進一步動作

---

## 摘要

呢個範例說明簡單但重要嘅狀態控管模式：

> **攞目前值 → 同目標比較 → 作決定**

`positions_total()` 提供實際帳戶狀態，所有控管同房管理邏輯都喺使用者端實作。