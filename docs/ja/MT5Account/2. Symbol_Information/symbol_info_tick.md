# シンボルの現在のtickを取得する

> **Request:** シンボルの現在のtickデータを取得します (bid、ask、last、volume、time)。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_info_tick(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolInfoTick` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** bid/ask価格、volume、タイムスタンプを含む、シンボルの最新のtickスナップショットを取得します。
* **なぜ必要か。** 気配値、spread計算、取引前の鮮度チェックのためにリアルタイムの価格データを取得します。
* **いつ使うか。** 単一のtickのクエリに使用します。継続的な更新には、ストリーミングメソッド `on_symbol_tick()` を使用します。

---

## 🎯 目的

現在のマーケットデータを取得するために使用します:

* UIにライブのbid/ask価格を表示
* 現在のspreadを計算
* 気配値の鮮度 (tickの経過時間) を確認
* 最後の約定価格とvolumeを取得
* 注文発注前にマーケットデータを検証
* レイテンシのためにtickのタイムスタンプを監視

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**リクエストメッセージ:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 入力

| パラメータ  | タイプ                  | 説明                 |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (required)        | シンボル名           |
| `deadline`    | `datetime` (optional)             | gRPC呼び出しの期限 (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント |

---

## ⬆️ 出力

| フィールド    | タイプ   | Python型    | 説明                                             |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | tick時刻、ブローカーのサーバーのタイムゾーンでのUnixタイムスタンプ (秒) |
| `time_utc`    | `int64`  | `int`       | `time` をUTCで表したもの (同じ瞬間)       |
| `bid`         | `double` | `float`     | 現在の最良bid価格                                |
| `ask`         | `double` | `float`     | 現在の最良ask価格                                |
| `last`        | `double` | `float`     | 最後の約定価格 (該当する場合)                    |
| `volume`      | `uint64` | `int`       | tick volume (tickの数)                           |
| `time_msc`    | `int64`  | `int`       | ブローカーのサーバーのタイムゾーンでのtick時刻 (ミリ秒) |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` をUTCで表したもの (同じ瞬間)   |
| `flags`       | `uint32` | `int`       | tickフラグのビットマスク (MT5 tick flags)        |
| `volume_real` | `double` | `float`     | 実volume (ブローカーが提供する場合)              |

**返り値:** このメソッドは、すべてのtickデータフィールドを持つ `MrpcMqlTick` オブジェクトを返します。

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **シンボルの同期:** 有効なデータには、シンボルが選択され同期されている必要があります。bid/askがゼロの場合、まず `symbol_select()` と `symbol_is_synchronized()` を呼び出してください。
* **時刻フィールド:** `time` (秒) と `time_msc` (ミリ秒) は、ブローカーのサーバーのタイムゾーンでのUnixタイムスタンプです。UTCでの同じ瞬間には `time_utc` / `time_msc_utc` を使用してください。
* **spread計算:** Spread = `ask - bid`。Mid価格 = `(ask + bid) / 2`。
* **volumeフィールド:** `volume` はtickのカウント (uint64)、`volume_real` は実際の取引volume (double) です。
* **flagsフィールド:** tickのプロパティ (bid変化、ask変化、last変化、volume変化) を示すビットマスクです。
* **鮮度チェック:** `time` を現在のタイムスタンプと比較して、古いデータを検出します。
* **ゼロ値:** tickデータがゼロの場合、シンボルが同期または選択されていない可能性があります。

---

## 🔗 使用例

### 1) 現在のbid/askとspreadを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 現在のtickを取得
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"シンボル: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  中値: {(tick.bid + tick.ask) / 2}")
```

### 2) tickの鮮度を確認

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tickを取得して経過時間を確認
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"tick経過時間: {age_seconds} 秒")

    if age_seconds > 5:
        print("Warning: tickデータが古い可能性があります!")
    else:
        print("tickデータは新しいです")
else:
    print("tick時刻が利用できません")
```

### 3) tickを取得する前にシンボルが同期されていることを保証

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# シンボルが同期されているか確認
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"シンボル {symbol} は同期されていません。選択中...")

    # シンボルを選択
    await account.symbol_select(symbol, True)

    # 同期を待つ
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"同期済み: {sync_status.is_synchronized}")

# これでtickを取得
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) volume情報を表示

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# volumeデータ付きでtickを取得
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"volume情報:")
print(f"  tick volume (カウント): {tick.volume}")
print(f"  実volume: {tick.volume_real}")
print(f"  最後の約定価格: {tick.last}")
```

### 5) タイムスタンプを読みやすい形式に変換

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tickを取得
tick = await account.symbol_info_tick(symbol="GBPUSD")

# タイムスタンプを変換
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"tick時刻: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"tick時刻 (ms): {time_msc_dt.isoformat()}")
    print(f"ミリ秒精度: {tick.time_msc_utc % 1000}ms")
```

### 6) タイムアウト付きでtickを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# キャンセルイベントを作成
cancel_event = asyncio.Event()

# 期限を設定
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"tickを取得しました: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"タイムアウトまたはエラー: {e}")
```

### 7) 取引前にtickデータを検証

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """tickデータが新しく取引に有効か検証する"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # bid/askがゼロでないか確認
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"無効な価格: bid={tick.bid}, ask={tick.ask}")
            return False

        # spreadが妥当か確認 (ゼロでない、広すぎない)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"無効なspread: {spread}")
            return False

        # tickの鮮度を確認 (10秒未満)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tickが古すぎます: {age} 秒")
                return False

        print(f"tickの検証に合格しました")
        return True

    except Exception as e:
        print(f"検証エラー: {e}")
        return False

# 使用方法
if await validate_tick(account, "EURUSD"):
    print("注文を発注する準備ができました")
else:
    print("tickの検証に失敗しました、取引できません")
```

---

## 📚 関連項目

* [symbol_is_synchronized](./symbol_is_synchronized.md) - シンボルの同期ステータスを確認
* [symbol_select](./symbol_select.md) - Market Watchでシンボルを選択/選択解除
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - リアルタイムのtick更新を購読
* [symbol_info_double](./symbol_info_double.md) - シンボルのdoubleプロパティを取得
