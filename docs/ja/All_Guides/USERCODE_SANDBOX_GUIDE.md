# User Code Sandbox ガイド

## これは何？

これは、Python でカスタムの MT5 トレーディングコードを書くための**あなたの sandbox** です。接続のセットアップはすでに完了しているので、あなたのトレーディングロジックを追加するだけです！

## 🏁 クイックスタート

1. **main.py にケースはすでに有効**
   - `examples/main.py` を開く
   - user code sandbox 用のケース「17」はすぐ使えます

2. **`examples/5_usercode/17_usercode.py` を開く**
   - コードを書くか、サンプルのコメントを外す

3. **実行:**
   ```bash
   cd examples
   python main.py usercode
   ```

これだけです！ あなたのコードは、MT5 への完全な接続とともに実行されます。

## 使い方

### オプション 1: サンプルのコメントを外す

このファイルには、すぐ使える 5 つのサンプルが含まれています。

```python
# 例 1: 口座残高を取得（Sugar - 最も簡単）
# balance = await sugar.get_balance()
# print(f"残高: {balance:.2f}")
```

有効化するには `#` を外すだけです！

### オプション 2: 自分のコードを書く

マーカーの間にあなたのロジックを追加します。

```python
# =================================================================
# ここにあなたのコード
# =================================================================

# ここにあなたのトレーディングストラテジー...

# TODO: ここにトレーディングロジックを書く
```

## 利用可能なコマンド

次のコマンドでコードを実行します。

```bash
# examples ディレクトリから
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## すでに設定済みのもの

+ **Connection** - MT5 ターミナルが gRPC で接続済み

+ **Configuration** - `examples/0_common/settings.json` から読み込み済み

+ **account** - 低レベル gRPC クライアント（MT5Account）

+ **service** - 中レベルラッパー（MT5Service）

+ **sugar** - 高レベル Sugar API（MT5Sugar）

+ **async/await** - すべてのメソッドは非同期

## 🧩 API のレベルを混在できる？

**はい！** 同じファイルで 3 つのレベルすべてを使えます。

```python
# 低レベル（直接 gRPC protobuf）
summary = await account.account_summary()
balance_pb = summary.account_balance

# 中レベル（MT5Service）
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# 高レベル（MT5Sugar）
balance_sugar = await sugar.get_balance()
```

3 つの変数はすべて同時に利用できます。

- `account` - フル制御用（gRPC protobuf）
- `service` - 便利なメソッド用（Service 層）
- `sugar` - 最もシンプルな利用用（Sugar API）

## クイックリファレンス

### 口座情報を取得する

```python
# Sugar API（最も簡単）
balance = await sugar.get_balance()
print(f"残高: {balance:.2f}")

# Service API（詳細あり）
account_info = await service.get_account_summary()
print(f"残高: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API（フル制御）
summary = await account.account_summary()
print(f"残高: {summary.account_balance:.2f}")
```

### 現在価格を取得する

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### 成行注文を開く

```python
# Sugar API（最も簡単）
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"注文をオープン: #{ticket}")
except Exception as e:
    print(f"注文に失敗: {e}")

# pips で SL/TP を指定
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# リスクに基づくポジションサイズ計算（2%、50 pip SL）
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### 待機注文を発注する

```python
# 絶対価格と pips の SL/TP で Buy Limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# 絶対価格で Buy Stop
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# 絶対価格と SL/TP で Sell Limit
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### オープンポジションを取得する

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"オープンポジション: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"利益: {pos.profit:.2f}")

# フィルター付きの Service API
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### ポジションをクローズする

```python
# 特定のポジションをクローズ
await sugar.close_position(ticket)

# シンボルの全ポジションをクローズ
await sugar.close_all_positions("EURUSD")

# 全ポジションをクローズ（全シンボル）
await sugar.close_all_positions()
```

### ポジションを変更する

```python
# SL/TP を変更
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Stop Loss のみ変更
await sugar.modify_position_sl(ticket, sl=1.0850)

# Take Profit のみ変更
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### ポジションサイズを計算する

```python
# リスクに基づくポジションサイズ計算
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"2% リスク・20 pip SL での数量: {volume:.2f} lot")

# 次に計算した数量を使う
ticket = await sugar.buy_market("EURUSD", volume)
```

## リターンコード（RetCodes）

**取引操作の後は必ず returned_code を確認してください！**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# リクエストを構築
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # 成行注文（価格はブローカーが埋める）
    # ... 他のフィールド
)

result = await service.place_order(request)

