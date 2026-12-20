# 10 分鐘打造你的第一個專案（Python）

> **動手快速開始** - 建構一個小而完整的 PyMT5 指令稿：連線、讀取報價、以風險計算手數進行交易，並產生報告。

---

## 步驟 0：取得你的 API 金鑰

若要連線至 MetaRPC 端點（`mt5.mrpc.pro:443`），請取得你的 API 金鑰：

1. 在 [https://mrpc.pro/signup](https://mrpc.pro/signup) 免費註冊。
2. 在你位於 [https://mrpc.pro/my](https://mrpc.pro/my) 的儀表板中產生你的 API token。
3. 將 token 備妥——透過 `MRPC_API_KEY` 環境變數提供它（或傳入字面值 `TRIAL` 以免金鑰先行試用）。

在執行指令稿前，先在你的 shell 中設定該變數：

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

你還需要一個 MT5 **demo** 帳戶（login / password / server，例如 `MetaQuotes-Demo`）——請見 [MT5 新手入門](MT5_For_Beginners.md) 以建立一個。

---

## 步驟 1：建立你的專案

三層 SDK（`MT5Account` → `MT5Service` → `MT5Sugar`）隨儲存庫一同提供，因此請將其複製（clone）並安裝底層用戶端：

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

在儲存庫根目錄建立 `main.py`。每個呼叫都是非同步的，因此整個指令稿都在 `asyncio.run(...)` 內執行。

---

## 步驟 2：連線

PyMT5 分為可自由組合的**三個層級**——底層 `MT5Account`（原始 gRPC）、中層 `MT5Service`（具型別的物件）與高層 `MT5Sugar`（單行輔助工具）。本專案驅動友善的 **Sugar** 層，它包裝了另外兩層：

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # 建構底層用戶端（session id 會自動產生並附加）。
    account = MT5Account(
        user=591129415,                  # 你的 MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC 閘道位址
    )

    # 把它包進 Service + Sugar，並為每個輔助工具設定一個預設商品。
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # 以經紀商/叢集名稱連線（使用上方的憑證）。
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("已連線?", sugar.is_connected())
```

> 不想把機密寫死？從環境變數讀取 `user` / `password`，並透過 `MRPC_API_KEY` 傳入你的 API 金鑰（或用 `TRIAL` 進行快速的免金鑰測試）。請見 [入門 → API 金鑰](GETTING_STARTED.md)。

---

## 步驟 3：查看市場

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` 回傳一個 `PriceInfo`，含 `.bid`、`.ask`、`.spread`（ask − bid，以價格單位計）與 `.time`。

---

## 步驟 4：以風險計算手數進行交易

讓 SDK 為你計算部位手數——以 20-pip 的停損承擔餘額 1% 的風險，並設定 40-pip 的目標：

```python
    # 計算交易手數：以 20-pip 的停損，承擔餘額 1% 的風險。
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # 在送出任何內容給經紀商前，先進行預檢。
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"無法交易: {reason}")

    # 以 pip 表示 SL/TP 的市價 BUY。
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"已開倉 #{ticket}，{lots} lots")
```

`can_open_position()` 回傳一個 `(can_open, reason)` tuple；`buy_market_with_pips()` 回傳**部位 ticket**。

---

## 步驟 5：管理與報告

```python
    print("開倉部位:", await sugar.count_open_positions())
    print("浮動 P/L:", await sugar.get_total_profit())

    # 為這個 demo 收尾——平倉我們開過的所有部位。
    await sugar.close_all_positions()

    # 每日摘要，直接取自部位歷史。
    stats = await sugar.get_daily_stats()
    print(f"今日: {stats.deals_count} 筆成交，淨額 {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` 回傳它平倉了多少個部位；`get_daily_stats()` 回傳一個 `DailyStats`，含 `.deals_count`、`.profit`、`.volume`、`.commission` 與 `.swap`。

---

## 步驟 6：執行它

```bash
python main.py
```

你應該會看到連線旗標、即時報價、已開啟的 ticket 與每日摘要，例如：

```
已連線? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
已開倉 #123456789，0.5 lots
開倉部位: 1
浮動 P/L: -0.17
今日: 1 筆成交，淨額 -0.02
```

---

## 🚀 接下來該往哪裡去

恭喜！你建構了一個完整的 連線 → 報價 → 交易 → 報告 迴圈。接下來：

- 串流即時價格 → **[gRPC 串流](GRPC_STREAM_MANAGEMENT.md)**。
- 策略迴圈 → **[Strategies 總覽](../Strategies/Strategies.Master.Overview.md)**。
- 每個輔助工具 → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)**（62 個方法 + 7 個屬性）。
- 完整的終端機 API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)**（43 個方法）。
