## positions_total — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `positions_total()` 取得帳戶上**目前的未平倉部位數量**，並將其與指定的目標值比較。

此情境常見於風險管理與交易狀態控管：

* 限制部位的最大數量
* 維持指定的交易數量
* 控管帳戶過載

此方法純粹作為實際狀態的來源使用。

---

## 方法簽章

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* 不接受篩選條件或參數
* **只回傳未平倉部位的數量**
* 不執行檢查或比較

---

## 🧩 程式碼範例 — 將部位數量與目標值比較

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

此範例示範針對指定上限檢查交易狀態的應用性檢查。

---

## 🟢 詳細說明

---

### 1️⃣ 取得目前的部位數量

```python
data = await account.positions_total()
current = data.total_positions
```

在此步驟中：

* 執行一個非同步請求
* 伺服器回傳**未平倉**部位的數量
* 不傳輸任何額外資訊

此方法回傳的是目前狀態，而非歷史。

---

### 2️⃣ 與目標值比較

```python
difference = current - target_positions
```

使用者邏輯從此處開始：

* 計算與目標值的偏差
* 正值表示超過上限
* 負值表示部位不足

---

### 3️⃣ 組出狀態

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

狀態完全由使用者定義：

* `exact` — 目前數量符合目標
* `above` — 部位多於所需
* `below` — 部位少於所需

API 不解讀結果。

---

### 4️⃣ 對結果做出反應

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

在此步驟中：

* 做出決策
* 進行記錄
* 必要時，交易邏輯可置於此處（平倉／開倉）

---

### 5️⃣ 回傳彙整的結果

```python
return result
```

此函式回傳一個包含已解讀狀態的結構。

---

## 底層方法的作用

明確的職責邊界：

**`positions_total()`**：

* 只回傳未平倉部位的數量
* 不知道「目標」或「上限」的意義
* 不做出決策

**使用者程式碼**：

* 設定目標值
* 將目前狀態與目標比較
* 解讀結果
* 採取進一步動作

---

## 摘要

此範例說明了一個簡單但重要的狀態控管模式：

> **取得目前值 → 與目標比較 → 做出決策**

`positions_total()` 方法提供實際的帳戶狀態，而所有控管與管理邏輯都在使用者端實作。
