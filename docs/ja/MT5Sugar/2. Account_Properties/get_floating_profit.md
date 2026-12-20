# 変動損益を取得する (`get_floating_profit`)

> **Sugar メソッド:** すべてのオープンポジションの未実現 P/L の合計を返します。

**API 情報:**

* **メソッド:** `sugar.get_floating_profit()`
* **戻り値:** 変動損益（`float`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| *なし* | - | パラメータは不要 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `profit` | `float` | 変動利益（正）または損失（負）の合計 |

---

## 🏛️ 基本事項

* **概要:** すべてのオープンポジションの未実現損益の合計です。
* **必要な理由:** ポジションを決済せずにリアルタイムのパフォーマンスを追跡します。
* **計算式:** 変動 P/L = Equity - 残高

---

## ⚡ 内部動作

```
MT5Sugar.get_floating_profit()
    ↓ 呼び出し
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ 呼び出し
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 ターミナル
```

**処理の流れ:**

1. **Sugar レイヤー:** ACCOUNT_PROFIT 定数を指定してサービスを呼び出します
2. **Service レイヤー:** account から profit プロパティをリクエストします
3. **Account レイヤー:** ターミナルへの gRPC 呼び出し
4. **結果:** すべてのオープンポジションの P/L の合計で、tick ごとに更新されます

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 使用するタイミング

**パフォーマンス追跡** - 決済せずに利益を監視する

**リスク管理** - 損失が限度を超えていないか確認する

**利益確定の判断** - 利益の出ているポジションを決済するタイミングを決める

**ストップロスの監視** - 損失が許容範囲内かを追跡する

**ダッシュボード表示** - リアルタイムの口座 P/L を表示する

---

## 🔗 使用例

### 1) 基本的な変動 P/L の確認

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"利益: +${profit:.2f}")
else:
    print(f"損失: ${profit:.2f}")

# 出力: 利益: +$125.50
```

---

### 2) 残高に対するパフォーマンスを追跡する

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# 検証: equity は balance + floating_pl と等しいはずです
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"開始残高: ${balance:.2f}")
print(f"変動 P/L:     ${floating_pl:+.2f}")
print(f"現在の Equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"リターン:           {profit_percent:+.2f}%")
```

---

### 3) リスク管理 - 損失限度を超えたら決済する

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"残高:      ${balance:.2f}")
print(f"変動 P/L: ${floating_pl:+.2f}")
print(f"最大損失:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("損失限度を超えました - すべてのポジションを決済します")
    await sugar.close_all_positions()
```

---

## 関連メソッド

**P/L 追跡メソッド:**

* `get_balance()` - 開始資金 + 決済済みの取引
* `get_equity()` - 残高 + 変動 P/L
* `get_total_profit()` - get_floating_profit() のエイリアス
* `get_profit_by_symbol()` - 特定のシンボルの P/L
* `get_profit()` - 期間の履歴利益

**P/L の関係:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# これらは等価です:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## よくある落とし穴

### 1) 変動利益と実現利益の混同

```python
# 誤り - 変動利益は実現されていません
floating_pl = await sugar.get_floating_profit()
print(f"獲得額: ${floating_pl:.2f}")  # まだです！

# 正しい - ポジションを決済したときのみ
balance_before = await sugar.get_balance()
# ... ポジションを決済 ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"実現利益: ${realized_profit:.2f}")
```

### 2) 負の値を処理しない

```python
# 誤り - 利益が常に正だと仮定している
profit = await sugar.get_floating_profit()
print(f"利益: ${profit:.2f}")  # 負だと紛らわしい！

# 正しい - 符号を明示的に表示する
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"利益: +${profit:.2f}")
else:
    print(f"損失: ${profit:.2f}")
```

---

## プロのヒント

1. **リアルタイムで更新** - 変動 P/L は価格の tick ごとに変化します

2. **決済するまで未実現** - 変動利益は決済前に消えることがあります

3. **監視に使用する** - 追跡はしますが、判断の拠り所にはしないでください

4. **Equity の計算式** - Equity = 残高 + 変動 P/L（常に）

5. **シンボル別の追跡** - 個別のシンボルには `get_profit_by_symbol()` を使用します

---

## 📚 関連項目

- [get_equity](get_equity.md) - equity を取得する（残高 + 変動 P/L）
- [get_balance](get_balance.md) - 現在の口座残高を取得する
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - 特定のシンボルの利益を取得する
