# MT5Account - トレード操作 - 概要

> トレードを実行、変更、管理します。注文を発注し、ポジションをクローズし、リクエストを検証し、証拠金を計算します。

## 📁 このセクションの内容

### 注文の実行

* **[order_send](./order_send.md)** - 成行注文または保留中注文を発注します。
* **[order_close](./order_close.md)** - ポジションをクローズするか、保留中注文を削除します。
* **[order_modify](./order_modify.md)** - SL/TP、価格、有効期限を変更します。

### 注文の検証と計算

* **[order_check](./order_check.md)** - 実行前に注文を検証します。
* **[order_calc_margin](./order_calc_margin.md)** - 必要証拠金を計算します。
* **[order_calc_profit](./order_calc_profit.md)** - 潜在的な損益を計算します。

---

## 📚 ステップバイステップのチュートリアル

**注意:** すべてのトレード操作は async メソッドです。詳細な例については各メソッドのページを確認してください。

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - 注文実行の例
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - ポジションクローズのパターン
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP 変更の例
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - 注文検証のパターン
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - 証拠金計算の例
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - 損益計算の例

---

## 🧭 平易な説明

* **order_send** -> **ポジションを開く** か、保留中注文を発注します（BUY、SELL、LIMIT、STOP）。
* **order_close** -> **ポジションをクローズ** します（全体または部分的に）。または保留中注文を削除します。
* **order_modify** -> **SL/TP を変更** するか、保留中注文のパラメータを変更します。
* **order_check** -> 発注前に **注文を検証** します（証拠金、パラメータを確認）。
* **order_calc_margin** -> 計画中のトレードに必要な **証拠金を計算** します。
* **order_calc_profit** -> 計画中のトレードの **損益を計算** します（リスク/リワード分析）。

> 目安: **開く** -> `order_send`、**閉じる** -> `order_close`、**調整する** -> `order_modify`、**検証する** -> `order_check`、**証拠金を計画する** -> `order_calc_margin`、**利益を計画する** -> `order_calc_profit`。

---

## クイック選択

| 必要なもの...                                    | 使用する関数         | 戻り値                     | 主な入力                            |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| 成行ポジションを開く（BUY/SELL）                 | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| 保留中注文を発注する（LIMIT/STOP）               | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| ポジションを完全にクローズする                   | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| ポジションを部分的にクローズする                 | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| 保留中注文を削除する                             | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Stop Loss または Take Profit を追加/変更する     | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| 保留中注文の価格を変更する                       | `order_modify`      | OrderModifyData            | ticket, price                       |
| 発注前に注文を検証する                           | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest（OrderCheckRequest 内）                    |
| 計画中のトレードの証拠金を計算する               | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| 計画中のトレードの損益を計算する                 | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> 注意: すべてのメソッドは `request` オブジェクトを受け取ります。最後の列の値は、個別のメソッド引数ではなく、**その request 内のフィールド** です。

---

## ℹ️ 関連参照と注意点

* **リターンコード:** 成功は常に `returned_code == 10009`（order_send/close）、検証メソッドでは `== 0` を確認してください。
* **async メソッド:** すべてのトレード操作は async です。`await` を使用してください。
* **自動再接続:** すべてのメソッドには `execute_with_reconnect` による再接続機能が組み込まれています。
* **volume = 0:** `order_close` では、volume=0 はポジション全体をクローズすることを意味します。
* **tickets:** `order_send` は `deal`（deal ID）と `order`（注文の ticket）を返します。**どちらも自動的にはポジションの ticket にはなりません**。ポジションを変更またはクローズするには、`opened_orders().position_infos` からその `ticket` を取得してください。
* **slippage:** 成行注文には適切な slippage を設定してください（例: 20 points）。
* **SL/TP = 0:** `order_modify` では、SL または TP を削除するには 0 を使用します。
* **送信前に確認する:** 大口注文の場合は、`order_send` の前に必ず `order_check` を使用してください。
* **証拠金の計算:** `order_check` には証拠金が含まれ、`order_calc_margin` は証拠金のみを計算します。
* **利益の計算:** `order_calc_profit` は、リスク/リワード分析のために潜在的な損益を計算します。
* **freeze level:** 市場価格に近すぎる注文は変更できません（ブローカーの設定）。
* **最小距離:** ブローカーは SL/TP について現在価格からの最小距離を強制します。

---

## 🟢 最小限のスニペット

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 成行 BUY 注文を送信する
async def market_buy():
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Deal: #{result.deal}, Price: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# ポジションをクローズする
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # すべてクローズ
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ポジションをクローズしました")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss を変更する
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0 は TP を削除する。維持するには現在の値を渡す
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL を {new_sl} に変更しました")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# 送信前に注文を確認する
async def check_and_send():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # trade request を作成する
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # まず確認する
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] 証拠金: ${check_result.mql_trade_check_result.margin:.2f}")

            # 注文を送信する
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Deal: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# 証拠金を計算する
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"必要証拠金: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# 完全なトレードワークフロー
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. 証拠金を計算する
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] 証拠金: ${margin_result.margin:.2f}")

        # 2. 注文を確認する
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] 確認に失敗: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] 注文は有効、実行後の余剰証拠金: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. 注文を送信する
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] 送信に失敗: {send_result.returned_code_description}")
            return

        print(f"[3] 注文を送信しました！Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. 変更して SL/TP を追加する
        await asyncio.sleep(1)  # 少し待つ


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] SL/TP を追加しました: SL={sl:.5f}, TP={tp:.5f}")

        # 5. 後で... ポジションをクローズする
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] ポジションをクローズしました")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# バッチ操作
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # 複数のポジションを開く

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # 待つ...
        await asyncio.sleep(10)

        # すべてのポジションをクローズする
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 関連項目

* **ポジション:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - 現在のポジションを取得する
* **履歴:** [order_history](../3.%20Positions_Orders/order_history.md) - 注文履歴を取得する
* **口座:** [account_summary](../1.%20Account_Information/account_summary.md) - 口座の状態を取得する
* **価格:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 現在の価格を取得する
