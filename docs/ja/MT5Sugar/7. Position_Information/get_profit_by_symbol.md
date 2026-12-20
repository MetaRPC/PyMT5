# シンボル別に利益を取得 (`get_profit_by_symbol`)

> **Sugar メソッド:** 特定のシンボルの未実現損益の合計を返します。

**API 情報:**

* **メソッド:** `sugar.get_profit_by_symbol(symbol)`
* **戻り値:** シンボルの含み P&L の合計（float）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | はい | - | 取引シンボル（例: "EURUSD"） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `float` | シンボルの含み P&L の合計（口座通貨建て。正 = 利益、負 = 損失） |

---

## 🏛️ 基本事項

**機能:**

- 指定したシンボルのすべてのポジションの損益を合計します
- そのシンボルの未実現 P&L の合計を返します
- シンボルのポジションがなければ 0.0 を返します
- 口座通貨で計算されます

**主な動作:**

- symbol の照合は大文字小文字を区別します
- BUY と SELL の両方のポジションを含みます
- 一致するポジションがなければ 0.0 を返します
- 含み（未実現）P&L のみ

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_profit_by_symbol()
    ↓ 呼び出し
MT5Service.get_opened_orders(sort_mode=0)
    ↓ symbol で絞り込み
    ↓ pos.symbol == symbol の pos.profit を合計
    ↓ 合計を返す
```

**呼び出しチェーン:**

1. Sugar は Service.get_opened_orders() を呼び出します
2. Sugar は position_infos をシンボルで絞り込みます
3. 一致するポジションの pos.profit を合計します
4. 合計を返します（一致がなければ 0.0）

**関連ファイル:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用するタイミング

**`get_profit_by_symbol()` を使う場面:**

- シンボル固有のパフォーマンスを監視する
- シンボルベースのリスク管理
- シンボル間の収益性を比較する
- シンボルに焦点を当てた戦略

**使わない場面:**

- すべてのシンボルの合計利益が必要（`get_total_profit()` を使用）
- 特定のポジションの利益が必要（position.profit を使用）
- 実現利益が必要（履歴メソッドを使用）

---

## 🔗 例

### 例 1: 基本的なシンボルの P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD の利益を取得
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD の利益: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD の損失: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD は建値、またはポジションなし")
```

### 例 2: シンボルのパフォーマンスを比較する

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("シンボルのパフォーマンス:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "利益" if profit > 0 else "損失"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: ポジションなし")
```

### 例 3: シンボル固有の Stop Loss

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # EURUSD の損失が $50 を超えたらクローズ

    # EURUSD ポジションをオープン
    await sugar.buy_market(symbol, volume=0.1)

    print(f"{symbol} を最大損失 ${max_loss} まで監視します...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} の P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"最大損失に達しました。すべての {symbol} ポジションをクローズします")

            # シンボルのすべてのポジションをクローズ
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} 件の {symbol} ポジションをクローズしました")
            break

        await asyncio.sleep(5)
```

---

## よくある落とし穴

**落とし穴 1: symbol の大文字小文字を区別する**
```python
# エラー: symbol の大文字小文字は重要です
profit = await sugar.get_profit_by_symbol("eurusd")
# ポジションが "EURUSD" の場合は 0.0 を返します
```

**解決策:** 大文字のシンボルを使用します
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**落とし穴 2: 0 ではなく None を期待する**
```python
# ポジションがなければ None ではなく 0.0 を返します
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 は falsy
    print("損益があります")
```

**解決策:** 明示的に比較します
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD の P&L: ${profit:.2f}")
else:
    print("EURUSD はフラット、またはポジションなし")
```

**落とし穴 3: ポジションが存在するか確認しない**
```python
# ポジションのないシンボルの利益を取得
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 0.0 を返すため、以下を区別できません:
# 1. ポジションなし
# 2. 建値のポジション
```

**解決策:** 先にポジション数を確認します
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} 件のポジション: ${profit:.2f}")
else:
    print("XAUUSD のポジションはありません")
```

---

## プロのヒント

**ヒント 1: 最良/最悪のパフォーマンスのシンボルを見つける**
```python
# 取引しているすべてのシンボルを取得
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# 最良のパフォーマンスを見つける
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"最良: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"最悪: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**ヒント 2: P&L を含むシンボルのエクスポージャー**
```python
async def symbol_exposure(sugar, symbol):
    """シンボルの完全なエクスポージャー情報を取得します。"""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# 使用例
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} 件, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**ヒント 3: 収益が出ていなければシンボルをクローズする**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """損失がしきい値を超えたシンボルのポジションをクローズします。"""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} 件の {symbol} ポジションをクローズ（損失: ${profit:.2f}）")
```

---

## 📚 関連項目

- [get_total_profit](get_total_profit.md) - すべてのシンボルの合計利益
- [get_positions_by_symbol](get_positions_by_symbol.md) - シンボルのポジションを取得
- [count_open_positions](count_open_positions.md) - シンボルでカウント
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - シンボルのすべてをクローズ
