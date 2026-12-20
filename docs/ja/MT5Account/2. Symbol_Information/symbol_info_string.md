# シンボルの文字列プロパティを取得する

> **Request:** シンボルの文字列型のプロパティ値を取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_info_string(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolInfoString` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** シンボルの単一の文字列型のプロパティ値を取得します (DESCRIPTION、CURRENCY_BASE、PATHなど)。
* **なぜ必要か。** 通貨コード、説明、メタデータのような特定のテキストのシンボルプロパティを取得します。
* **いつ使うか。** 複数のプロパティには `symbol_params_many()` を使用してください。単一のプロパティのクエリにはこのメソッドを使用します。

---

## 🎯 目的

特定の文字列のシンボルプロパティを照会するために使用します:

* シンボルの説明と表示名を取得
* 通貨コード (base、profit、margin) を取得
* シンボルのパスと分類を確認
* 取引所とISIN情報を取得
* シンボルの数式とメタデータを照会
* 銀行と国の情報を確認

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**リクエストメッセージ:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 入力

| パラメータ  | タイプ                            | 説明                                           |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | シンボル名                                     |
| `property`  | `SymbolInfoStringProperty` (enum) | 取得するプロパティ (DESCRIPTION、PATHなど)     |
| `deadline`    | `datetime` (optional)             | gRPC呼び出しの期限 (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント |

---

## ⬆️ 出力

| フィールド | タイプ   | Python型    | 説明                               |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | プロパティの文字列値               |

**返り値:** このメソッドは、要求されたプロパティを含む `value` フィールドを持つ `SymbolInfoStringData` オブジェクトを返します。

---

## 🧱 関連するenum (protoから)

> **注意:** Pythonコードでは、market_infoモジュールの完全なenumパスを使用してください。

### `SymbolInfoStringProperty`

`mt5-term-api-market-info.proto` で定義されています。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | シンボルの基礎 |
| `SYMBOL_CATEGORY` | 1 | シンボルのカテゴリ |
| `SYMBOL_COUNTRY` | 2 | シンボルの国 |
| `SYMBOL_SECTOR_NAME` | 3 | セクター名 |
| `SYMBOL_INDUSTRY_NAME` | 4 | 業種名 |
| `SYMBOL_CURRENCY_BASE` | 5 | 基軸通貨 |
| `SYMBOL_CURRENCY_PROFIT` | 6 | 損益通貨 |
| `SYMBOL_CURRENCY_MARGIN` | 7 | 証拠金通貨 |
| `SYMBOL_BANK` | 8 | フィーダー銀行 |
| `SYMBOL_DESCRIPTION` | 9 | シンボルの説明 |
| `SYMBOL_EXCHANGE` | 10 | 取引所名 |
| `SYMBOL_FORMULA` | 11 | カスタムシンボルの数式 |
| `SYMBOL_ISIN` | 12 | ISINコード |
| `SYMBOL_PAGE` | 13 | WebページのURL |
| `SYMBOL_PATH` | 14 | シンボルツリー内のシンボルパス |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# シンボルの説明を取得
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"説明: {desc.value}")

# 通貨ペアを取得
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"ペア: {base.value}/{profit.value}")
```

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **値へのアクセス:** 返される `SymbolInfoStringData` オブジェクトには、文字列を含む `.value` フィールドがあります。
* **通貨プロパティ:** CURRENCY_BASE、CURRENCY_PROFIT、CURRENCY_MARGIN は証拠金と利益の計算に不可欠です。
* **パスの形式:** SYMBOL_PATH はバックスラッシュ区切りを使います (例: "Forex\\Majors\\EURUSD")。
* **空の値:** ブローカーが設定していない場合、一部のプロパティは空文字列を返すことがあります。
* **ISINコード:** 株式や債券のような証券でのみ利用可能です。

---

## 🔗 使用例

### 1) シンボルの説明を取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# シンボルの説明を取得
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"説明: {result.value}")  # 出力: 説明: Euro vs US Dollar
```

### 2) 通貨の3つ組を取得 (base、profit、margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 3つの通貨コードをすべて取得
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSDの通貨:")
print(f"  基軸: {base.value}")      # XAU (Gold)
print(f"  損益: {profit.value}")  # USD
print(f"  証拠金: {margin.value}")  # USD
```

### 3) シンボルパスを取得して階層を解析

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# パス階層を解析
path = result.value
folders = path.split("\\")

print(f"シンボルパス: {path}")
print(f"階層: {' > '.join(folders)}")
# 出力: 階層: Forex > Majors > EURUSD
```

### 4) 株式のISINコードを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISINは利用できません")
```

### 5) 取引所名を取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"取引所: {result.value}")
```

### 6) シンボルのメタデータを表示

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """シンボルの包括的な文字列メタデータを表示する"""

    # 説明を取得
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # パスを取得
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # 通貨を取得
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"シンボルメタデータ: {symbol}")
    print(f"  説明: {desc.value}")
    print(f"  パス: {path.value}")
    print(f"  基軸通貨: {base_curr.value}")
    print(f"  損益通貨: {profit_curr.value}")

# 使用方法
await display_symbol_metadata(account, "EURUSD")
```

### 7) タイムアウト付きでシンボルを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"説明: {result.value}")
except Exception as e:
    print(f"タイムアウトまたはエラー: {e}")
```

---

## 📚 関連項目

* [symbol_info_double](./symbol_info_double.md) - doubleプロパティを取得
* [symbol_info_integer](./symbol_info_integer.md) - 整数プロパティを取得
* [symbol_params_many](./symbol_params_many.md) - すべてのシンボルパラメータを一度に取得
