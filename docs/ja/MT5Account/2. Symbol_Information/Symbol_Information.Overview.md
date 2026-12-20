# MT5Account - Symbol Information - 概要

> シンボルの価格、プロパティ、パラメータ、取引条件。個別のプロパティを照会するか、シンボルの完全なデータを取得します。

## 📁 ここにあるもの

* **[symbols_total](./symbols_total.md)** - 利用可能なシンボルの**数**。
* **[symbol_exist](./symbol_exist.md)** - シンボルがプラットフォームに**存在するか確認**。
* **[symbol_name](./symbol_name.md)** - インデックス位置から**シンボル名を取得**。
* **[symbol_select](./symbol_select.md)** - Market Watchへの**シンボルの追加/削除**。
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **シンボルデータ**が同期されているか**確認**。
* **[symbol_info_double](./symbol_info_double.md)** - **単一のdoubleプロパティ** (BID、ASK、POINTなど)。
* **[symbol_info_integer](./symbol_info_integer.md)** - **単一の整数プロパティ** (DIGITS、SPREADなど)。
* **[symbol_info_string](./symbol_info_string.md)** - **単一の文字列プロパティ** (DESCRIPTION、CURRENCY_BASEなど)。
* **[symbol_info_tick](./symbol_info_tick.md)** - **現在のtickデータ** (BID、ASK、volume、time)。
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - シンボルと注文タイプの**証拠金率**。
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - 曜日ごとの**気配値セッション時間**。
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - 曜日ごとの**取引セッション時間**。
* **[symbol_params_many](./symbol_params_many.md)** - **すべてのシンボルパラメータを一度に取得** (複数プロパティには推奨)。

---

## 📚 ステップバイステップのチュートリアル

行ごとのコード解説付きの詳しい説明が欲しいですか? こちらのガイドを参照してください:

* **[symbols_total - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 平易な言葉で

* **symbols_total** - いくつのシンボルが利用可能か (すべて、またはMarket Watchのみ)。
* **symbol_exist** - シンボル名が有効か確認。
* **symbol_name** - 位置番号からシンボル名を取得。
* **symbol_select** - Market Watchでシンボルを表示/非表示。
* **symbol_is_synchronized** - シンボルデータが最新か検証。
* **symbol_info_double** - 1つの数値 (価格、spreadなど) を取得。
* **symbol_info_integer** - 1つの整数値 (digits、spread pointsなど) を取得。
* **symbol_info_string** - 1つのテキスト値 (description、currencyなど) を取得。
* **symbol_info_tick** - 現在の価格スナップショットを取得。
* **symbol_info_margin_rate** - 証拠金要件を取得。
* **symbol_info_session_quote/trade** - 取引時間を取得。
* **symbol_params_many** - すべてのプロパティを1回の呼び出しで取得 (最も効率的)。

> 目安: **すべてのプロパティ**が必要なら `symbol_params_many()` (推奨)、**1つのプロパティ**が必要なら `symbol_info_*`、**現在の価格**が必要なら `symbol_info_tick()`。

---

## クイック選択

| 必要なもの                                           | 使用                          | 返り値                     | 主な入力                            |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| シンボルの数                                         | `symbols_total`               | SymbolsTotalData (件数)    | selected_only (bool)                |
| シンボルが存在するか確認                             | `symbol_exist`                | SymbolExistData (bool)     | シンボル名                          |
| 位置によるシンボル名                                 | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Market Watchへの追加/削除                            | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| データが同期されているか確認                         | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | シンボル名                          |
| 単一のdouble値                                       | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| 単一の整数値                                         | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| 単一の文字列値                                       | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| 現在のtick (BID/ASK/volume)                          | `symbol_info_tick`            | MrpcMqlTick                | シンボル名                          |
| 証拠金率                                             | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| 気配値セッション時間                                 | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| 取引セッション時間                                   | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| すべてのシンボルパラメータ (推奨)                    | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), ページネーション  |

---

## ℹ️ 相互参照と注意点

* **symbol_params_many** - 複数のプロパティを取得するのに推奨 (多数の代わりに1回の呼び出し)。
* **BID vs ASK** - BIDは売り価格、ASKは買い価格。Spread = ASK - BID。
* **DIGITS** - シンボルの小数点以下の桁数 (例: EURUSDは5 = 1.12345)。
* **SPREAD** - 現在のspread、単位はpointsでありpipsではない (5桁の場合: 1 pip = 10 points)。
* **Market Watch** - 価格を取得するには、シンボルがMarket Watchに入っている必要があります。
* **同期** - 取引前に `symbol_is_synchronized()` を確認してください。
* **セッション時間** - 深夜0時からの秒数で返されます (hours:minutesに変換)。
* **tickデータ** - リアルタイムの価格スナップショットには `symbol_info_tick()` を使用してください。

---

## 🟢 最小限のスニペット

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 完全なシンボルパラメータを取得 (推奨)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, 桁数: {info.digits}")
    print(f"契約サイズ: {info.trade_contract_size}")
```

```python
# 現在のtickを取得
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# 特定のプロパティを取得
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# シンボルが存在するか確認
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD は存在します ({'custom' if data.is_custom else 'standard'})")
```

```python
# すべてのMarket Watchシンボルを取得
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watchシンボル: {symbols}")
```

```python
# シンボルをMarket Watchに追加
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] シンボルをMarket Watchに追加しました")
```

```python
# spreadをpipsで計算
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# パラメータ付きですべてのシンボルを取得
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"シンボル総数: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# 証拠金率を取得
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"初期証拠金: {rates.initial_margin_rate}")
print(f"維持証拠金: {rates.maintenance_margin_rate}")
```

```python
# 取引時間を確認
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"月曜日の取引: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 関連項目

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - 口座の残高、Equity、レバレッジを取得
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - オープンポジションと注文を管理
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 取引の発注と管理
