# 使用証拠金を取得する (`get_margin`)

> **Sugar メソッド:** 現在使用中の証拠金（ロックされた資金）を1行で返します。

**API 情報:**

* **メソッド:** `sugar.get_margin()`
* **戻り値:** 使用証拠金（`float`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_margin(self) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| *なし* | - | パラメータは不要 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `margin` | `float` | 現在使用中の証拠金 |

---

## 🏛️ 基本事項

* **概要:** すべてのオープンポジションによってロックされている証拠金の合計です。
* **必要な理由:** 新しい取引を開く前に利用可能な証拠金を確認し、証拠金維持率を計算します。
* **計算式:** 現在のオープンポジションを維持するために必要な証拠金の合計です。

---

## ⚡ 内部動作

```
MT5Sugar.get_margin()
    ↓ 呼び出し
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ 呼び出し
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 ターミナル
```

**処理の流れ:**

1. **Sugar レイヤー:** ACCOUNT_MARGIN 定数を指定してサービスを呼び出します
2. **Service レイヤー:** 証拠金の property_id を指定して account を呼び出します
3. **Account レイヤー:** 特定のプロパティ enum を指定した gRPC 呼び出し
4. **結果:** float としての使用証拠金

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 使用するタイミング

**取引前** - 新しいポジションのための余剰証拠金があるか確認する

**リスク管理** - 口座規模に対する証拠金の使用状況を監視する

**証拠金維持率の計算** - (Equity / Margin) * 100 を計算する

**ポジションサイジング** - 証拠金の上限を超えないようにする

**複数ポジション** - 証拠金の総拘束額を追跡する

---

## 🔗 使用例

### 1) 基本的な使い方

```python
margin = await sugar.get_margin()
print(f"使用証拠金: ${margin:.2f}")
# 出力: 使用証拠金: $500.00
```

---

### 2) 取引前に利用可能な証拠金を確認する

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"使用証拠金:   ${margin:.2f}")
print(f"余剰証拠金:   ${free_margin:.2f}")

if free_margin < 100:
    print("取引に十分な余剰証拠金がありません")
```

---

### 3) 証拠金維持率を計算する

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"証拠金維持率: {margin_level:.2f}%")

    if margin_level < 200:
        print("WARNING: 証拠金維持率が低い")
    elif margin_level < 100:
        print("DANGER: ストップアウトのリスク！")
else:
    print("オープンポジションはありません")
```

---

## 関連メソッド

**証拠金関連のメソッド:**

* `get_free_margin()` - 取引に利用可能な証拠金
* `get_margin_level()` - 証拠金維持率（%）
* `get_equity()` - 現在の口座価値
* `calculate_required_margin()` - 予定している取引の証拠金を計算
* `get_account_info()` - 証拠金を含むすべての口座データ

**証拠金の計算:**

```python
# 手動計算
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# または専用メソッドを使用
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## よくある落とし穴

### 1) 証拠金と残高の混同

```python
# 誤り - 証拠金は残高ではありません
margin = await sugar.get_margin()
print(f"保有額: ${margin:.2f}")  # これはロックされていて、利用できません！

# 正しい - 残高または equity を使用
balance = await sugar.get_balance()
print(f"残高: ${balance:.2f}")
```

### 2) 取引前に証拠金を確認しない

```python
# 誤り - 証拠金を確認せずに取引を開く
ticket = await sugar.buy_market("EURUSD", 1.0)  # 失敗する可能性があります！

# 正しい - まず余剰証拠金を検証する
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("証拠金が不足しています")
```

---

## プロのヒント

1. **証拠金ゼロ = ポジションなし** - オープンポジションがない場合、証拠金は0です

2. **証拠金はレバレッジで増加** - レバレッジが低いほど、必要な証拠金が増えます

3. **証拠金維持率に注意** - 安全のため証拠金維持率を200%以上に保ちます

4. **get_free_margin() を使用する** - equity - margin の計算より簡単です

5. **取引前に計算する** - 取引を計画するには `calculate_required_margin()` を使用します

---

## 📚 関連項目

- [get_free_margin](get_free_margin.md) - 取引に利用可能な証拠金を取得する
- [get_margin_level](get_margin_level.md) - 証拠金維持率を取得する
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - 取引に必要な証拠金を計算する
