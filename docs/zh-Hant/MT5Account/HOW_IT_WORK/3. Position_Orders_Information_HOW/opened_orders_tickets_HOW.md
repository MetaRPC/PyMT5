## opened_orders_tickets — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `opened_orders_tickets()`，**透過識別碼（ticket IDs）追蹤交易帳戶狀態的變化**。

與回傳詳細資訊的 `opened_orders()` 不同，此方法的設計目的是進行**輕量的變化監控**：

* 新訂單或部位的出現
* 既有訂單或部位的關閉

它特別適用於背景監控與反應式邏輯。

---

## 方法簽章

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* 不接受篩選參數
* 只回傳識別碼（tickets）
* 不包含關於訂單或部位的詳細資訊

---

## 🧩 程式碼範例 — 依 ticket 監控變化

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] 新 ticket：#{ticket}")
                for ticket in closed:
                    print(f"[-] 已關閉的 ticket：#{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

此範例實作一個簡單的觀察迴圈，用於追蹤交易狀態的變化。

---

## 🟢 詳細說明

---

### 1️⃣ 儲存先前狀態

```python
previous_tickets = set()
```

* 使用 `set` 以便快速比較
* 它儲存前一次迭代的 tickets

---

### 2️⃣ 取得目前的 ticket 清單

```python
data = await account.opened_orders_tickets()
```

在此步驟中：

* 執行一次非同步呼叫
* 伺服器回傳：

  * `opened_orders_tickets`
  * `opened_position_tickets`

這是兩個獨立的數值識別碼清單。

---

### 3️⃣ 合併訂單與部位

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

此處：

* 合併清單
* 轉換成 `set`
* 組出帳戶 tickets 的目前狀態

---

### 4️⃣ 比較狀態

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

使用標準的集合運算邏輯：

* `new` — 自上次輪詢以來出現的 tickets
* `closed` — 已消失的 tickets

---

### 5️⃣ 對變化做出反應

```python
for ticket in new:
    print(f"[+] 新 ticket：#{ticket}")
```

使用者程式碼：

* 自行決定如何反應
* 可以記錄、更新 UI、觸發邏輯

API 方法不解讀變化。

---

### 6️⃣ 更新狀態

```python
previous_tickets = current_tickets
```

目前狀態被保存，以供下一次迴圈迭代使用。

---

## 底層方法的作用

明確的職責邊界：

**`opened_orders_tickets()`**：

* 只回傳訂單與部位的識別碼
* 不包含價格、數量或獲利
* 不追蹤隨時間的變化

**`monitor_tickets()`**：

* 實作輪詢迴圈
* 比較狀態
* 判斷哪些出現、哪些消失
* 做出決策

---

## 摘要

此範例示範了**輕量狀態監控**的模式：

> **取得識別碼 → 比較狀態 → 對變化做出反應**

`opened_orders_tickets()` 方法提供追蹤變化所需的最小資料集，而所有監控與解讀邏輯都在使用者程式碼端實作。
