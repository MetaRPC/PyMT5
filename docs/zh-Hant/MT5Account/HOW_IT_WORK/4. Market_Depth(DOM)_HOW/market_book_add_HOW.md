## market_book_add / market_book_get / market_book_release — 運作方式

---

## 📌 總覽

此範例示範**處理市場深度（DOM）的完整生命週期**：

1. 訂閱某商品的 DOM
2. 定期取得目前的訂單簿狀態
3. 顯示訂單層級
4. 正確地關閉訂閱

此處 DOM 被用作**隨時間更新的即時市場狀態**，而底層方法則作為資料來源與控制操作。

---

## 使用的方法

此範例使用三個底層方法：

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

它們的作用：

* `market_book_add` — 開啟 DOM 並註冊訂閱
* `market_book_get` — 回傳目前的訂單簿快照
* `market_book_release` — 關閉 DOM 並釋放資源

---

## 🧩 程式碼範例 — 訂閱並監控 DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """在指定時間內訂閱並監控 DOM"""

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
            print(f"[FAILED] 無法訂閱 {symbol} 的 DOM")
            return

        print(f"[SUBSCRIBED] 正在監控 {symbol} 的 DOM，共 {duration} 秒\n")

        start_time = asyncio.get_event_loop().time()

        # 2. 定期讀取 DOM 快照
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # 清除螢幕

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
        print(f"\n[UNSUBSCRIBED] 已停止監控 {symbol} 的 DOM")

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

在此步驟中：

* 終端機為該商品開啟訂單簿
* 伺服器開始維護 DOM 狀態
* 回傳一個操作成功旗標

若沒有這一步，`market_book_get` 將無法運作。

---

### 2️⃣ 監控迴圈

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

此迴圈：

* 執行指定的時間長度
* 定期請求目前的 DOM 狀態
* 不儲存歷史 — 只保留目前的快照

---

### 3️⃣ 取得目前的訂單簿狀態

```python
dom_data = await account.market_book_get(symbol)
```

此方法回傳：

* 一份訂單層級清單
* 每個層級包含價格、數量與類型

這是**目前此刻市場狀態的快照**。

---

### 4️⃣ 顯示層級

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

使用者程式碼：

* 選擇要顯示多少層級
* 解讀訂單類型（BUY / SELL）
* 格式化輸出

API 不參與視覺化。

---

### 5️⃣ 關閉訂閱

```python
await account.market_book_release(symbol)
```

重點：

* DOM 必須明確地關閉
* 這會釋放伺服器與終端機上的資源
* 若不這麼做，訂閱將維持在作用中狀態

---

## 底層方法的作用

明確的職責邊界：

**`market_book_add`**：

* 開啟 DOM
* 註冊訂閱

**`market_book_get`**：

* 回傳目前的訂單簿快照
* 不串流資料

**`market_book_release`**：

* 關閉 DOM
* 釋放資源

**使用者程式碼**：

* 決定輪詢頻率
* 格式化資料
* 決定監控市場的時間長度

---

## 摘要

此範例說明了標準的 DOM 模式：

> **訂閱 → 定期取得狀態 → 處理 → 正確地取消訂閱**

底層方法控制 DOM 存取，而所有監控與資料使用邏輯都保留在使用者端。
