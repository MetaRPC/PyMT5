# 合計の含み利益を取得 (`get_total_profit`)

> **Sugar メソッド:** 開いているすべてのポジションの未実現損益の合計を返します。

**API 情報:**

* **メソッド:** `sugar.get_total_profit()`
* **戻り値:** 含み P&L の合計（float）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_total_profit(self) -> float
```

---

## 🔽 入力パラメータ

なし

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `float` | 口座通貨建ての含み損益の合計（正 = 利益、負 = 損失） |

---

## 🏛️ 基本事項

**機能:**

- 開いているすべてのポジションの損益を合計します
- 未実現 P&L の合計を返します
- ポジションがなければ 0.0 を返します
- 口座通貨（USD、EUR など）で計算されます

**主な動作:**

- 開いているすべてのポジションを含みます
- 正 = 合計利益
- 負 = 合計損失
- ポジションがなければ 0.0 を返します（None ではありません）
- 含み（未実現）P&L のみ

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_total_profit()
    ↓ 呼び出し
MT5Service.get_opened_orders(sort_mode=0)
    ↓ すべての pos.profit の値を合計
    ↓ 合計を返す
```

**呼び出しチェーン:**

1. Sugar は Service.get_opened_orders() を呼び出します
2. Sugar は position_infos を反復処理します
3. 各ポジションの pos.profit を合計します
4. 合計を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用するタイミング

**`get_total_profit()` を使う場面:**

- 口座全体のパフォーマンスを監視する
- リスク管理（損失が大きすぎたら全クローズ）
- 日々の損益追跡
- 口座全体の P&L 上限

**使わない場面:**

- 特定のシンボルの利益が必要（`get_profit_by_symbol()` を使用）
- 実現利益が必要（履歴メソッドを使用）
- 含み利益のプロパティが必要（`get_floating_profit()` を使用）

---

## 🔗 例

### 例 1: 基本的な P&L の確認

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 合計利益を取得
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"合計利益: ${total:.2f}")
    elif total < 0:
        print(f"合計損失: ${abs(total):.2f}")
    else:
        print("建値、またはポジションなし")
```

### 例 2: すべてのポジションの Stop Loss

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # 損失が $100 を超えたら全クローズ

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"現在の P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"最大損失に達しました (${total_profit:.2f})。すべてのポジションをクローズします")
            closed = await sugar.close_all_positions()
            print(f"{closed} 件のポジションをクローズしました")
            break

        await asyncio.sleep(5)
```

### 例 3: 利益目標

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 複数のポジションをオープン
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"合計利益 ${target_profit} を監視します...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"目標に到達: ${total:.2f}")

            # すべてクローズして利益を確定
            await sugar.close_all_positions()
            break

        print(f"現在: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## よくある落とし穴

**落とし穴 1: floating_profit プロパティと混同する**
```python
# どちらも同じことをしますが、構文が異なります
total1 = await sugar.get_total_profit()      # メソッド
total2 = await sugar.get_floating_profit()   # これもメソッド（Account_Properties）

# Account_Properties グループの get_floating_profit() を使用します
```

**落とし穴 2: 0 ではなく None を期待する**
```python
# ポジションがなければ None ではなく 0.0 を返します
profit = await sugar.get_total_profit()

if profit:  # 0.0 は falsy だが有効
    print("損益があります")
```

**解決策:** 明示的に比較します
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("P&L なし、またはポジションなし")
```

**落とし穴 3: 実現利益に使用する**
```python
# エラー: get_total_profit() は開いているポジションのみを表示します
# クローズ済みのポジションの利益は含まれません
profit = await sugar.get_total_profit()
# これは含み（未実現）利益のみです
```

**解決策:** 実現利益には履歴メソッドを使用します
```python
# 含み利益（開いているポジション）
floating = await sugar.get_total_profit()

# 実現利益（本日クローズ済み）
# realized = await sugar.get_profit_today()

print(f"含み: ${floating:.2f}")
# print(f"実現: ${realized:.2f}")
```

---

## プロのヒント

**ヒント 1: 利益の割合を計算する**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"含み P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**ヒント 2: 使用証拠金と比較する**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"証拠金に対するリターン: {return_on_margin:+.2f}%")
```

**ヒント 3: 利益の変化を記録する**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # 変化が $1 以上なら記録
            print(f"P&L が変化: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 関連項目

- [get_profit_by_symbol](get_profit_by_symbol.md) - 特定のシンボルの利益
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - get_total_profit と同じ
- [get_open_positions](get_open_positions.md) - すべてのポジションを取得
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - すべてクローズ
