## order_calc_profit — 仕組み

---

## 📌 概要

この例では、低レベルメソッド `order_calc_profit()` を使用して、**取引を実行する前に潜在的な利益または損失を計算する**方法を示します。

重要: この例では**取引操作は一切実行されません**。このメソッドは計算専用として使用されます。アクションではなく、電卓として使うものです。

この例の主な目的は次のとおりです。

> ポジションを開く前に取引の妥当性を評価するため、リスク/リワード比を計算すること。

---

## メソッドのシグネチャ

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

主なポイント:

* メソッドは非同期です
* 取引を開きません
* 資金を確保しません
* 口座の状態を変更しません
* 計算された利益/損失の値のみを返します

---

## 🧩 コード例 — リスク/リワードの計算

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 50 pips の SL
        take_profit = 1.10100  # 100 pips の TP

        # 潜在的な損失を計算する（SL に到達した場合）
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 潜在的な利益を計算する（TP に到達した場合）
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[リスク/リワード分析]")
        print(f"  エントリー: {entry}")
        print(f"  SL: {stop_loss} (リスク: ${risk:.2f})")
        print(f"  TP: {take_profit} (リワード: ${reward:.2f})")
        print(f"  R:R 比: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 詳細な説明

---

### 1️⃣ 接続とセットアップ

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

このステップでは:

* 接続認証情報を使って MT5Account インスタンスを作成します
* gRPC 経由で MetaTrader 5 ターミナルへの接続を確立します
* 初期化のためにベースチャートのシンボルを指定します

これは、どの操作を行う前にも必要となる標準的な接続手順です。

---

### 2️⃣ 取引パラメータの定義

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips の SL
take_profit = 1.10100  # 100 pips の TP
```

ここでは:

* エントリー価格（計画中の開始価格）を定義します
* stop loss レベルをエントリーの 50 pips 下に設定します
* take profit レベルをエントリーの 100 pips 上に設定します

これらは計画目的のための**仮の値**です。まだ取引は開かれていません。

---

### 3️⃣ 潜在的な損失（リスク）の計算

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

理解しておくべき重要な点:

* 取引は**開かれません**
* stop loss に到達した場合に何が起こるかを計算します
* `open_price=entry` と `close_price=stop_loss` で最悪のシナリオをシミュレートします
* 損失は負の値を返すため、`abs()` を使用します

このリクエストは、実際の操作ではなく*計画中*の操作を記述したものです。

---

### 4️⃣ 潜在的な利益（リワード）の計算

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

このステップでは:

* take profit に到達した場合の利益をサーバーが計算します
* 取引パラメータ（シンボル、数量、注文タイプ）は同じです
* 異なるのは `close_price` だけで、ここでは take profit レベルになります
* 結果は潜在的な利益を表す正の値になります

この処理の過程で口座の状態は変更されません。

---

### 5️⃣ リスク/リワード比の計算

```python
rr_ratio = reward / risk
```

ここではユーザーコードが:

* 潜在的なリワードを潜在的なリスクで割ります
* リスク/リワード比を算出します
* 例: reward=$100、risk=$50 の場合、R:R = 2.0（または 1:2）

このステップに API は関与しません。純粋なビジネスロジックです。

---

### 6️⃣ 結果の表示

```python
print(f"[リスク/リワード分析]")
print(f"  エントリー: {entry}")
print(f"  SL: {stop_loss} (リスク: ${risk:.2f})")
print(f"  TP: {take_profit} (リワード: ${reward:.2f})")
print(f"  R:R 比: 1:{rr_ratio:.2f}")
```

出力例:

```
[リスク/リワード分析]
  エントリー: 1.1
  SL: 1.0995 (リスク: $50.00)
  TP: 1.101 (リワード: $100.00)
  R:R 比: 1:2.00
```

これは、$1 のリスクごとに $2 を得られる可能性があることをトレーダーに示しています。有利な 1:2 のリスク/リワード比です。

---

## 低レベルメソッドの役割

責任範囲は明確に分かれています。

**`order_calc_profit()`**:

* サーバー側で利益を計算します
* シンボルのプロパティ、lot サイズ、価格の変動を考慮します
* 何も開きません
* 口座に影響を与えません

**ユーザーコード**:

* エントリー、stop loss、take profit のレベルを定義します
* 2 つの計算（リスクとリワード）を行います
* 結果を解釈します
* R:R 比に基づいて取引の判断を下します

---

## まとめ

この例は、プロフェッショナルな取引パターンを示しています。

> **取引を計画する → リスクを計算する → リワードを計算する → 比率を評価する → 判断する**

`order_calc_profit()` メソッドはまさに計画段階のためのものであり、取引を開いた後ではなく**開く前に**使用すべきです。

これにより、口座の状態をリスクにさらすことなく、十分な情報に基づいた判断を下せます。

**代表的なユースケース:**

* 取引に入る前にリスク/リワード比を計算する
* 取引のセットアップが自分の取引ルール（例: 最低 1:2 の R:R）を満たすかどうかを判断する
* さまざまな lot サイズに対する pip 単位の価値を計算する
* 複数のシンボル間で収益性を比較する
* 想定される利益/損失に基づいて決済戦略を計画する