# RetCode を確認
if result.returned_code == 10009:  # 成行注文の成功
    print(f"[OK] 注文をオープン: #{result.order}")
elif result.returned_code == 10008:  # 待機注文の成功
    print(f"[OK] 待機注文を発注: #{result.order}")
else:
    print(f"[X] 注文に失敗: {result.comment}（code {result.returned_code}）")
```

**よくある RetCodes:**

- `10009` - 成行注文が正常に執行された
- `10008` - 待機注文が正常に発注された
- `10019` - 資金不足（証拠金不足）
- `10016` - 無効なストップ（SL/TP が価格に近すぎる）
- `10018` - マーケットがクローズ

全リスト: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ エラー処理

PyMT5 はエラー処理に Python の例外を使います。

### 1. 接続/ネットワークエラー

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"接続またはネットワークエラー: {e}")
    return
```

### 2. 取引操作のエラー（RetCode）

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"取引が拒否されました: {result.comment}")
```

**必ず両方を確認してください！**

### 推奨パターン:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] 成功: 注文 #{result.order}")
    else:
        print(f"[X] 失敗: {result.comment}（code: {result.returned_code}）")

except Exception as e:
    print(f"[X] エラー: {e}")
```

## 📝 ドキュメント

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - 完全な API リファレンス（43 メソッド）
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - 中レベルラッパー（37 メソッド）
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - 高レベル Sugar API（62 メソッド + 7 プロパティ）
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - すべての ENUM を 1 か所に

## 🔑 設定

設定は `load_settings()` によって `examples/0_common/settings.json` から読み込まれます — これがサンプルが使う唯一の設定です（`.env` 層はありません）。

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

必須: `user`、`password`、`grpc_server`、`mt_cluster`、`test_symbol`。`api_key` は任意で — `MRPC_API_KEY` 環境変数、次に `"TRIAL"` にフォールバックします。

ローダーについては [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) を参照してください。

## ヒント

1. **シンプルに始める** - 一度に 1 つのサンプルのコメントを外す

2. **Sugar API を使う** - `buy_market_with_pips()` や 
`calculate_position_size()` のようなメソッドは低レベルより簡単

3. **returned_code を確認** - 取引操作は必ず検証する（10009 = 成功）

4. **demo でテスト** - まず demo 口座を使っていることを確認！

5. **ドキュメントを読む** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) がすべてのエラーコードを説明

6. **async/await を使う** - すべてのメソッドは非同期

7. **型ヒント** - より良い開発体験のため IDE の自動補完を使う

8. **サンプルを確認** - 動作するサンプル 15 個以上は `examples/` フォルダを参照

## よくある間違い

[X] **await を使い忘れた**
```python
balance = sugar.get_balance()  # await を忘れずに！
```

[+] **常に await を使う**
```python
balance = await sugar.get_balance()
```

[X] **例外を確認していない**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # try/except がない！
```

[+] **常に例外を処理する**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"注文をオープン: #{ticket}")
except Exception as e:
    print(f"エラー: {e}")
```

[X] **returned_code を確認していない**
```python
result = await service.place_order(request)
# 成功だと決めつけている！
```

[+] **取引操作では returned_code を確認する**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"取引に失敗: {result.comment}")
    return
```

## ヘルプを得る

- **Protobuf 型**: すべての protobuf 定義は `package/MetaRpcMT5/` フォルダを確認
- **エラーコード**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) を参照
- **サンプル**: 動作するコードは `examples/` フォルダを確認
- **API ドキュメント**: 完全なリファレンスは docs フォルダを参照

## 例: 完結したトレーディングストラテジー

適切なエラー処理を示す、完結したサンプルです。

```python
async def run_user_code():
    """あなたの sandbox 関数 - ここにコードを書いてください！"""

    try:
        # 設定をロード
        config = load_settings()
    except Exception as e:
        print(f"設定エラー: {e}")
        return

    try:
        # MT5 に接続
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"接続エラー: {e}")
        return

    # service と sugar のラッパーを作成
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # 口座情報を取得
    try:
        balance = await sugar.get_balance()
        print(f"残高: {balance:.2f}")
    except Exception as e:
        print(f"残高の取得エラー: {e}")
        return

    # リスクに基づくポジションサイズ計算（1%、50 pip SL）
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"ポジションサイズのエラー: {e}")
        return

    # 計算した数量でポジションをオープン
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] ポジションをオープン: #{ticket}、{volume:.2f} lot")
    except Exception as e:
        print(f"注文エラー: {e}")
        return

    print("ストラテジーの実行が完了しました！")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**よいトレーディングを！**
