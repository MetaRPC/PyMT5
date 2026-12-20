# 실시간 포지션 수익/손실 스트리밍

> **요청:** 열린 포지션의 실시간 수익/손실 업데이트를 구독합니다.

**API 정보:**

* **Python API:** `MT5Account.on_position_profit(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.SubscriptionService`
* **Proto 정의:** `OnPositionProfit` (`mt5-term-api-subscriptions.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.SubscriptionService`
* **메서드:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **저수준 클라이언트 (생성됨):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 핵심만

* **무엇인가.** 포지션 수익/손실 업데이트의 주기적 스트림입니다.
* **왜 필요한가.** P&L을 모니터링하고, 스탑로스 로직을 구현하고, 계좌 성과를 추적합니다.
* **주기적 업데이트.** 지정된 간격(예: 500ms마다)으로 업데이트가 전송됩니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 열린 포지션의 실시간 수익/손실 모니터링
* 동적 스탑로스 및 테이크프로핏 로직 구현
* 실시간으로 계좌 성과 추적
* 수익/손실 알림 설정
* 실시간 P&L 대시보드 구축
* 포지션 변경 즉시 감지

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OnPositionProfit - 작동 방식](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        열린 포지션의 실시간 수익 업데이트를 구독합니다.

        Yields:
            OnPositionProfitData: 수익 업데이트 데이터.
        """
```

**요청 메시지:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | 서버를 폴링할 간격 (밀리초)                   |
| `ignore_empty`       | `bool`                         | 변경이 없는 프레임 건너뛰기 (기본값: True)    |
| `cancellation_event` | `Optional[asyncio.Event]`      | 스트리밍을 취소하기 위한 이벤트 (선택)        |

---

## ⬆️ 출력 - Async 제너레이터

`OnPositionProfitData` 객체를 yield하는 async 제너레이터를 반환합니다.

**OnPositionProfitData 필드:**

| 필드                          | 유형                                   | 설명                                 |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | 업데이트 유형                        |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| 새로 열린 포지션                     |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| 수익이 변경된 포지션                 |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| 청산된 포지션                        |
| `account_info`                | `OnEventAccountInfo`                   | 현재 계좌 정보                       |
| `terminal_instance_guid_id`   | `str`                                  | 터미널 인스턴스 식별자               |

**OnPositionProfitPositionInfo 필드:**

| 필드              | 유형     | 설명                                     |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | 목록에서의 포지션 인덱스                 |
| `ticket`          | `uint64` | 포지션 ticket 번호                       |
| `profit`          | `double` | 현재 수익/손실                           |
| `position_symbol` | `string` | 거래 심볼                                |

**OnEventAccountInfo 필드:**

| 필드              | 유형     | 설명                                     |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | 계좌 잔고                                |
| `equity`          | `double` | 계좌 equity                              |
| `profit`          | `double` | 총 수익                                  |
| `margin`          | `double` | 사용 증거금                              |
| `margin_free`     | `double` | 여유 증거금                              |

**포지션 유형 enum (SUB_ENUM_POSITION_TYPE):**

| 이름                      | 값    | 설명                                 |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Buy 포지션 (롱)                      |
| `SUB_POSITION_TYPE_SELL`  | 1     | Sell 포지션 (숏)                     |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# enum 값 접근
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 스트리밍 메서드는 `execute_stream_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **Async 제너레이터:** 이 메서드는 async 제너레이터를 반환합니다 - 데이터를 소비하려면 `async for`를 사용하세요.
* **폴링 간격:** 필요에 따라 간격을 선택하세요 - 간격이 짧을수록 = 더 잦은 업데이트이지만 부하가 높아집니다.
* **빈 데이터 무시:** 변경이 없을 때 업데이트를 건너뛰려면 `ignore_empty=True`로 설정하세요 (권장).
* **세 개의 목록:** 각 업데이트에는 `new_positions`, `updated_positions`, `deleted_positions`가 포함됩니다.
* **계좌 정보:** 각 업데이트에는 현재 계좌 잔고, equity, 증거금이 포함됩니다.
* **리소스 관리:** 리소스를 해제하려면 완료 시 항상 스트림을 취소하세요.

---

## 🔗 사용 예제

### 1) 모든 포지션의 P&L 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 500ms마다 폴링, 빈 업데이트 건너뛰기
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # 새 포지션
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] 포지션 #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # 업데이트된 포지션 (수익 변경됨)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] 포지션 #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # 청산된 포지션
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] 포지션 #{pos.ticket} ({pos.position_symbol}): "
                          f"최종 P&L={pos.profit:.2f}")

            # 계좌 요약
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] 잔고={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, 수익={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("스트림 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) 실시간 총 P&L 대시보드

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 모든 포지션 추적
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # 새 포지션 추가
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # 기존 포지션 업데이트
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # 청산된 포지션 제거
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # 총 P&L 계산
            total_profit = sum(profit for _, profit in positions.values())

            # 대시보드 표시
            print("\033[2J\033[H")  # 화면 지우기
            print("=" * 60)
            print(f"실시간 P&L 대시보드")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"잔고:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"증거금:   ${acc.margin:,.2f}")
                print(f"여유:     ${acc.free_margin:,.2f}")
                print(f"수익:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\n열린 포지션: {len(positions)}")
            print(f"총 P&L: ${total_profit:,.2f}\n")

            # 개별 포지션 표시
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\n대시보드 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) 수익 목표 도달 시 자동 청산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # 업데이트된 포지션에서 수익 목표 확인
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] #{pos.ticket}의 수익 도달: "
                          f"${pos.profit:.2f}")

                    # 포지션 청산
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # 전체 청산
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # 성공
                        print(f"[SUCCESS] 포지션 #{pos.ticket} 청산됨")
                    else:
                        print(f"[FAILED] #{pos.ticket}을(를) 청산할 수 없음: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\n자동 TP 중지 중...")

    finally:
        await account.channel.close()

# 수익이 $100에 도달하면 포지션 청산
asyncio.run(auto_take_profit(100.0))
```

### 4) 손실 한도 보호

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # 과도한 손실 확인
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] #{pos.ticket}의 손실 한도 초과: "
                          f"${pos.profit:.2f}")

                    # 긴급 청산
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # 긴급 상황에는 더 높은 slippage 허용
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] 포지션 #{pos.ticket} 청산됨")
                    else:
                        print(f"[FAILED] 청산할 수 없음: {result.error.description}")

    except KeyboardInterrupt:
        print("\n손실 보호 중지 중...")

    finally:
        await account.channel.close()

# 포지션이 $50보다 더 손실을 보면 청산
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P&L 통계 추적기

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 통계 저장소
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # 새 포지션 추가
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # 통계 업데이트
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # 청산된 포지션 표시
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # 통계 출력
        print("\n" + "=" * 70)
        print("P&L 통계 리포트")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "청산됨" if s.get('closed') else "열림"
            print(f"\n포지션 #{ticket} ({s['symbol']}) - {status}")
            print(f"  최대 수익:    ${s['max_profit']:>10,.2f}")
            print(f"  최대 손실:      ${s['max_loss']:>10,.2f}")
            print(f"  업데이트:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  최종 P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  현재 P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5분간 통계 추적
asyncio.run(track_pnl_stats(300))
```

### 6) 총 계좌 수익 알림

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # 목표 도달 여부 확인
                if total_profit >= target and not alerted:
                    print(f"\n[목표 도달]")
                    print(f"총 계좌 수익: ${total_profit:.2f}")
                    print(f"잔고: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # 진행 상황 표시
                progress = (total_profit / target) * 100
                print(f"\r수익: ${total_profit:>8.2f} "
                      f"(목표의 {progress:>5.1f}%)", end="")

    except KeyboardInterrupt:
        print("\n알림 중지 중...")

    finally:
        await account.channel.close()

# 총 수익이 $500에 도달하면 알림
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 함께 보기

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 전체 포지션 상세 정보 가져오기 (스냅샷)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - 포지션 청산
* [OnSymbolTick](./on_symbol_tick.md) - 가격 업데이트 스트리밍
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 계좌 정보 가져오기 (스냅샷)
