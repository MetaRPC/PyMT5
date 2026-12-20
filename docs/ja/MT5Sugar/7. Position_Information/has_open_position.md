# ポジションが存在するか確認 (`has_open_position`)

> **Sugar メソッド:** 開いているポジションがあるかどうかを素早く確認します（必要に応じて symbol で絞り込めます）。

**API 情報:**

* **メソッド:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **戻り値:** ポジションが存在する場合は `True`、それ以外は `False`
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | いいえ | `None` | symbol で絞り込み（None = 任意のシンボルを確認） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `bool` | ポジションが存在する場合（フィルタに一致）は `True`、それ以外は `False` |

---

## 🏛️ 基本事項

**機能:**

- 開いているポジションがあるかどうかを確認します
- 必要に応じて symbol で絞り込みます
- ブール値（True/False）を返します
- 完全な詳細を取得せずに効率的に確認します

**主な動作:**

- symbol なし: 任意の開いているポジションを確認します
- symbol あり: そのシンボルのポジションのみを確認します
- symbol の照合は大文字小文字を区別します
- ポジションがなければ False を返します

---

## ⚡ 内部の仕組み

```
MT5Sugar.has_open_position()
    ↓ 呼び出し
MT5Service.get_opened_orders(sort_mode=0)
    ↓ len(position_infos) > 0 を確認
    ↓ または any(pos.symbol == symbol)
    ↓ ブール値を返す
```

**呼び出しチェーン:**

1. Sugar は Service.get_opened_orders() を呼び出します
2. symbol なしの場合: position_infos の長さが 0 より大きいか確認します
3. symbol が指定された場合: symbol に一致するポジションがあるか確認します
4. 見つかれば True、それ以外は False を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用するタイミング

**`has_open_position()` を使う場面:**

- 操作前の素早い存在確認
- アクション前にポジションがないことを検証する
- ポジションに基づく条件分岐
- 事前チェック

**使わない場面:**

- ポジション数が必要（`count_open_positions()` を使用）
- ポジションの詳細が必要（`get_open_positions()` を使用）
- 特定のポジションが必要（`get_position_by_ticket()` を使用）

---

## 🔗 例

### 例 1: オープン前に確認する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ポジションがない場合のみオープン
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"ポジション #{ticket} をオープンしました")
    else:
        print("すでに開いているポジションがあるため、スキップします")
```

### 例 2: シンボル固有の確認

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 特定のシンボルを確認
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD ポジション: {'あり' if has_eurusd else 'なし'}")
    print(f"GBPUSD ポジション: {'あり' if has_gbpusd else 'なし'}")

    # EURUSD がない場合のみオープン
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### 例 3: すべてクローズされるまで待つ

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # すべてのポジションをクローズ
    await sugar.close_all_positions()

    print("すべてのポジションがクローズされるのを待っています...")

    # ポジションが残っていない状態になるまで待つ
    while await sugar.has_open_position():
        print("まだ開いているポジションがあります...")
        await asyncio.sleep(2)

    print("すべてのポジションがクローズされました")
```

---

## よくある落とし穴

**落とし穴 1: symbol の大文字小文字を区別する**
```python
# エラー: symbol の大文字小文字は重要です
has_pos = await sugar.has_open_position("eurusd")
# ポジションが "EURUSD" の場合は False を返します
```

**解決策:** 大文字のシンボルを使用します
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**落とし穴 2: カウントと混同する**
```python
# has_open_position はカウントではなく bool を返します
if await sugar.has_open_position():
    # 何件ポジションがあるかは分かりません
    pass
```

**解決策:** 数が必要な場合はカウントを使用します
```python
count = await sugar.count_open_positions()
print(f"{count} 件のポジションがあります")
```

**落とし穴 3: await を付けない（async メソッド）**
```python
# エラー: await を忘れる
if sugar.has_open_position():  # await がありません
    pass
```

**解決策:** async メソッドには常に await を付けます
```python
if await sugar.has_open_position():
    pass
```

---

## プロのヒント

**ヒント 1: 素早い事前チェックのパターン**
```python
# よくあるパターン: アクション前に確認
if await sugar.has_open_position("EURUSD"):
    print("すでに EURUSD を取引中です")
else:
    # 新しいポジションを安全にオープンできる
    await sugar.buy_market("EURUSD", volume=0.1)
```

**ヒント 2: 複数シンボルの確認**
```python
# 複数のシンボルを効率的に確認
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: 取引中")
    else:
        print(f"{symbol}: フラット")
```

**ヒント 3: アサーションとして使用する**
```python
# テスト前にポジションがないことを保証
assert not await sugar.has_open_position(), "ポジションがない状態で開始する必要があります"

# テストロジックを実行
ticket = await sugar.buy_market(volume=0.01)

# ポジションがオープンされたことを検証
assert await sugar.has_open_position(), "ポジションが開いているはずです"
```

---

## 📚 関連項目

- [count_open_positions](count_open_positions.md) - ポジション数を取得
- [get_open_positions](get_open_positions.md) - すべてのポジションを取得
- [get_positions_by_symbol](get_positions_by_symbol.md) - シンボルのポジションを取得
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - すべてクローズ
