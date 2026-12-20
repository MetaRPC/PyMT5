# Position Scaler Orchestrator

> 既定の価格レベルで既存ポジションにボリュームを追加します — 勝ちトレードへの **ピラミッディング** か、負けトレードへの **ナンピン** のいずれか — 同時にハードな合計ボリューム上限を尊重します。

!!! warning "実演のみ — 本番環境向けではない"
    このオーケストレーターは戦略のアイデアと、その背後にある API 呼び出しを示します。実際のデプロイには、適切なポジションサイジング、slippage 制御、ログ記録、監視、広範なテストが必要です。**デモ口座** でのみ実行してください。

→ ソース: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## 何をするか

単一のベースポジションを段階的にスケールします。価格が次の設定レベルに達するたびに、ボリュームのスライスを追加し、そのレベルが発火したことを記録します（同じレベルで二重に積むことは決してありません）。合計エクスポージャーは常に `max_total_volume` にクランプされます。

## 仕組み

1. ベースポジションを選ぶ（渡されていなければテストポジションをオープン）し、`stream_position_profits()` を通してその P&L をストリーミング。
2. 各更新で、設定された `scale_levels_pips` に対して損益を pips で測定。
3. レベルに達すると、ベースボリュームの `scale_volume_percent` を追加 — 新しい合計が `max_total_volume` 未満にとどまり、証拠金が許す限り。
4. 各レベルは **一度** トリガーする。ライブの進捗バーと定期的なステータスが合計ボリュームとスケール回数を表示。

### 2 つのモード

- **ピラミッディング**（トレンドフォロー）: `+30/+60/+90` pips で **利益の出ている** ポジションに追加。低リスクだが、本物のトレンドが必要。
- **ナンピン**（平均回帰）: `−30/−60/−90` pips で **損失を出している** ポジションに追加。高リスク — 厳格な制限を使う。

## パラメーター

| パラメーター | 型 | デフォルト | 意味 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ストリーミング、気配値、口座サマリー。 |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`、証拠金 & シンボルヘルパー、`close_position`。 |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` または `AVERAGING`。 |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | ボリュームを追加する pip レベル。 |
| `scale_volume_percent` | `float` | `50.0` | レベルごとに追加するベースボリュームのパーセント。 |
| `max_total_volume` | `float` | `0.50` | 合計ボリューム（lots）のハードな上限。 |
| `update_interval_ms` | `int` | `1000` | ポジションストリームの間隔（ms）。 |
| `dry_run` | `bool` | `False` | 実行せずに追加をシミュレート。 |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` がループを実行します。`base_ticket` を省略すると、デモは独自のテストポジションをオープンします。

## シナリオ例（ピラミッディング）

EURUSD を 1.2000 で BUY、ベースボリューム `0.10`、レベル `+30/+60/+90`、レベルごとに 50%（`0.05`）追加、上限 `0.30`:

- 価格 → 1.2030（+30p）→ 0.05 追加 → 合計 0.15
- 価格 → 1.2060（+60p）→ 0.05 追加 → 合計 0.20
- 価格 → 1.2090（+90p）→ 0.05 追加 → 合計 0.25

## 実行する

```bash
cd examples
python main.py scaler        # または: positionscaler、またはメニュー項目 [12]
```

## 最小限の使い方

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType はオーケストレーターモジュール（12_position_scaler.py）にあります

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用する API メソッド

- **MT5Service:** `stream_position_profits()`（中核）、`get_opened_orders()`、`get_symbol_tick()`、`get_account_summary()`。
- **MT5Sugar:** `buy_market()` / `sell_market()`、`calculate_required_margin()`、`get_account_info()`、`get_symbol_info()`、`close_position()`。

## 注意

- 常に `max_total_volume` を尊重し、追加前に余剰証拠金を確認する。
- **ナンピン** は負けトレードに追加する — より高リスクのモード; `max_total_volume` を厳しく保つ。
- デモは 2 つの小さなテストポジションをオープンし、1 つ目をベース、2 つ目をバックアップとして使い、終了時には自分のテストポジション **のみ** をクローズする。

## 関連項目

- [Strategies — マスター概要](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
