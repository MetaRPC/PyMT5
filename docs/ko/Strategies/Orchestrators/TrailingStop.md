# Trailing Stop 오케스트레이터

> 지능형 자동 청산이 포함된 자동 trailing 손절 관리. 테스트 포지션을 열고, 실시간으로 관찰하며, 손절을 가격 쪽으로 이동시켜 수익을 확정하고 — 정체되거나 손실 중인 거래는 잘라냅니다.

!!! warning "시연 전용 — 프로덕션용 아님"
    이 오케스트레이터는 전략 아이디어와 그 뒤에 있는 API 호출을 보여줍니다. 실제 배포에는 적절한 포지션 사이징, slippage 제어, 로깅, 모니터링, 광범위한 테스트가 필요합니다. **데모 계좌**에서만 실행하세요.

→ 소스: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## 하는 일

수익이 나는 포지션 뒤로 보호용 손절을 추적하여, 가격이 반전되면 이익을 모두 돌려주는 대신 대부분을 지킬 수 있도록 합니다. 또한 두 가지 안전 탈출을 적용합니다: 하드 손실 상한, 그리고 "제때 효과가 없었던" 타임아웃.

**자신이 연 포지션만**(티켓으로 추적) 관리하므로, 계좌의 나머지 부분은 건드리지 않습니다.

## 작동 방식

1. 2개의 테스트 포지션을 자동으로 엽니다(BUY + SELL, 각각 `0.01` lot).
2. `stream_position_profits()`를 통해 매초 실시간 P&L을 스트리밍합니다.
3. **자동 청산 체크**(매 업데이트마다):
   - 손실이 `max_loss_pips`를 초과 → 즉시 청산;
   - 수익이 `max_wait_minutes` 내에 `activation_profit_pips`에 도달하지 못함 → 청산.
4. **Trailing 활성화**(수익 ≥ `activation_profit_pips`):
   - 손절이 가격 뒤로 `trail_distance_pips`만큼 떨어져 따라가기 시작;
   - 손절은 유리한 방향으로만 이동합니다(결코 느슨해지지 않음).
5. 30초마다 카운트다운 타이머가 포함된 상세 상태를 출력합니다.
6. `duration_minutes` 동안 실행된 후 총 P&L이 포함된 요약을 출력합니다.

## 파라미터

| 파라미터 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 스트리밍, 호가, `modify_order`에 사용되는 타입 facade. |
| `sugar` | `MT5Sugar` | — | 고수준 헬퍼(`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Trailing이 활성화되면 가격과 손절 사이에 유지되는 거리. |
| `activation_profit_pips` | `float` | `30.0` | Trailing이 켜지기 전의 최소 수익. |
| `update_interval_ms` | `int` | `1000` | 포지션 스트림이 보고하는 주기(ms). |
| `symbols` | `list \| None` | `None` | 이 심볼들로 제한(`None` = 전체). |
| `dry_run` | `bool` | `False` | 주문을 수정하지 않고 의도한 동작을 로깅. |
| `max_wait_minutes` | `float` | `2.0` | 이 시간 내에 trailing이 활성화되지 않으면 자동 청산. |
| `max_loss_pips` | `float` | `50.0` | 손실이 이를 초과하면 자동 청산. |
| `managed_tickets` | `list \| None` | `None` | 이 티켓들만 관리(`None` = 모든 포지션). |

`await start(duration_minutes=3.0, cancellation_event=None)`이 루프를 실행합니다.

## 예시 시나리오

EURUSD를 1.2000에 BUY — trail 20 pips, activation 30 pips, max loss 50 pips, max wait 2분.

- **수익:** 가격 → 1.2040 (+40p) trailing 활성화, SL이 1.2020으로 설정됨. 가격 → 1.2060 (+60p), SL → 1.2040. 가격이 1.2038로 반전 → 1.2040의 SL 발동 = **+40 pips 확정**.
- **활성화 없음:** 가격이 2분 동안 ±10p로 진동(+30p에 도달하지 못함) → 본전 근처에서 자동 청산.
- **큰 손실:** 가격이 1.1950으로 하락(−50p) → 손실 상한에서 자동 청산.

## 실행

```bash
cd examples
python main.py trailing      # 또는: trailingstop, 또는 메뉴 항목 [11]
```

## 최소 사용법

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

## 사용된 API 메서드

- **MT5Service:** `stream_position_profits()`(핵심), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## 참고

- 손절을 유리한 방향으로**만** 이동합니다 — 수익을 확정하며, 결코 리스크를 넓히지 않습니다.
- Pip 크기는 심볼별로 산출됩니다: 3/5자리 심볼에서는 1 pip = 10 points.
- 스트리밍(1초)이 지연 시간을 낮게 유지하며, `Ctrl+C`는 취소 이벤트를 통해 우아한 종료를 트리거합니다.
- `dry_run=True`는 계좌를 건드리지 않고 의도한 모든 수정/청산을 로깅합니다 — 로직을 안전하게 관찰하는 데 사용하세요.

## 함께 보기

- [전략 — 마스터 개요](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC 스트리밍](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
