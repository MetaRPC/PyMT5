# MT5 リターンコード（RetCodes）リファレンス - Python

## 🛡️ RetCode とは？

**RetCode**（Return Code、リターンコード）は、MT5 ターミナルが取引操作を実行した後に返すステータスコードです。このコードは、成功、または失敗の理由を示します。

RetCode は**取引メソッドにのみ現れます**。取引操作だけがブローカーを経由し、さまざまな理由（証拠金不足、無効な価格、マーケットがクローズなど）で拒否されうるためです。

### クイック例: 適切な RetCode 処理

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# 注文を発注
result = await service.place_order(request)

# ✅ 必ず returned_code を明示的に確認する
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ 取引成功！ 注文 #{result.order}")
else:
    print(f"✗ 取引に失敗: {get_retcode_message(result.returned_code)}")
    # 例: "Insufficient funds" (10019) または "Market closed" (10018)
```

**重要ポイント:** 例外なし = API は動作した、ただし**取引が成功したか**を知るには **RetCode を確認**してください。

---

## RetCode の出所

RetCode は、公式の MetaQuotes ドキュメントで定義された **標準の MQL5 コード**です。

**MQL5 ドキュメント**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

これらのコードは:

- **すべての言語で統一**（C#, Python, Java, Node.js, Go, PHP）
- **MT5 ターミナルと統一** - 取引サーバーから直接返される
- **protobuf で定義** - 取引結果の構造体で `uint32` フィールド `returned_code` として返される
- **Python 定数として利用可能** - `package/MetaRpcMT5/helpers/errors.py` で定義

---

## 📥 API のどこで RetCode が使われるか？

RetCode は、ポジションや注文を変更する**すべての取引操作**で返されます。

### 1. OrderSend（注文のオープン）

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API を使用
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] 注文をオープン: #{ticket}")
except ApiError as e:
    # RetCode を持つ取引エラーか確認
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"説明: {e.mql_error_trade_description()}")

# Service API を使用（中レベル）
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] 注文をオープン！ チケット: {result.order}")
else:
    print(f"[X] 注文に失敗: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify（SL/TP の変更）

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API を使用
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP を変更しました")
except ApiError as e:
    print(f"[X] 変更に失敗: {e.mql_error_trade_description()}")

# Service API を使用
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP を変更しました")
else:
    print(f"[X] 変更に失敗: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose（ポジションのクローズ）

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API を使用
try:
    await sugar.close_position(ticket)
    print("[OK] ポジションをクローズ")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] ポジションはすでにクローズ済み")
    else:
        print(f"[X] クローズに失敗: {e}")

# Service API を使用
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] ポジションをクローズ")
```

---

## 👁️ なぜ RetCode は取引メソッドにだけ現れるのか？

**情報取得メソッド**（価格、シンボル、残高の取得）は、次の理由で **RetCode を返しません**。

- ブローカーを経由しない
- 「拒否」されることがない - データが存在するか、gRPC エラーが起きるかのどちらか
- ローカルのターミナルデータを扱う

**取引メソッド**が RetCode を返すのは、次の理由からです。

- リクエストが取引サーバー経由でブローカーに送られる
- ブローカーが検証する: 証拠金、シンボルのルール、取引時間、上限
- ブローカーは数十もの理由でリクエストを拒否しうる
- 各理由には固有のコードがある

---

## RetCode の完全リスト

### 成功コード

| コード | Python 定数 | 説明 | 返される場面 |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **リクエストが正常に完了** | 成行注文のオープン/クローズ |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **部分約定** | 数量の一部のみ約定 |
| **10008** | `TRADE_RETCODE_PLACED` | **待機注文を発注** | Limit/Stop 注文を発注 |

### Requote コード（リトライ推奨）

| コード | Python 定数 | 説明 | アクション |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | 価格が変わった、リクエストをリトライ |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **価格が変わった** | requote と同様、リトライ |

**ヘルパー関数:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # 更新された価格でリトライ
    pass
