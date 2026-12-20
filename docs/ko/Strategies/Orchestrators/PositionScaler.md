# Position Scaler 오케스트레이터

> 사전 정의된 가격 레벨에서 기존 포지션에 거래량을 추가합니다 — 수익 포지션에 **피라미딩**하거나 손실 포지션에 **물타기**하며 — 하드 총거래량 상한을 준수합니다.

!!! warning "시연 전용 — 프로덕션용 아님"
    이 오케스트레이터는 전략 아이디어와 그 뒤에 있는 API 호출을 보여줍니다. 실제 배포에는 적절한 포지션 사이징, slippage 제어, 로깅, 모니터링, 광범위한 테스트가 필요합니다. **데모 계좌**에서만 실행하세요.

→ 소스: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## 하는 일

단일 기준 포지션을 단계별로 규모를 늘립니다. 가격이 다음 설정 레벨에 도달할 때마다 거래량의 일부를 추가하고 해당 레벨이 발동되었음을 기록합니다(따라서 같은 레벨에서 결코 중복으로 늘리지 않음). 총 노출은 항상 `max_total_volume`으로 제한됩니다.

## 작동 방식

1. 기준 포지션을 선택하고(전달된 것이 없으면 테스트 포지션을 엶) `stream_position_profits()`를 통해 그 P&L을 스트리밍합니다.
2. 매 업데이트마다 설정된 `scale_levels_pips`에 대해 손익을 pips로 측정합니다.
3. 레벨에 도달하면 기준 거래량의 `scale_volume_percent`를 추가합니다 — 새 총량이 `max_total_volume` 아래에 머물고 증거금이 허용하는 한.
4. 각 레벨은 **한 번** 발동합니다. 실시간 진행 막대와 주기적 상태가 총거래량과 규모 확대 횟수를 보여줍니다.

### 두 가지 모드

- **피라미딩**(추세 추종): `+30/+60/+90` pips에서 **수익** 포지션에 추가. 리스크가 더 낮지만 실제 추세가 필요함.
- **물타기**(평균 회귀): `−30/−60/−90` pips에서 **손실** 포지션에 추가. 리스크가 더 높음 — 엄격한 한도를 사용하세요.

## 파라미터

| 파라미터 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 스트리밍, 호가, 계좌 요약. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, 증거금 & 심볼 헬퍼, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` 또는 `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | 거래량을 추가할 pip 레벨. |
| `scale_volume_percent` | `float` | `50.0` | 레벨당 추가되는 기준 거래량의 백분율. |
| `max_total_volume` | `float` | `0.50` | 합산 거래량에 대한 하드 상한(lots). |
| `update_interval_ms` | `int` | `1000` | 포지션 스트림 간격(ms). |
| `dry_run` | `bool` | `False` | 실행 없이 추가를 시뮬레이션. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)`이 루프를 실행합니다. `base_ticket`이 생략되면 데모가 자체 테스트 포지션을 엽니다.

## 예시 시나리오 (피라미딩)

EURUSD를 1.2000에 BUY, 기준 거래량 `0.10`, 레벨 `+30/+60/+90`, 레벨당 50%(`0.05`) 추가, 상한 `0.30`:

- 가격 → 1.2030 (+30p) → 0.05 추가 → 총 0.15
- 가격 → 1.2060 (+60p) → 0.05 추가 → 총 0.20
- 가격 → 1.2090 (+90p) → 0.05 추가 → 총 0.25

## 실행

```bash
cd examples
python main.py scaler        # 또는: positionscaler, 또는 메뉴 항목 [12]
```

## 최소 사용법

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType은 오케스트레이터 모듈(12_position_scaler.py)에 있음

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

## 사용된 API 메서드

- **MT5Service:** `stream_position_profits()`(핵심), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## 참고

- 항상 `max_total_volume`을 준수하며, 추가 전 여유 증거금을 확인합니다.
- **물타기**는 손실 포지션에 추가합니다 — 리스크가 더 높은 모드이므로 `max_total_volume`을 타이트하게 유지하세요.
- 데모는 2개의 작은 테스트 포지션을 열고, 첫 번째를 기준으로, 두 번째를 백업으로 사용하며, 종료 시 자체 테스트 포지션**만** 청산합니다.

## 함께 보기

- [전략 — 마스터 개요](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
