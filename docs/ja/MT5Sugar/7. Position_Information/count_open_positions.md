# 開いているポジション数をカウント (`count_open_positions`)

> **Sugar メソッド:** 開いているポジション数を返します（必要に応じて symbol で絞り込めます）。

**API 情報:**

* **メソッド:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **戻り値:** ポジション数（整数）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | いいえ | `None` | symbol で絞り込み（None = すべてをカウント） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `int` | 開いているポジション数（なければ 0） |

---

## 🏛️ 基本事項

**機能:**

- 開いているポジションをカウントします
- 必要に応じて symbol で絞り込みます
- 整数のカウントを返します
- ポジションがなければ 0 を返します

**主な動作:**

- symbol なし: すべてのポジションをカウントします
- symbol あり: そのシンボルのみをカウントします
- symbol の照合は大文字小文字を区別します
- 常に整数を返します（None は返しません）

---

## ⚡ 内部の仕組み

```
MT5Sugar.count_open_positions()
    ↓ 呼び出し
MT5Service.get_opened_orders(sort_mode=0)
    ↓ len(position_infos) をカウント
    ↓ または sum(1 for pos if pos.symbol == symbol)
    ↓ カウントを返す
```

**呼び出しチェーン:**

1. Sugar は Service.get_opened_orders() を呼び出します
2. symbol なしの場合: len(position_infos) を返します
3. symbol が指定された場合: 一致するポジションをカウントします
4. 整数のカウントを返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用するタイミング

**`count_open_positions()` を使う場面:**

- ポジション数が必要
- 最大ポジション数を制限する
- ポジション数を監視する
- 統計やレポート作成

**使わない場面:**

- 存在のみを確認する（`has_open_position()` を使用）
- ポジションの詳細が必要（`get_open_positions()` を使用）
- 特定のポジションが必要（`get_position_by_ticket()` を使用）

---

## 🔗 例

### 例 1: 基本的なポジション数のカウント

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # すべてのポジションをカウント
    total = await sugar.count_open_positions()
    print(f"開いているポジションの合計: {total}")

    # symbol ごとにカウント
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### 例 2: 最大ポジション数を制限する

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # オープン前に確認
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"ポジション #{ticket} をオープン ({current_count + 1}/{max_positions})")
    else:
        print(f"最大ポジション数に達しました ({max_positions})")
```

### 例 3: シンボルごとの上限

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD のポジションをカウント
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol} ポジションをオープン ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"{symbol} の最大ポジション数に達しました")
```

---

## よくある落とし穴

**落とし穴 1: symbol の大文字小文字を区別する**
```python
# エラー: symbol の大文字小文字は重要です
count = await sugar.count_open_positions("eurusd")
# ポジションが "EURUSD" の場合は 0 を返します
```

**解決策:** 大文字のシンボルを使用します
```python
count = await sugar.count_open_positions("EURUSD")
```

**落とし穴 2: 0 ではなく None を期待する**
```python
# count_open_positions は None ではなく 0 を返します
count = await sugar.count_open_positions()

if count:  # これは機能します（0 は falsy）
    print("ポジションがあります")
```

**解決策:** 明示的に比較するか、真偽値を使用します
```python
# どちらも機能します
if count > 0:
    print("ポジションがあります")

if count:
    print("ポジションがあります")
```

**落とし穴 3: カウントをキャッシュしない**
```python
# 非効率: ループ内で繰り返しカウントする
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # 毎回すべてのポジションを取得します
        pass
```

**解決策:** 複数回確認する場合はカウントをキャッシュします
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # キャッシュした値を使用
        pass
```

---

## プロのヒント

**ヒント 1: ポジションの空き容量を確認する**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """あと何件ポジションを開けるかを取得します。"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# 使用例
remaining = await get_remaining_capacity(sugar)
print(f"あと {remaining} 件のポジションを開けます")
```

**ヒント 2: シンボル分布の分析**
```python
# シンボル間のポジション分布を分析
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} 件のポジション")
```

**ヒント 3: カウントが目標に達するまで待つ**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """ポジション数が期待値に達するまで待ちます。"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current} 件のポジションに達しました")
            break

        print(f"待機中... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 関連項目

- [has_open_position](has_open_position.md) - ポジションが存在するか確認
- [get_open_positions](get_open_positions.md) - すべてのポジションを取得
- [get_positions_by_symbol](get_positions_by_symbol.md) - シンボルのポジションを取得
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - すべてクローズ