```

### ⚠️ リクエスト検証エラー

| コード | Python 定数 | 説明 | よくある原因 |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **無効なリクエスト** | パラメータが正しくない |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **無効な数量** | 数量が MinVolume 未満または MaxVolume 超 |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **無効な価格** | 価格がシンボルのルールに合致しない |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **無効なストップ** | SL/TP が価格に近すぎる（StopLevel を確認） |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **無効な有効期限** | 有効期限の時刻が正しくない |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **無効な注文の約定タイプ** | fill タイプが許可されていない |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **無効な注文タイプ** | そのシンボルでは注文タイプが禁止 |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **無効なクローズ数量** | クローズ数量がポジション数量を超過 |

### 🚫 取引の制限

| コード | Python 定数 | 説明 | 理由 |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **取引が無効** | そのシンボルの取引が無効 |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **マーケットがクローズ** | 取引時間外 |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **サーバーが自動売買を無効化** | サーバーが自動売買を無効にした |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **クライアントが自動売買を無効化** | ターミナルが自動売買を無効にした |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **real 口座のみ** | demo では利用不可 |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **ロングポジションのみ許可** | ショートポジションは禁止 |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **ショートポジションのみ許可** | ロングポジションは禁止 |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **ポジションのクローズのみ許可** | 新規ポジションのオープンは禁止 |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **FIFO ルールでのみポジションをクローズ** | FIFO ルールが強制される |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **反対ポジションが禁止** | ヘッジが無効 |

### 💰 リソースの上限

| コード | Python 定数 | 説明 | 解決策 |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **資金不足** | 余剰証拠金を確認 |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **待機注文の上限** | 一部の待機注文をクローズ |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **数量の上限** | ポジション数量を減らす |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **ポジションの上限** | 一部のポジションをクローズ |

### 🔄 技術的な問題（リトライ可能）

| コード | Python 定数 | 説明 | リトライ可能か |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **処理エラー** | いいえ |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **リクエストタイムアウト** | はい |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **気配値なし** | はい |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **レート制限** | はい（遅延あり） |
| **10028** | `TRADE_RETCODE_LOCKED` | **処理のためリクエストがロック** | はい |
| **10029** | `TRADE_RETCODE_FROZEN` | **注文またはポジションが凍結** | はい |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **接続なし** | はい |

**ヘルパー関数:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # 指数バックオフでリトライしても安全
    await asyncio.sleep(2)
    # 操作をリトライ...
```

### 状態管理

| コード | Python 定数 | 説明 | 意味 |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **注文の状態が変化** | 注文はすでに変更/クローズ済み |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **変更なし** | 新しいパラメータ = 現在のパラメータ |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **ポジションがクローズ済み** | ポジションが存在しない |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **クローズ注文が存在** | ポジション数量を超えてクローズできない |

### ❌ 拒否コード

| コード | Python 定数 | 説明 | 理由 |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **リクエストが拒否された** | ブローカーが拒否 |
| **10007** | `TRADE_RETCODE_CANCEL` | **リクエストがキャンセルされた** | トレーダーがキャンセル |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **待機注文の有効化が拒否された** | 有効化が拒否されキャンセルされた |

---

## 一元化されたエラーハンドラー（`package/MetaRpcMT5/helpers/errors.py`）

**PyMT5 は一元化されたエラー処理モジュールを提供し**、RetCode を扱う作業を簡素化します。

リターンコードを手動で確認して独自のエラーメッセージを書く代わりに、`package/MetaRpcMT5/helpers/errors.py` の組み込みヘルパー関数を使えます。

### 中身

このモジュールには次が含まれます。

- **すべての RetCode 定数**（例: `TRADE_RETCODE_DONE`、`TRADE_RETCODE_NO_MONEY`）

- リターンコードを確認する **ヘルパー関数**（`is_retcode_success`、`is_retcode_requote` など）

- すべての RetCode に対する**人間が読めるエラーメッセージ**

- よくあるシナリオ向けの**作り込み済みのエラー処理ロジック**

### なぜ使うのか？

✅ **マジックナンバーなし** - `10009`、`10019` の代わりに名前付き定数を使う

✅ **自動のエラー説明** - 任意の RetCode に対して人間が読めるメッセージを取得

✅ **スマートな分類** - requote やリトライ可能なエラーなどを簡単に識別

✅ **一貫したエラー処理** - プロジェクト全体で同じロジックを使う

### いつ RetCode を明示的に確認するか

**重要:** すべての取引操作の後で、`returned_code` を**必ず明示的に確認**しなければなりません。

```python
# ❌ 誤り - 例外を捕捉するだけでは不十分！
try:
    result = await service.place_order(request)
    print(f"注文を発注: {result.order}")  # ← これは成功を意味しない！
except ApiError as e:
    print(f"エラー: {e}")

# ✅ 正しい - 常に returned_code を確認
try:
    result = await service.place_order(request)

    # RetCode を明示的に確認する必要がある
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ 注文を発注: {result.order}")
    else:
        print(f"✗ 注文に失敗: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API エラー: {e}")
```

