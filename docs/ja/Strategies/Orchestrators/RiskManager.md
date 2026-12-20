# Risk Manager Orchestrator

> リアルタイムの口座ガーディアン: 口座の健全性を監視し、いずれかのリスク制限が破られた瞬間に **すべてをクローズ** します — ドローダウン、日次損失、証拠金維持率、ポジション数のいずれか。

!!! warning "実演のみ — 本番環境向けではない"
    このオーケストレーターは戦略のアイデアと、その背後にある API 呼び出しを示します。実際のデプロイには、包括的なリスク管理、エラー処理、ログ記録、監視、広範なテストが必要です。**デモ口座** でのみ実行してください。

→ ソース: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## 何をするか

開始時の残高を記録し、その後 **すべての** オープンポジションをリアルタイムで監視します。設定したしきい値のいずれかを超えると、暴走するドローダウン、マージンコール、過剰レバレッジから口座を守るため、すべてのポジションを一度にクローズします。他のオーケストレーターと異なり、1 つの戦略を管理するのではなく、口座全体の視点を取ります。

## 仕組み

1. デモ用に 2 つのテストポジション（BUY + SELL、`0.01` lot）をオープン。
2. 初期の口座残高を記録。
3. `stream_position_profits()` を通してすべてのポジションの P&L をストリーミング。
4. 約 10 秒ごとに出力: 現在のドローダウン、日次 P&L %、証拠金維持率、オープンポジション数、合計 P&L。
5. **自動保護** — いずれかの制限が破られるとすべてのポジションをクローズ:
   - ドローダウン > `max_drawdown_percent`;
   - 日次損失 > `max_daily_loss_percent`;
   - 証拠金維持率 < `min_margin_level`;
   - オープンポジション > `max_positions`。
6. すべての違反とクローズをログ記録し、その後に最終リスクレポートを出力。テストポジションは終了時にクリーンアップされる。

## パラメーター

コンストラクターは `service` と任意の `RiskLimits` を取ります:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` のフィールド:

| フィールド | 型 | デフォルト | 意味 |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Equity が開始残高からこれだけ下落したらすべてクローズ。 |
| `max_daily_loss_percent` | `float` | `5.0` | 今日の損失がこれを超えたらすべてクローズ。 |
| `min_margin_level` | `float` | `150.0` | 証拠金維持率がこれ（%）を下回ったらすべてクローズ。 |
| `max_positions` | `int` | `10` | オープンポジションがこれを超えたらすべてクローズ。 |
| `max_risk_per_trade_percent` | `float` | `2.0` | 将来のトレードごとのサイジング用に予約。 |

`await start(duration_minutes=3.0)` がモニターを実行します。（メニュー項目はモジュールの `run_risk_manager_example()` wrapper を呼び出します。）

## シナリオ例

- **ドローダウン:** 開始 $10,000、上限 10%。Equity → $8,900（−11%）→ 3 ポジションすべてをクローズ。
- **日次損失:** 上限 5%（$500）。今日 −$550（−5.5%）→ すべてクローズ。
- **マージンコール防止:** 証拠金維持率 140% < 150% → 証拠金を解放するためクローズ。
- **ポジション制限:** オープン 12 > 10 → すべてクローズ。

## 実行する

```bash
cd examples
python main.py risk          # または: riskmanager、またはメニュー項目 [14]
```

## 最小限の使い方

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits はオーケストレーターモジュール（14_risk_manager.py）にあります

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # より余裕を持たせる
        max_daily_loss_percent=3.0,  # より厳格な日次上限
        min_margin_level=200.0,      # より高い証拠金バッファ
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用する API メソッド

- **MT5Service:** `stream_position_profits()`（中核）、`get_opened_orders()`、`get_account_summary()`、`close_order()`（違反時の一括クローズ、`OrderCloseRequest` 経由）。
- **MT5Sugar:** `buy_market()` / `sell_market()` — テストポジションをオープンするデモヘルパーでのみ使用（オーケストレーター自体は `service` のみを取る）。

## 注意

- これは口座全体の保護です — 自分がオープンしたものだけでなく、**すべての** オープンポジションに作用する（自分のテストトレードのデモクリーンアップを除く）。
- しきい値はストリームの更新ごとにチェックされるため、違反はほぼ即座のクローズをトリガーする。
- 独自のランナーで他のオーケストレーターと組み合わせて、セーフティネットを追加できる。

## 関連項目

- [Strategies — マスター概要](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
