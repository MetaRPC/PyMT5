# Risk Manager 오케스트레이터

> 실시간 계좌 수호자: 계좌 건전성을 관찰하고 리스크 한도가 위반되는 순간 — drawdown, 일일 손실, 증거금 유지율 또는 포지션 수 — **모든 것을 청산**합니다.

!!! warning "시연 전용 — 프로덕션용 아님"
    이 오케스트레이터는 전략 아이디어와 그 뒤에 있는 API 호출을 보여줍니다. 실제 배포에는 종합적인 리스크 관리, error 처리, 로깅, 모니터링, 광범위한 테스트가 필요합니다. **데모 계좌**에서만 실행하세요.

→ 소스: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## 하는 일

시작 잔고를 포착한 다음 **모든** 열린 포지션을 실시간으로 모니터링합니다. 설정된 임계값이 넘어가면 모든 포지션을 한 번에 청산하여 통제 불능 drawdown, margin call, 과도한 레버리지로부터 계좌를 보호합니다. 다른 오케스트레이터와 달리, 하나의 전략을 관리하기보다 계좌 전체 관점을 취합니다.

## 작동 방식

1. 데모를 위해 2개의 테스트 포지션을 엽니다(BUY + SELL, `0.01` lot).
2. 초기 계좌 잔고를 기록합니다.
3. `stream_position_profits()`를 통해 모든 포지션의 P&L을 스트리밍합니다.
4. 약 10초마다 다음을 출력합니다: 현재 drawdown, 일일 P&L %, 증거금 유지율, 열린 포지션 수, 총 P&L.
5. **자동 보호** — 한도 중 하나라도 위반되면 모든 포지션을 청산:
   - drawdown > `max_drawdown_percent`;
   - 일일 손실 > `max_daily_loss_percent`;
   - 증거금 유지율 < `min_margin_level`;
   - 열린 포지션 > `max_positions`.
6. 모든 위반과 청산을 로깅한 다음 최종 리스크 보고서를 출력합니다. 테스트 포지션은 종료 시 정리됩니다.

## 파라미터

생성자는 `service`와 선택적 `RiskLimits`를 받습니다:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` 필드:

| 필드 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | equity가 시작 잔고에서 이만큼 하락하면 전체 청산. |
| `max_daily_loss_percent` | `float` | `5.0` | 오늘의 손실이 이를 초과하면 전체 청산. |
| `min_margin_level` | `float` | `150.0` | 증거금 유지율이 이 아래로 떨어지면 전체 청산(%). |
| `max_positions` | `int` | `10` | 열린 포지션이 이를 초과하면 전체 청산. |
| `max_risk_per_trade_percent` | `float` | `2.0` | 향후 거래별 사이징을 위해 예약됨. |

`await start(duration_minutes=3.0)`이 모니터를 실행합니다. (메뉴 항목은 모듈의 `run_risk_manager_example()` wrapper를 호출합니다.)

## 예시 시나리오

- **Drawdown:** 시작 $10,000, 상한 10%. Equity → $8,900 (−11%) → 3개 포지션 모두 청산.
- **일일 손실:** 상한 5%($500). 오늘 −$550 (−5.5%) → 전체 청산.
- **Margin call 방지:** 증거금 유지율 140% < 150% → 증거금 확보를 위해 청산.
- **포지션 한도:** 12개 열림 > 10 → 전체 청산.

## 실행

```bash
cd examples
python main.py risk          # 또는: riskmanager, 또는 메뉴 항목 [14]
```

## 최소 사용법

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits는 오케스트레이터 모듈(14_risk_manager.py)에 있음

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # 더 많은 여유
        max_daily_loss_percent=3.0,  # 더 엄격한 일일 상한
        min_margin_level=200.0,      # 더 높은 증거금 버퍼
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 사용된 API 메서드

- **MT5Service:** `stream_position_profits()`(핵심), `get_opened_orders()`, `get_account_summary()`, `close_order()`(위반 시 `OrderCloseRequest`를 통한 일괄 청산).
- **MT5Sugar:** `buy_market()` / `sell_market()` — 테스트 포지션을 여는 데모 헬퍼에서만 사용됨(오케스트레이터 자체는 `service`만 받음).

## 참고

- 이것은 계좌 전체 보호입니다 — 자신이 연 것뿐만 아니라 **모든** 열린 포지션에 작용합니다(자체 테스트 거래의 데모 정리는 예외).
- 임계값은 매 스트림 업데이트마다 확인되므로, 위반은 거의 즉각적인 청산을 트리거합니다.
- 안전망을 추가하기 위해 자신의 실행기에서 다른 오케스트레이터와 함께 사용하세요.

## 함께 보기

- [전략 — 마스터 개요](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