**なぜ？** それは:

- 例外がないのは、**API 呼び出しが成功した**ことを意味する（接続 OK、ターミナルが応答）

- しかしそれは**取引が成功した**ことを**意味しない**（ブローカーが拒否した可能性がある）

- **実際の取引結果**を知るには `returned_code` を確認する必要がある

---

## Python ヘルパー関数

`package/MetaRpcMT5/helpers/errors.py` モジュールは、RetCode を扱うためのヘルパー関数を提供します。

### is_retcode_success()

RetCode が取引の正常な執行を示すかどうかを確認します。

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# 使い方
if is_retcode_success(result.returned_code):
    print("取引成功！")

# retcode == 10009（TRADE_RETCODE_DONE）のときだけ True を返す
```

### is_retcode_requote()

RetCode が価格変動（requote）を示すかどうかを確認します - 即座にリトライしても安全です。

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# 使い方
if is_retcode_requote(result.returned_code):
    print("価格が変わりました、リトライします...")
    # 更新された価格でリトライ

# 10004 または 10020 のとき True を返す
```

### is_retcode_retryable()

RetCode が一時的なエラーを示すかどうかを確認します - 遅延を入れてリトライしても安全です。

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# 使い方
if is_retcode_retryable(result.returned_code):
    # これらのエラーは一時的、遅延を入れてリトライ
    await asyncio.sleep(2)
    # 操作をリトライ

# 次のとき True を返す: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

任意の RetCode について、人間が読める説明を返します。

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# 使い方
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"エラー: {get_retcode_message(result.returned_code)}")

# 任意の RetCode について人間が読める説明を返す
```

### check_retcode()

ヒント付きの整形されたメッセージを表示し、成功した場合は `True` を返します。

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# 使い方
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"注文チケット: {result.order}")

# 整形されたメッセージと、よくあるエラーへの役立つヒントを表示
```

---

## 使用例

### 例 1: RetCode チェック付きの基本的な注文発注

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # MT5Account インスタンスを作成
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # MT5 サーバーに接続
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # service と sugar を作成
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # 成行買い注文を発注
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # 成行注文
        )

        result = await service.place_order(request)

        # RetCode を確認
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] 注文を正常にオープン！")
            print(f"   チケット: #{result.order}")
            print(f"   数量: {result.volume:.2f} lots")
            print(f"   価格: {result.price:.5f}")
        else:
            print(f"[X] 注文に失敗！")
            print(f"   RetCode: {result.returned_code}")
            print(f"   説明: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### 例 2: よくあるエラーの処理（if/elif 文）

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] 注文 #{ticket} をオープン")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] 資金不足！")
        print("   解決策: 数量を減らすか証拠金を追加")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] マーケットがクローズ")
        print("   解決策: 取引時間中に試す")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP がマーケット価格に近すぎる")
        print("   解決策: 距離を広げる（StopLevel を確認）")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] 無効な数量")
        # シンボルの上限を取得
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   最小: {symbol_info.volume_min:.2f}, "
              f"最大: {symbol_info.volume_max:.2f}, "
              f"ステップ: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] 価格が変わりました、リトライします...")
        await asyncio.sleep(0.1)
        # 注文をリトライ

    else:
        print(f"[X] エラー: {e.mql_error_trade_description()}")
```

### 例 3: 一時的なエラーのリトライロジック

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """自動リトライロジック付きで注文を発注する。"""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # 成功
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - 即座にリトライ
            if is_retcode_requote(retcode):
                print(f"{attempt} 回目で Requote、リトライします...")
                await asyncio.sleep(0.1)
                continue

            # リトライ可能なエラー - 指数バックオフ
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"{attempt} 回目で一時的なエラー、"
                      f"{wait_time}s 待機中...")
                await asyncio.sleep(wait_time)
                continue

            # 恒久的なエラー - リトライを中止
            raise RuntimeError(
                f"恒久的なエラー: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # その他のエラー（ネットワークなど）
            raise

    raise RuntimeError(f"{max_retries} 回の試行後に失敗")

# 使い方
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"注文を発注: #{ticket}")
except Exception as e:
    print(f"注文の発注に失敗: {e}")
```

### 例 4: check_retcode() の使用

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode は整形されたメッセージを表示し、成功時に True を返す
if check_retcode(result.returned_code, "Order placement"):
    print(f"注文チケット: {result.order}")

