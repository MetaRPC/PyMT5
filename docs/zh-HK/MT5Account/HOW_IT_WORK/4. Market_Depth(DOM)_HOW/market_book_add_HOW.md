## market_book_add / market_book_get / market_book_release — 點樣運作

---

## 📌 總覽

呢個範例示範**處理市場深度（DOM）嘅完整生命週期**：

1. 訂閱某品種嘅 DOM
2. 定期攞返目前訂單簿狀態
3. 顯示訂單層級
4. 正確咁取消訂閱

呢度 DOM 當成**隨時間更新嘅即時市場狀態**，底層方法就係資料來源同控制操作。

---

## 用到嘅方法

呢個範例用三個底層方法：

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

佢哋嘅角色：

* `market_book_add` — 開 DOM 同註冊訂閱
* `market_book_get` — 回傳目前訂單簿快照
* `market_book_release` — 關 DOM 同釋放資源

---

## 🧩 程式碼範例 — 訂閱並監控 DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """喺指定時間內訂閱並監控 DOM"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. 訂閱 DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] 訂閱唔到 {symbol} 嘅 DOM")
            return

        print(f"[SUBSCRIBED] 監控緊 {symbol} 嘅 DOM，共 {duration} 秒\n")

        start_time = asyncio.get_event_loop().time()

        # 2. 定期讀 DOM 快照
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # 清畫面

            print(f"=== {symbol} 市場深度 ===")
            print(f"總層級數：{len(dom_data.mql_book_infos)}\n")

            print(f"{'類型':<10} {'價格':<15} {'數量':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. 取消訂閱 DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] 已停止監控 {symbol} 嘅 DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 詳細說明

---

### 1️⃣ 訂閱 DOM

```python
result = await account.market_book_add(symbol)
```

呢一步：

* 終端機為該品種開訂單簿
* 伺服器開始維護 DOM 狀態
* 會回傳操作成功旗標

冇呢步，`market_book_get` 做唔到。

---

### 2️⃣ 監控迴圈

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

呢個迴圈：

* 跑指定嘅時間
* 定期請求目前 DOM 狀態
* 唔儲歷史 — 只保留目前快照

---

### 3️⃣ 攞目前訂單簿狀態

```python
dom_data = await account.market_book_get(symbol)
```

呢個方法回傳：

* 一份訂單層級清單
* 每層有價格、數量同類型

呢個係**此刻市場狀態嘅快照**。

---

### 4️⃣ 顯示層級

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

你嘅程式碼：

* 揀要顯示幾多層
* 解讀訂單類型（BUY / SELL）
* 格式化輸出

API 唔參與視覺化。

---

### 5️⃣ 關閉訂閱

```python
await account.market_book_release(symbol)
```

重點：

* DOM 一定要明確關閉
* 會釋放伺服器同終端機資源
* 唔做嘅話訂閱會一直開住

---

## 底層方法嘅角色

職責界線要清晰：

**`market_book_add`**：

* 開 DOM
* 註冊訂閱

**`market_book_get`**：

* 回傳目前訂單簿快照
* 唔串流資料

**`market_book_release`**：

* 關 DOM
* 釋放資源

**你嘅程式碼**：

* 決定輪詢頻率
* 格式化資料
* 決定監控市場幾耐

---

## 摘要

呢個範例說明標準 DOM 模式：

> **訂閱 → 定期攞狀態 → 處理 → 正確取消訂閱**

底層方法控制 DOM 存取，所有監控同資料用法邏輯都留喺用戶端。