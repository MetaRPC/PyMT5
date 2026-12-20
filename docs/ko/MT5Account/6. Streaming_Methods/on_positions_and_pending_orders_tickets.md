# 포지션 및 대기 주문 ticket 스트리밍

> **요청:** 포지션 및 대기 주문 ticket ID의 주기적 업데이트를 구독합니다.

**API 정보:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.SubscriptionService`
* **Proto 정의:** `OnPositionsAndPendingOrdersTickets` (`mt5-term-api-subscriptions.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.SubscriptionService`
* **메서드:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **저수준 클라이언트 (생성됨):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 핵심만

* **무엇인가.** 열린 포지션과 대기 주문의 ticket ID의 주기적 스트림입니다.
* **왜 필요한가.** 포지션/주문을 가볍게 모니터링하고, 전체 데이터 없이 변경을 감지합니다.
* **주기적 업데이트.** 지정된 간격(예: 1000ms마다)으로 스냅샷이 전송됩니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 포지션 및 주문 개수 변경 모니터링
* 새 포지션이 열릴 때 감지 (새 ticket 등장)
* 포지션이 청산될 때 감지 (ticket 사라짐)
* ticket ID만 필요할 때 `on_trade`에 대한 가벼운 대안
* 전체 포지션 데이터를 가져오지 않고 ticket 수명 주기 추적
* 효율적인 변경 감지 시스템 구축


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        포지션 및 대기 주문 ticket ID의 업데이트를 구독합니다.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: ticket 스냅샷.
        """
```

**요청 메시지:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | 폴링 간격 (밀리초)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 스트리밍을 취소하기 위한 이벤트 (선택)        |

---

## ⬆️ 출력 - Async 제너레이터

`OnPositionsAndPendingOrdersTicketsData` 객체를 yield하는 async 제너레이터를 반환합니다.

**OnPositionsAndPendingOrdersTicketsData 필드:**

| 필드                          | 유형                          | 설명                                 |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | 열린 포지션 ticket ID 목록           |
| `pending_order_tickets`       | `repeated uint64`             | 대기 주문 ticket ID 목록             |
| `server_time`                 | `google.protobuf.Timestamp`   | 서버 타임스탬프                      |
| `terminal_instance_guid_id`   | `str`                         | 터미널 인스턴스 식별자               |


---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OnPositionsAndPendingOrdersTickets - 작동 방식](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 스트리밍 메서드는 `execute_stream_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **Async 제너레이터:** 이 메서드는 async 제너레이터를 반환합니다 - 데이터를 소비하려면 `async for`를 사용하세요.
* **주기적 스냅샷:** 각 업데이트는 완전한 스냅샷입니다 (증분 변경이 아님).
* **가벼움:** ticket ID만 반환합니다 - 전체 포지션/주문 데이터가 필요 없을 때 사용하세요.
* **변경 감지:** 업데이트 간 ticket 목록을 비교하여 새/청산 포지션을 감지하세요.
* **폴링 간격:** 필요에 따라 간격을 선택하세요 - 짧을수록 = 더 잦은 업데이트.
* **리소스 효율적:** `on_trade`나 `on_position_profit`보다 훨씬 가볍습니다.

---

## 🔗 사용 예제

### 1) ticket 변경 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # 매초 폴링
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # 새 포지션 감지
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] 포지션: {new_positions}")

            # 청산된 포지션 감지
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] 포지션: {closed_positions}")

            # 새 대기 주문 감지
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] 주문: {new_orders}")

            # 삭제된 대기 주문 감지
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] 주문: {removed_orders}")

            # 현재 상태 표시
            print(f"[STATUS] 포지션: {len(current_positions)}, "
                  f"주문: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("모니터 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) 포지션 개수 변경 시 알림

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # 변경 시 알림
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count}개 포지션 열림")
                print(f"   총 포지션: {current_count}")
                print(f"   티켓: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count}개 포지션 청산됨")
                print(f"   남은 포지션: {current_count}")
                print(f"   티켓: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\n알림 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) 포지션/주문 통계 추적

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # 최대 개수 업데이트
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # 열림/청산 집계
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # 통계 출력
        print("\n" + "=" * 60)
        print("TICKET 통계 리포트")
        print("=" * 60)
        print(f"기간:          {duration_seconds}초")
        print(f"수신된 업데이트:  {stats['updates']}")
        print(f"최대 포지션:     {stats['max_positions']}")
        print(f"최대 주문:        {stats['max_orders']}")
        print(f"총 열림:      {stats['total_opened']}")
        print(f"총 청산:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5분간 추적
asyncio.run(track_ticket_statistics(300))
```

### 4) 포지션 개수 제한기

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] 포지션 한도 도달!")
                print(f"   현재 포지션: {position_count}/{max_positions}")
                print(f"   티켓: {list(update.position_tickets)}")
                print(f"   [BLOCK] 새 포지션을 차단해야 함\n")
            else:
                available = max_positions - position_count
                print(f"[OK] 포지션: {position_count}/{max_positions} "
                      f"(사용 가능한 슬롯 {available}개)")

    except KeyboardInterrupt:
        print("\n제한기 중지 중...")

    finally:
        await account.channel.close()

# 포지션이 5개 이상 열리면 알림
asyncio.run(position_count_limiter(5))
```

### 5) ticket 변경을 파일로 로깅

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # 새 포지션 로깅
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 포지션 열림: {ticket}")

                # 청산된 포지션 로깅
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 포지션 청산됨: {ticket}")

                # 새 주문 로깅
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 주문 생성됨: {ticket}")

                # 삭제된 주문 로깅
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 주문 삭제됨: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\n로거 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) 가벼운 포지션 모니터 대시보드

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # 화면 지우기
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"포지션 모니터 대시보드")
            print("=" * 70)
            print(f"실행 시간:     {runtime}")
            print(f"서버 시간: {server_time}")
            print(f"마지막 업데이트: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\n열린 포지션: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (없음)")

            print(f"\n대기 주문: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (없음)")

            print("\n" + "=" * 70)
            print("중지하려면 Ctrl+C를 누르세요")

    except KeyboardInterrupt:
        print("\n\n대시보드 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 함께 보기

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - ticket 스냅샷 가져오기 (일회성)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 전체 포지션 데이터 가져오기 (일회성)
* [OnTrade](./on_trade.md) - 상세 거래 이벤트 스트리밍
* [OnPositionProfit](./on_position_profit.md) - 포지션 수익 업데이트 스트리밍