# 成功時の出力:
#   [OK] Order placement successful (RetCode: 10009)

# 失敗時の出力（例: マーケットがクローズ）:
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### 例 5: 検証付きで SL/TP を変更する

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP を正常に更新")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] 新しい SL/TP が現在と同じ - 何もしません")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] ポジションはすでに SL/TP または手動でクローズ済み")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] 無効な SL/TP 距離")
        # シンボルの stop level を取得
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   最小距離: {symbol_info.spread} points")

    else:
        print(f"[X] 変更に失敗: {get_retcode_message(retcode)}")
```

---

## ベストプラクティス

### すべきこと:

1. 取引操作の後は**常に returned_code を確認する**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # 成功
       pass
   ```

2. よりきれいなコードのために**ヘルパー関数を使う**
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **requote をリトライする**（10004、10020）
   ```python
   if is_retcode_requote(retcode):
       # 更新された価格でリトライ
       pass
   ```

4. 10019 を避けるために**取引前に証拠金を確認する**
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("証拠金不足！")
   ```

### ❌ すべきでないこと:

1. **returned_code を無視しない** - 例外を捕捉するだけでは不十分！
   ```python
   # ❌ 誤り - 危険！ 成功に見えるが取引は失敗したかもしれない！
   try:
       result = await service.place_order(request)
       print(f"注文: {result.order}")  # ← ダメ！ 取引が失敗すると 0 かもしれない
       # RetCode チェック漏れ = 気づかない失敗！
   except ApiError:
       pass

   # ✅ 正しい - 常に returned_code を確認
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # これで取引が成功したと分かる
           print(f"注文: {result.order}")
       else:
           # 取引が失敗 - エラーを処理
           print(f"失敗: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API/接続エラーを処理
       print(f"API エラー: {e}")
   ```

2. **マジックナンバーを使わない** - 定数を使う
   ```python
   # 誤り:
   if retcode == 10009: ...

   # 正しい:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **恒久的なエラーをリトライしない**（証拠金不足、マーケットがクローズ）
   ```python
   # 確認には is_retcode_retryable() を使う
   if is_retcode_retryable(retcode):
       # リトライしても安全
       pass
   ```

4. **例外なし = 成功、と決めつけない**
   ```python
   # 例外と RetCode の両方を確認する必要がある
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"取引に失敗: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # エラーを処理
       pass
   ```

---

## ℹ️ クイックリファレンス表

| カテゴリ | RetCodes | アクション |
|----------|----------|--------|
| **成功** | 10008, 10009, 10010 | 通常どおり続行 |
| **Requote** | 10004, 10020 | 即座にリトライ |
| **一時的** | 10012, 10021, 10024, 10028, 10029, 10031 | 遅延を入れてリトライ |
| **検証** | 10013-10016, 10022, 10030, 10035, 10038 | パラメータを修正 |
| **制限** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | 取引条件を確認 |
| **上限** | 10019, 10033, 10034, 10040 | 数量/ポジションを減らす |
| **状態** | 10023, 10025, 10036, 10039 | 現在の状態を確認 |
| **拒否** | 10006, 10007, 10041 | リクエストを確認 |
| **技術的** | 10011 | サポートに連絡 |

---

## 定数リファレンス

すべての RetCode 定数は `package/MetaRpcMT5/helpers/errors.py` で定義されています。

```python
# 成功コード
TRADE_RETCODE_SUCCESS = 0           # 成功（汎用、ほとんど使わない - DONE を推奨）
TRADE_RETCODE_DONE = 10009          # リクエストが正常に完了
TRADE_RETCODE_DONE_PARTIAL = 10010  # リクエストの一部のみ完了
TRADE_RETCODE_PLACED = 10008        # 注文を発注（待機注文を有効化）

# Requote コード
TRADE_RETCODE_REQUOTE = 10004       # Requote（価格が変わった、リトライが必要）
TRADE_RETCODE_PRICE_CHANGED = 10020 # 価格が変わった（requote と同じ）

# リクエスト拒否コード
TRADE_RETCODE_REJECT = 10006        # サーバーがリクエストを拒否
TRADE_RETCODE_CANCEL = 10007        # トレーダーがリクエストをキャンセル
TRADE_RETCODE_INVALID_REQUEST = 10013       # 無効なリクエスト
TRADE_RETCODE_INVALID_VOLUME = 10014        # リクエスト内の無効な数量
TRADE_RETCODE_INVALID_PRICE = 10015         # リクエスト内の無効な価格
TRADE_RETCODE_INVALID_STOPS = 10016         # 無効なストップ（SL/TP が価格に近すぎる）
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # 無効な注文の有効期限
TRADE_RETCODE_INVALID_FILL = 10030          # 無効な注文の約定タイプ
TRADE_RETCODE_INVALID_ORDER = 10035         # 正しくない、または禁止された注文タイプ
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # 無効なクローズ数量

# 後方互換のためのエイリアス
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# 取引制限コード
TRADE_RETCODE_TRADE_DISABLED = 10017    # 取引が無効
TRADE_RETCODE_MARKET_CLOSED = 10018     # マーケットがクローズ
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # サーバーが自動売買を無効化
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # クライアントターミナルが自動売買を無効化
TRADE_RETCODE_ONLY_REAL = 10032         # live 口座でのみ操作が許可
TRADE_RETCODE_LONG_ONLY = 10042         # ロングポジションのみ許可
TRADE_RETCODE_SHORT_ONLY = 10043        # ショートポジションのみ許可
TRADE_RETCODE_CLOSE_ONLY = 10044        # ポジションのクローズ操作のみ許可
TRADE_RETCODE_FIFO_CLOSE = 10045        # FIFO ルールでのみポジションをクローズ
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # 反対ポジションが禁止（ヘッジが無効）

# リソース上限コード
TRADE_RETCODE_NO_MONEY = 10019          # 資金不足（証拠金不足）
TRADE_RETCODE_LIMIT_ORDERS = 10033      # 待機注文の数が上限に達した
TRADE_RETCODE_LIMIT_VOLUME = 10034      # 注文とポジションの数量が上限に達した
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # オープンポジションの数が上限に達した

# 技術的な問題のコード
TRADE_RETCODE_ERROR = 10011             # リクエスト処理エラー
TRADE_RETCODE_TIMEOUT = 10012           # タイムアウトによりリクエストがキャンセル
TRADE_RETCODE_NO_QUOTES = 10021         # リクエストを処理する気配値がない
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # リクエストが頻繁すぎる
TRADE_RETCODE_LOCKED = 10028            # 処理のためリクエストがロック
TRADE_RETCODE_FROZEN = 10029            # 注文またはポジションが凍結
TRADE_RETCODE_NO_CONNECTION = 10031     # 取引サーバーとの接続なし

# 後方互換のためのエイリアス
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# 状態管理コード
TRADE_RETCODE_ORDER_CHANGED = 10023     # リクエスト中に注文の状態が変化
TRADE_RETCODE_NO_CHANGES = 10025        # リクエストに変更がない
TRADE_RETCODE_POSITION_CLOSED = 10036   # 指定 ID のポジションはすでにクローズ済み
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # ポジションに対するクローズ注文がすでに存在
TRADE_RETCODE_REJECT_CANCEL = 10041     # 待機注文の有効化が拒否されキャンセル
```


## 不明な取引結果（トランスポート障害）

取引呼び出し — `order_send`、`order_modify`、`order_close` — は、**リクエストがすでにターミナルに届いているかもしれない後で**、**トランスポート**レベル（gRPC `UNAVAILABLE`、`DEADLINE_EXCEEDED`、`UNKNOWN`、`INTERNAL`）で失敗することがあります。再送すると**重複**した取引を発注してしまう可能性があるため、SDK は自動ではリトライ**しません** — 代わりに `TradeOutcomeUnknownError` を送出します。取引でない（読み取り専用の）呼び出しは、引き続き透過的にリトライ/再接続されます。

`TradeOutcomeUnknownError` は、`ApiError`（その `error_code` は `"TRADE_OUTCOME_UNKNOWN"`）であると同時に、`code()` / `details()` が元のトランスポートステータスを保持する `grpc.aio.AioRpcError` でもあります。そのため `except ApiError` と `except grpc.RpcError` のどちらでも捕捉できます。その `operation` 属性は、失敗した呼び出しの名前を示します。

**むやみに再送しないでください。** 注文は執行されたかもしれないし、されていないかもしれません。まず実際の状態（`order_history`、`opened_orders`）と突き合わせ、取引が通っていないことを確認した場合にのみ再送してください。

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # リクエストがターミナルに届いたかもしれない後でトランスポートが失敗 - 再送しないこと。
    # リトライの前に order_history / opened_orders と突き合わせること。
    print(f"{e.operation} の結果が不明: {e.code()} {e.details()}")
```
