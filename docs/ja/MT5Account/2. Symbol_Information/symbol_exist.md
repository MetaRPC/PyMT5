# シンボルが存在するか確認する

> **Request:** 指定した名前のシンボルが取引プラットフォームに存在するか確認します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_exist(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolExist` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** シンボルが存在するか、そして標準かカスタムかを確認します。
* **なぜ必要か。** 取引やデータ照会の前にシンボル名を検証します。
* **いつ使うか。** 取引やシンボルデータの購読の前に使用します。

---

## 🎯 目的

シンボルを検証するために使用します:

* シンボルがプラットフォームに存在するか確認
* 標準シンボルとカスタムシンボルを識別
* ユーザー入力を検証
* 存在しないシンボルを照会する際のエラーを防止
* 取引前の検証

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**リクエストメッセージ:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 入力

| パラメータ    | タイプ                  | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | 確認するシンボル名                                      |
| `deadline`    | `datetime` (optional)   | gRPC呼び出しの期限 (UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント               |

---

## ⬆️ 出力 - `SymbolExistData`

| フィールド  | タイプ | Python型    | 説明                                             |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | シンボルが存在すれば True                        |
| `is_custom` | `bool` | `bool`      | シンボルがカスタム (標準でない) なら True        |

---

## 🧩 メモとヒント

* **自動再接続:** 一時的なgRPCエラーに対する保護が組み込まれています。
* **大文字と小文字を区別:** シンボル名は大文字と小文字を区別します。

---

## 🔗 使用例

### 1) シンボルが存在するか確認

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD は存在します ({symbol_type})")
    else:
        print("[ERROR] EURUSD は存在しません")
```

### 2) 取引前にシンボルを検証

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """取引前にシンボルが存在するか検証する"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] シンボル {symbol} は存在しません")
        return False

    print(f"[OK] シンボル {symbol} を検証しました")
    return True

# 使用方法:
if await validate_symbol(account, "EURUSD"):
    # 取引を発注
    pass
```

### 3) 複数のシンボルを確認

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """どのシンボルが存在するか確認する"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # 結果を表示
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'存在します' if exists else '見つかりません'}")

    return results

# 使用方法:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) 有効なシンボルをフィルタリング

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """存在しないシンボルを除外する"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(symbols)} 個中 {len(valid_symbols)} 個のシンボルが有効です")
    return valid_symbols

# 使用方法:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) カスタムシンボルを識別

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """シンボルタイプを取得する (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# 使用方法:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD のタイプ: {symbol_type}")
```

---

## 一般的なパターン

### 迅速な存在確認

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """シンボルが存在するか迅速に確認する"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 関連項目

* [symbols_total](./symbols_total.md) - シンボルの総数を取得
* [symbol_name](./symbol_name.md) - インデックスからシンボル名を取得
* [symbol_select](./symbol_select.md) - Market Watchへのシンボルの追加/削除
