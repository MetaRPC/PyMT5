## opened_orders_tickets — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `opened_orders_tickets()`，**透過識別碼（ticket IDs）追蹤交易帳戶狀態變化**。

同傳返詳細資訊嘅 `opened_orders()` 唔同，呢個方法設計係做**輕量變化監控**：

* 新訂單或者部位出現
* 既有訂單或者部位關閉

特別適合背景監控同反應式邏輯。

---

## 方法簽章

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* 唔接受篩選參數
* 只傳返識別碼（tickets）
* 唔包含訂單或者部位詳細資訊

---

## 🧩 程式碼範例 — 按 ticket 監控變化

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

呢個範例實作簡單觀察迴圈，追蹤交易狀態變化。

---

## 🟢 詳細說明

---

### 1️⃣ 儲存先前狀態

```python
previous_tickets = set()
```

* 用 `set` 方便快速比較
* 儲存上一次迭代嘅 tickets

---

### 2️⃣ 攞目前 ticket 清單

```python
data = await account.opened_orders_tickets()
```

呢一步：

* 做一次非同步呼叫
* 伺服器傳返：

  * `opened_orders_tickets`
  * `opened_position_tickets`

呢兩個係獨立數值識別碼清單。

---

### 3️⃣ 合併訂單同房部位

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

呢度：

* 合併清單
* 轉成 `set`
* 砌出帳戶 tickets 目前狀態

---

### 4️⃣ 比較狀態

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

用標準集合運算：

* `new` — 上次輪詢之後出現嘅 tickets
* `closed` — 已消失嘅 tickets

---

### 5️⃣ 對變化作出反應

```python
for ticket in new:
    print(f"[+] 新 ticket：#{ticket}")
```

使用者程式碼：

* 自己決定點反應
* 可以記錄、更新 UI、觸發邏輯

API 方法唔解讀變化。

---

### 6️⃣ 更新狀態

```python
previous_tickets = current_tickets
```

目前狀態保存落嚟，俾下一次迴圈迭代用。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`opened_orders_tickets()`**：

* 只傳返訂單同房部位識別碼
* 唔包含價格、數量或者獲利
* 唔追蹤隨時間變化

**`monitor_tickets()`**：

* 實作輪詢迴圈
* 比較狀態
* 判斷邊啲出現、邊啲消失
* 作決定

---

## 摘要

呢個範例示範**輕量狀態監控**模式：

> **攞識別碼 → 比較狀態 → 對變化作出反應**

`opened_orders_tickets()` 提供追蹤變化所需嘅最小資料集，所有監控同解讀邏輯都喺使用者程式碼度實作。