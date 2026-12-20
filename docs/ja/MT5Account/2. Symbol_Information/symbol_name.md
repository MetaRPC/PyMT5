# インデックスからシンボル名を取得する

> **Request:** インデックス位置からシンボル名を取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_name(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolName` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** シンボルリスト内の数値インデックス位置からシンボル名を取得します。
* **なぜ必要か。** シンボルを順番に列挙し、利用可能なシンボルをプログラムで反復処理します。
* **いつ使うか。** `symbols_total()` と組み合わせて、すべてのシンボルまたはMarket Watchのシンボルを反復処理します。

---

## 🎯 目的

シンボルを列挙するために使用します:

* 利用可能なすべてのシンボルを反復処理
* 位置によってMarket Watchのシンボルを取得
* シンボルリストをプログラムで構築
* シンボル選択UIを実装
* 利用可能な取引商品を発見
* インデックス位置をシンボル名にマッピング

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_name - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**リクエストメッセージ:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 入力

| パラメータ    | タイプ                  | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | シンボルのインデックス (0から始まるゼロベース)          |
| `selected`    | `bool` (required)       | True = Market Watchのみ、False = 利用可能なすべてのシンボル |
| `deadline`    | `datetime` (optional)   | gRPC呼び出しの期限 (UTC datetime)                       |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント               |

---

## ⬆️ 出力

| フィールド | タイプ   | Python型    | 説明                               |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | 指定したインデックスのシンボル名   |

**返り値:** このメソッドは、シンボル名を含む `name` フィールドを持つ `SymbolNameData` オブジェクトを返します。

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **値へのアクセス:** 返されるオブジェクトには、シンボル名の文字列を含む `.name` フィールドがあります。
* **インデックス範囲:** 有効なインデックスは 0 から `symbols_total() - 1` までです。範囲外のインデックスはエラーを発生させます。
* **selected vs すべて:** Market Watchのシンボルには `selected=True`、すべてのブローカーシンボルには `selected=False` を使用します。
* **順序の依存関係:** Market Watchが変更されると、呼び出しの間にシンボルの順序が変わることがあります。
* **ゼロベースのインデックス:** 最初のシンボルはインデックス 0 で、1 ではありません。
* **symbols_totalと組み合わせる:** 有効なインデックス範囲を取得するため、常にまず `symbols_total()` を呼び出してください。

---

## 🔗 使用例

### 1) すべてのMarket Watchシンボルを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Market Watch内のすべてのシンボルのリストを取得する"""

    # Market Watchシンボルの総数を取得
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Market Watchに {total} 個のシンボルが見つかりました")

    # 反復処理してすべてのシンボル名を収集
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# 使用方法
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watchシンボル: {mw_symbols}")
```

### 2) ブローカーから利用可能なすべてのシンボルを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """ブローカーで利用可能なすべてのシンボルのリストを取得する"""

    # すべてのシンボルの総数を取得
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"ブローカーから合計 {total} 個のシンボルが見つかりました")

    # 反復処理してすべてのシンボル名を収集
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# 使用方法
all_symbols = await get_all_broker_symbols(account)
print(f"利用可能なシンボル総数: {len(all_symbols)}")
```

### 3) 最初の10個のMarket Watchシンボルを表示

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Market Watchから最初のN個のシンボルを表示する"""

    print(f"最初の {count} 個のMarket Watchシンボル:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] インデックス {i}: {e}")
            break

# 使用方法
await print_first_symbols(account, count=10)
```

### 4) パターンに一致するシンボルを検索

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """テキストパターンに一致するシンボルを検索する"""

    # 総数を取得
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # 一致するシンボルを検索
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# 使用方法
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"'USD' を含むシンボルが {len(usd_symbols)} 個見つかりました: {usd_symbols}")
```

### 5) Market Watchと利用可能なすべてのシンボルを比較

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Market Watchのシンボルと利用可能なすべてのシンボルを比較する"""

    # Market Watchシンボルを取得
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # すべてのブローカーシンボルを取得
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"シンボル統計:")
    print(f"  Market Watch: {mw_total} 個のシンボル")
    print(f"  ブローカーで利用可能: {all_total} 個のシンボル")
    print(f"  Market Watchにない: {all_total - mw_total} 個のシンボル")

# 使用方法
await compare_symbol_lists(account)
```

### 6) エラー処理付きでシンボルを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """堅牢なエラー処理付きでシンボルを取得する"""

    symbols = []

    try:
        # 総数を取得
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # エラー処理付きで反復処理
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"インデックス {i} のシンボル取得中にエラー: {e}")
                # 次のシンボルに続行
                continue

        print(f"{total} 個中 {len(symbols)} 個のシンボルを取得しました")

    except Exception as e:
        print(f"シンボル数の取得中にエラー: {e}")

    return symbols

# 使用方法
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) タイムアウト付きでシンボル名を取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# 期限を設定
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"最初のシンボル: {symbol_data.name}")
except Exception as e:
    print(f"タイムアウトまたはエラー: {e}")
```

### 8) メタデータ付きのシンボル辞書を構築

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """インデックスをシンボル情報にマッピングする辞書を構築する"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # 追加情報を取得
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# 使用方法
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 関連項目

* [symbols_total](./symbols_total.md) - シンボルの総数を取得 (symbol_nameを呼び出す前に使用)
* [symbol_exist](./symbol_exist.md) - 特定のシンボルが存在するか確認
* [symbol_select](./symbol_select.md) - Market Watchへのシンボルの追加/削除
