# MT5Account - マスター概要

> **すばやく全体像をつかむ**ための1ページ: 何がどこにあるか、適切なAPIの選び方、そしてこのドキュメントセット内のすべての**概要**と**メソッド仕様**へのジャンプリンク。

---

## 🚦 ここから始める - セクション概要

* **[1. Account Information - 概要](./1.%20Account_Information/Account_Information.Overview.md)**
  口座の残高/Equity/証拠金/レバレッジ、完全なスナップショットまたは個別プロパティ。

* **[2. Symbol Information - 概要](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  気配値、シンボルプロパティ、取引ルール、Market Watchの管理。

* **[3. Positions & Orders - 概要](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  オープンポジション、待機注文、過去の約定、注文履歴。

* **[4. Market Depth (DOM) - 概要](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II気配値、オーダーブックデータ、マーケットデプスの購読。

* **[5. Trading Operations - 概要](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  注文の執行、ポジション管理、証拠金計算、取引の検証。

* **[6. Streaming Methods - 概要](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  リアルタイムストリーム: tick、取引、利益の更新、トランザクションログ。

---

## 🧭 APIの選び方

| 必要なもの...                     | 参照先...                       | 代表的なメソッド                                                             |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| 口座のスナップショット            | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| 気配値とシンボルプロパティ        | Symbol Information            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| 現在のポジションと注文            | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| 過去の取引                        | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| P/L計算のためのtick値             | Positions & Orders            | `tick_value_with_size()`                                                     |
| Level II / オーダーブック         | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| 取引操作                          | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| 取引前の計算                      | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| リアルタイム更新                  | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  使用パターン (Python async/await)

すべてのメソッドは、内部でgRPCを使う非同期パターンに従います:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # create() を使って MT5Account インスタンスを作成 - 推奨
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # MT5ターミナルに接続
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # 非同期メソッドを呼び出す - account_summary() を使用 (推奨)
        summary = await account.account_summary()
        print(f"残高: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # 必ず接続を閉じる
        await account.channel.close()

asyncio.run(main())
```

---

すべてのメソッドは同じ形をしています:

* **Async/Await:** リクエスト-レスポンス型のメソッドは `async` です。`await` で呼び出してください。ストリーミングメソッドは非同期ジェネレータを返し、`async for` で消費します (`await` ではありません)
* **自動再接続:** 通常のRPC呼び出しは `execute_with_reconnect` wrapperを使い、ストリーミングメソッドは `execute_stream_with_reconnect` を使います
* **Protobufメッセージ:** リクエスト/レスポンスは内部でprotobuf構造を使用します
* **リターンコード:** 取引操作はステータスコードを返します (10009 = 成功)
* **ストリーミングメソッド:** `async for` を使ってリアルタイムのデータストリームを消費します

**タイムスタンプ:** Unixタイムスタンプ (エポックからの秒数) または `datetime` オブジェクト。

**ストリーミングメソッド:** 非同期ジェネレータを返します。`async for` ループを使って更新を受け取ります。

---

# 📚 完全インデックス - すべてのメソッド仕様

---

## 📄 1. Account Information

* **概要:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### 完全なスナップショット

* [account_summary.md](./1.%20Account_Information/account_summary.md) - すべての口座情報を一度に取得 (残高、Equity、証拠金など)

### 個別プロパティ

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - 単一のdouble値 (残高、Equity、証拠金、利益など)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - 単一の整数値 (login、レバレッジ、limit ordersなど)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - 単一の文字列値 (名前、サーバー、通貨、会社)

---

## 📊 2. Symbol Information

* **概要:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### シンボル管理

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - 利用可能なシンボルの数
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - シンボルがプラットフォームに存在するか確認
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - インデックス位置からシンボル名を取得
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Market Watchへのシンボルの追加/削除
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - シンボルデータが同期されているか確認

### シンボルプロパティ

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - 単一のdoubleプロパティ (BID、ASK、POINTなど)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - 単一の整数プロパティ (DIGITS、SPREADなど)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - 単一の文字列プロパティ (DESCRIPTION、CURRENCY_BASEなど)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - 現在のtickデータ (BID、ASK、volume、time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - すべてのシンボルパラメータを一度に取得 (推奨)

### 取引条件

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - シンボルと注文タイプの証拠金率
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - 曜日ごとの気配値セッション時間
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - 曜日ごとの取引セッション時間

---

## 📦 3. Positions & Orders

* **概要:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### 現在のポジションと注文

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - オープンポジションの数 (軽量)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - すべてのオープン注文/ポジションの完全な詳細
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - ticket IDのみ (より軽いペイロード)

### 履歴データ

* [order_history.md](./3.%20Positions_Orders/order_history.md) - 期間内の過去の注文/約定
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - 過去のクローズ済みポジション

### 計算

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - P/L計算のためのtick値と契約サイズ

---

## 📈 4. Market Depth (DOM)

* **概要:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II気配値

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - シンボルのマーケットデプスを購読
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - 現在のオーダーブックデータを取得
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - マーケットデプスの購読を解除

---

## 🛠 5. Trading Operations

* **概要:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### 注文の執行と管理

* [order_send.md](./5.%20Trading_Operations/order_send.md) - マーケット注文または待機注文を発注
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - SL/TPまたは注文パラメータを変更
* [order_close.md](./5.%20Trading_Operations/order_close.md) - ポジションをクローズ (全部または一部)

### 取引前の計算

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - 取引に必要な証拠金を計算
* [order_check.md](./5.%20Trading_Operations/order_check.md) - 執行前に取引リクエストを検証

---

## 📡 6. Streaming Methods

* **概要:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### リアルタイム価格更新

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - シンボルのリアルタイムtickストリーム

### 取引イベント

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - ポジション/注文の変更 (オープン、クローズ、変更)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - 詳細なトランザクションログ (完全な監査証跡)

### ポジションの監視

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - 定期的な利益/損失の更新
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - 定期的なticketリスト (軽量)

---

## 🎯 ユースケース別クイックナビゲーション

| やりたいこと...                        | 使用するメソッド                                                             |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| 完全な口座スナップショットを取得       | [account_summary](./1.%20Account_Information/account_summary.md)             |
| 口座残高を取得                         | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| 口座Equityを取得                       | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| 口座レバレッジを取得                   | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| 口座通貨を取得                         | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| オープンポジションの数を取得           | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| すべてのオープン注文/ポジションを取得  | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| ticket IDのみを取得                    | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| 注文履歴を取得                         | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| クローズ済みポジション履歴を取得       | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| P/L計算のためのtick値を取得            | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| Level II気配値を購読                   | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| オーダーブックデータを取得             | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Level IIの購読を解除                   | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATIONS**                |                                                                              |
| マーケットBUYポジションを開く          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| マーケットSELLポジションを開く         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| BUY LIMIT注文を発注                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| SELL LIMIT注文を発注                   | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| BUY STOP注文を発注                     | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| SELL STOP注文を発注                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| ポジションのSL/TPを変更                | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| ポジションをクローズ                   | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| 取引前に証拠金を計算                   | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| 執行前に取引を検証                     | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTIONS**           |                                                                              |
| ライブ価格をストリーム                 | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| 取引イベントを監視                     | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| 利益の変化を追跡                       | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| ticketの変化を監視                     | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| 詳細なトランザクションログ             | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 重要な概念

### リターンコード (取引操作)

* **10009** = 成功 / DONE
* **10004** = Requote
* **10006** = リクエスト拒否
* **10013** = 無効なリクエスト
* **10014** = 無効なvolume
* **10015** = 無効な価格
* **10016** = 無効なstops
* **10018** = マーケットクローズ
* **10019** = 資金不足
* **10031** = 取引サーバーとの接続なし

取引操作の結果では、常に `returned_code` フィールドを確認してください。

---

## 重要な注意事項

* **リターンコードを確認:** すべての取引操作はステータスコードを返します (10009 = 成功)
* **パラメータを検証:** `order_send()` の前に `order_check()` を使用してください
* **例外を処理:** ネットワーク/プロトコルのエラーが発生することがあります
* **非同期コンテキスト:** すべてのメソッドは非同期コンテキスト内で呼び出す必要があります
* **ストリームのクリーンアップ:** `cancellation_event` を使ってストリームを適切にキャンセルしてください
* **タイムスタンプ:** すべての時刻がUTCとは限りません。`*_utc` フィールド (例: `time_utc`、`time_msc_utc`) はUTCです。`time`/`time_msc` はブローカーのサーバーのタイムゾーンを使い、取引セッション時間はセッションごとです。各フィールドの型を確認してください。
* **ブローカーの制限:** すべてのブローカーがすべての機能 (DOM、hedgingなど) をサポートしているわけではありません
* **自動再接続:** すべてのメソッドには再接続ロジックが組み込まれています

---

「安全に取引し、クリーンにコードを書き、あなたの非同期ストリームが常にスムーズに流れますように。」
