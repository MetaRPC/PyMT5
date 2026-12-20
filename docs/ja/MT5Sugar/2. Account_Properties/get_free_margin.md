# 余剰証拠金を取得する (`get_free_margin`)

> **Sugar メソッド:** 新しいポジションに利用できる証拠金を1行で返します。

**API 情報:**

* **メソッド:** `sugar.get_free_margin()`
* **戻り値:** 余剰証拠金（`float`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| *なし* | - | パラメータは不要 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `free_margin` | `float` | 取引に利用可能な証拠金 |

---

## 🏛️ 基本事項

* **概要:** equity から使用証拠金を引いた、新しいポジションを開くために利用できる資金です。
* **必要な理由:** 取引を開く前に十分な証拠金があることを検証します。
* **計算式:** 余剰証拠金 = Equity - 使用証拠金

---

## ⚡ 内部動作

```
MT5Sugar.get_free_margin()
    ↓ 呼び出し
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ 呼び出し
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 ターミナル
```

**処理の流れ:**

1. **Sugar レイヤー:** ACCOUNT_MARGIN_FREE 定数を指定してサービスを呼び出します
2. **Service レイヤー:** account から特定のプロパティをリクエストします
3. **Account レイヤー:** プロパティ enum を指定した gRPC 呼び出し
4. **結果:** MT5 が計算した利用可能な証拠金

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 使用するタイミング

**取引前** - 新しいポジションを開く前に必ず確認する

**ポジションサイジング** - 安全な最大ボリュームを計算する

**リスク管理** - 十分な証拠金のバッファを確保する

**複数の注文** - 予定している取引の証拠金を検証する

**失敗の防止** - 「資金不足」エラーを回避する

---

## 🔗 使用例

### 1) ポジションを開く前に確認する

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("取引に十分な証拠金がありません")
    return

# 続行して安全
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) 最大ポジションサイズを計算する

```python
free_margin = await sugar.get_free_margin()
# 1 lot に約1000の証拠金が必要と仮定
max_lots = free_margin / 1000

print(f"余剰証拠金:  ${free_margin:.2f}")
print(f"最大ロット数:     {max_lots:.2f}")

# より良い方法: calculate_position_size() を使用する
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) 証拠金の健全性を監視する

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"使用証拠金:  ${margin:.2f}")
print(f"余剰証拠金:  ${free_margin:.2f}")
print(f"証拠金維持率: {margin_level:.0f}%")

if free_margin < 500:
    print("警告: 余剰証拠金が少ないです！")
```

---

## 関連メソッド

**証拠金関連のメソッド:**

* `get_margin()` - 現在使用中の証拠金
* `get_equity()` - 口座全体の価値
* `get_margin_level()` - 証拠金維持率（%）
* `calculate_required_margin()` - 予定している取引の証拠金を計算
* `can_open_position()` - 取引が可能かを検証

**証拠金チェックのパターン:**
```python
# 手動チェック
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # 取引して安全
    pass

# またはヘルパーを使用
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## よくある落とし穴

### 1) 取引前に証拠金を確認しない

```python
# 誤り - 証拠金を確認せずに取引
ticket = await sugar.buy_market("EURUSD", 1.0)  # 失敗する可能性があります！

# 正しい - まず余剰証拠金を検証する
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # おおまかな見積もり
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) 古い証拠金の値を使用する

```python
# 誤り - 一度確認して再利用する
free_margin = await sugar.get_free_margin()
# ... 後で ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # 証拠金が変わっている可能性があります！

# 正しい - 各取引の前に確認する
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## プロのヒント

1. **常に確認する** - 余剰証拠金を検証せずに取引しないでください

2. **calculate_required_margin() を使用する** - おおまかな見積もりより正確です

3. **バッファを確保する** - 余剰証拠金を100%使わないでください（20～30%の安全余裕を残す）

4. **証拠金は変化する** - 余剰証拠金は価格の tick ごとに更新されます

5. **can_open_position() を使用する** - 証拠金チェックと他の検証を組み合わせます

---

## 📚 関連項目

- [get_margin](get_margin.md) - 使用証拠金を取得する
- [get_margin_level](get_margin_level.md) - 証拠金維持率を取得する
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - 取引に必要な証拠金を計算する
