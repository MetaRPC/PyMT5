# Trailing Stop Orchestrator

> インテリジェントな自動クローズを備えた自動 trailing stop-loss 管理。テストポジションをオープンし、リアルタイムで監視し、利益を確定するために stop-loss を価格に近づけます — 同時に、停滞または損失を出すポジションを切り捨てます。

!!! warning "実演のみ — 本番環境向けではない"
    このオーケストレーターは戦略のアイデアと、その背後にある API 呼び出しを示します。実際のデプロイには、適切なポジションサイジング、slippage 制御、ログ記録、監視、広範なテストが必要です。**デモ口座** でのみ実行してください。

→ ソース: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## 何をするか

利益の出ているポジションの後ろに保護的な stop-loss を追従させ、価格が反転したときに、利益をすべて吐き出すのではなく大部分を保持できるようにします。また、2 つの安全な脱出も強制します: ハードな損失上限と、「時間内にうまくいかなかった」タイムアウトです。

**自分がオープンしたポジションのみ**（ticket で追跡）を管理するため、口座の残りには触れません。

## 仕組み

1. 2 つのテストポジションを自動でオープン（BUY + SELL、それぞれ `0.01` lot）。
2. `stream_position_profits()` を通してそれらのライブ P&L を毎秒ストリーミング。
3. **自動クローズチェック**（更新ごと）:
   - 損失が `max_loss_pips` を超える → 即座にクローズ;
   - 利益が `max_wait_minutes` 以内に `activation_profit_pips` に達しない → クローズ。
4. **トレーリングの発動**（利益 ≥ `activation_profit_pips`）:
   - ストップが価格の `trail_distance_pips` 後ろで価格を追従し始める;
   - ストップは有利な方向にのみ移動する（決して緩まない）。
5. 30 秒ごとにカウントダウンタイマー付きの詳細なステータスを出力。
6. `duration_minutes` の間実行し、その後に合計 P&L のサマリーを出力。

## パラメーター

| パラメーター | 型 | デフォルト | 意味 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ストリーミング、気配値、`modify_order` に使う型付き facade。 |
| `sugar` | `MT5Sugar` | — | 高レベルヘルパー（`buy_market`、`close_position`、`get_symbol_info`）。 |
| `trail_distance_pips` | `float` | `20.0` | トレーリングが有効になった後、価格とストップの間に保つ距離。 |
| `activation_profit_pips` | `float` | `30.0` | トレーリングが起動する前の最小利益。 |
| `update_interval_ms` | `int` | `1000` | ポジションストリームが報告する頻度（ms）。 |
| `symbols` | `list \| None` | `None` | これらのシンボルに限定（`None` = すべて）。 |
| `dry_run` | `bool` | `False` | 注文を変更せずに意図したアクションをログ記録。 |
| `max_wait_minutes` | `float` | `2.0` | この時間内にトレーリングが一度も発動しなければ自動クローズ。 |
| `max_loss_pips` | `float` | `50.0` | 損失がこれを超えたら自動クローズ。 |
| `managed_tickets` | `list \| None` | `None` | これらのチケットのみを管理（`None` = すべてのポジション）。 |

`await start(duration_minutes=3.0, cancellation_event=None)` がループを実行します。

## シナリオ例

EURUSD を 1.2000 で BUY — trail 20 pips、activation 30 pips、max loss 50 pips、max wait 2 分。

- **利益が出る場合:** 価格 → 1.2040（+40p）でトレーリングが発動、SL が 1.2020 に設定される。価格 → 1.2060（+60p）、SL → 1.2040。価格が 1.2038 に反転 → SL が 1.2040 でトリガー = **+40 pips 確定**。
- **発動しない場合:** 価格が 2 分間 ±10p で振動（+30p に一度も到達しない）→ ほぼブレークイーブンで自動クローズ。
- **大きな損失:** 価格が 1.1950（−50p）まで下落 → 損失上限で自動クローズ。

## 実行する

```bash
cd examples
python main.py trailing      # または: trailingstop、またはメニュー項目 [11]
```

## 最小限の使い方

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用する API メソッド

- **MT5Service:** `stream_position_profits()`（中核）、`get_opened_orders()`、`modify_order()`、`get_symbol_tick()`。
- **MT5Sugar:** `buy_market()`、`sell_market()`、`close_position()`、`get_symbol_info()`。

## 注意

- ストップを有利な方向に **のみ** 移動 — 利益を確定し、リスクを決して広げない。
- pip サイズはシンボルごとに導出されます: 3/5 桁のシンボルでは 1 pip = 10 points。
- ストリーミング（1 秒）によりレイテンシーを低く保つ; `Ctrl+C` はキャンセルイベント経由で適切なシャットダウンをトリガーする。
- `dry_run=True` は口座に触れずにすべての意図した modify/close をログ記録する — ロジックを安全に観察するために使う。

## 関連項目

- [Strategies — マスター概要](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
