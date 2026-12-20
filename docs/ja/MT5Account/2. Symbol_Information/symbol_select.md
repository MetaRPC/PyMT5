# Market Watchへのシンボルの追加または削除

> **Request:** Market Watchウィンドウにシンボルを追加または削除し、取引やデータ購読に利用できるようにします。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_select(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolSelect` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** Market Watchウィンドウにシンボルを追加または削除します (シンボルを取引や購読に利用可能/不可能にします)。
* **なぜ必要か。** 取引やシンボルデータの購読の前に必要です - MT5はMarket Watch内のシンボルに対してのみ操作を許可します。
* **いつ使うか。** シンボルに対する取引操作やデータ購読の前、または未使用のシンボルを整理するとき。

---

## 🎯 目的

Market Watchを管理するために使用します:

* 取引前にシンボルをMarket Watchに追加
* 気配値購読のためにシンボルを有効化
* オーバーヘッドを減らすために未使用のシンボルを削除
* 取引環境をプログラムで準備
* 取引セッション後にMarket Watchを整理
* 操作のためにシンボルの利用可能性を検証

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_select - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**リクエストメッセージ:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 入力

| パラメータ    | タイプ                  | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | シンボル名 (例: "EURUSD"、"BTCUSD")                     |
| `select`      | `bool` (required)       | `True` = Market Watchに追加、`False` = 削除             |
| `deadline`    | `datetime` (optional)   | gRPC呼び出しの期限 (UTC datetime)                       |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント               |

---

## ⬆️ 出力

| フィールド | タイプ | Python型    | 説明                                                    |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | 操作が成功すれば `True`、失敗すれば `False`              |

**返り値:** このメソッドは成功ステータスを持つ `SymbolSelectData` オブジェクトを返します。

---

## 🧱 関連するenum

このメソッドではenumは使用しません。

---

## 🧩 メモとヒント

* **取引前に必須:** シンボルを取引したりそのデータを購読したりする前に、シンボルがMarket Watchに入っている必要があります。
* **冪等な操作:** すでに選択されているシンボルの追加や、すでに削除されているシンボルの削除は成功を返します。
* **存在しないシンボル:** 存在しないシンボルを選択すると `success=False` を返します。
* **Market Watchの管理:** これを使って、MT5でどのシンボルを表示するかをプログラムで管理します。
* **パフォーマンス:** 未使用のシンボルをMarket Watchから削除すると、パフォーマンスが向上しネットワークトラフィックが減ります。
* **シンボルグループ:** 一部のブローカーはシンボルをグループに整理します。サフィックスを含めてシンボル名が正確であることを確認してください。
* **大文字と小文字を区別:** シンボル名は大文字と小文字を区別します (通常は大文字)。
* **成功の指標:** 操作が正常に完了したか検証するため、常に `data.success` を確認してください。

---

## 🔗 使用例

### 1) シンボルをMarket Watchに追加 (推奨)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """取引前にシンボルをMarket Watchに追加する"""

    # シンボルを追加
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} をMarket Watchに追加しました")
        return True
    else:
        print(f"{symbol} のMarket Watchへの追加に失敗しました")
        return False

# 使用方法
success = await add_to_market_watch(account, "EURUSD")
```

### 2) シンボルをMarket Watchから削除

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """整理のためシンボルをMarket Watchから削除する"""

    # シンボルを削除
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} をMarket Watchから削除しました")
        return True
    else:
        print(f"{symbol} の削除に失敗しました")
        return False

# 使用方法
await remove_from_market_watch(account, "GBPJPY")
```

### 3) エラー処理付きで複数のシンボルを追加

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """複数のシンボルをMarket Watchに追加する"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\n追加: {len(results['added'])}, 失敗: {len(results['failed'])}")
    return results

# 使用方法
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) 取引環境のセットアップ

```python
async def setup_trading_symbols(account: MT5Account):
    """取引セッション前にシンボルをセットアップする"""

    # 必要なシンボルを定義
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("取引環境をセットアップ中...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} 準備完了")
        else:
            print(f"  {symbol} 失敗 - シンボル名を確認してください")
            return False

    print("すべてのシンボルが取引の準備ができました!")
    return True

# 使用方法
if await setup_trading_symbols(account):
    print("取引戦略を開始中...")
```

### 5) 未使用のシンボルを整理

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """指定したもの以外のすべてのシンボルを削除する"""

    # 現在Market Watchにあるすべてのシンボルを取得

    # シンボルの総数を取得
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # まずすべての名前を収集する: シンボルを削除するとインデックスがずれるため、
    # インデックスでリストを反復しながら削除しないこと。
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # その後、別のループで、keepリストにないものを削除する
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"削除: {symbol}")

    print(f"\nMarket Watchから {len(removed)} 個のシンボルを削除しました")
    return removed

# 使用方法
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) タイムアウト付きでシンボル選択を検証

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """タイムアウト付きでシンボルを選択する"""

    # 期限を計算
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "に追加" if select else "から削除"
        verb = "追加" if select else "削除"
        if data.success:
            print(f"{symbol} をMarket Watch{action}しました")
        else:
            print(f"{symbol} の{verb}に失敗しました")

        return data.success

    except Exception as e:
        print(f"{symbol} の選択中にタイムアウトまたはエラー: {e}")
        return False

# 使用方法
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) 戦略用にシンボルを準備

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    取引戦略用にMarket Watchを準備する

    Args:
        strategy_symbols: {symbol: should_select} の辞書
    """

    print("戦略用にMarket Watchを設定中...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "追加" if should_select else "削除"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "に" if should_select else "から"
        print(f"{status} {symbol} をMarket Watch{action_word}{action}")

    print(f"\n結果: {success_count} 件成功、{fail_count} 件失敗")

    if fail_count > 0:
        print("WARNING: 一部のシンボルが失敗しました - シンボル名を確認してください")
        return False

    return True

# 使用方法
strategy_config = {
    "EURUSD": True,   # 追加
    "GBPUSD": True,   # 追加
    "USDJPY": True,   # 追加
    "XAUUSD": False,  # 削除
    "BTCUSD": False   # 削除
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watchの設定が正常に完了しました!")
```

---

## 📚 関連項目

* [symbol_exist](./symbol_exist.md) - シンボルがサーバーに存在するか確認
* [symbol_name](./symbol_name.md) - インデックスからシンボル名を取得
* [symbols_total](./symbols_total.md) - シンボルの総数を取得
* [symbol_info_tick](./symbol_info_tick.md) - シンボルのtickデータを取得 (まずシンボルの選択が必要)
