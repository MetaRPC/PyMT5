# MT5Account - 스트리밍 메서드 - 개요

> 실시간 스트림: tick, 거래, 수익 업데이트, 트랜잭션 로그. 이 페이지에서 실시간 구독에 맞는 API를 선택하세요.

## 📁 여기에 들어 있는 것

### 실시간 가격 업데이트

* **[on_symbol_tick](./on_symbol_tick.md)** - 심볼의 실시간 tick 스트림.

### 거래 이벤트

* **[on_trade](./on_trade.md)** - 포지션/주문 변경 (열림, 청산, 수정).
* **[on_trade_transaction](./on_trade_transaction.md)** - 상세 트랜잭션 로그 (완전한 감사 추적).

### 포지션 모니터링

* **[on_position_profit](./on_position_profit.md)** - 주기적 수익/손실 업데이트.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - 주기적 ticket 목록 (가벼움).

---

## 📚 단계별 튜토리얼

**참고:** 스트리밍 메서드는 async 제너레이터 기반 API입니다. asyncio 패턴 및 이벤트 처리의 자세한 예제는 각 메서드 페이지를 확인하세요.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - 자세한 tick 스트리밍 예제
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - 거래 이벤트 모니터링 패턴
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - 트랜잭션 로깅 예제
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - P/L 모니터링 패턴
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ticket 추적 예제

---

## 🧭 쉬운 설명

* **on_symbol_tick** -> 심볼의 **실시간 가격 스트리밍** (bid, ask, volume 업데이트).
* **on_trade** -> **거래 이벤트 모니터링** (포지션 열림/청산/수정).
* **on_trade_transaction** -> 모든 거래 작업의 **상세 감사 로그**.
* **on_position_profit** -> 열린 포지션의 **주기적 P/L 업데이트**.
* **on_positions_and_pending_orders_tickets** -> **주기적 ticket 목록** (가벼운 모니터링).

> 경험칙: **실시간 가격**이 필요하면 `on_symbol_tick`; **거래 알림**이 필요하면 `on_trade`; **상세 감사**가 필요하면 `on_trade_transaction`; **P/L 모니터링**이 필요하면 `on_position_profit`.

---

## 빠른 선택

| 필요한 것...                                     | 사용                                        | 반환 (async 스트림)                | 주요 입력                            |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| 실시간 가격 tick                                 | `on_symbol_tick`                            | OnSymbolTickData                   | 심볼 이름 목록                       |
| 거래 이벤트 알림                                 | `on_trade`                                  | OnTradeData                        | *(없음)*                            |
| 상세 트랜잭션 감사 로그                          | `on_trade_transaction`                      | OnTradeTransactionData             | *(없음)*                            |
| 실시간 수익/손실 업데이트                        | `on_position_profit`                        | OnPositionProfitData               | 간격 (ms), ignore_empty 플래그       |
| 실시간 ticket 목록 변경                          | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | 간격 (ms)                       |

---

## ℹ️ 상호 참조 및 주의 사항

* **스트리밍 = async 제너레이터** - 메서드는 async 제너레이터를 반환하며, 데이터를 소비하려면 `async for`를 사용하세요.
* **취소** - `asyncio.Event`를 사용하고 `event.set()`을 호출하여 스트림을 정상적으로 중지하세요.
* **async 제너레이터 (`await` 아님)** - 스트리밍 메서드는 async 제너레이터를 반환하며, 단순 `await`가 아니라 `async for`로 소비합니다.
* **on_symbol_tick** - 고빈도이며, 초당 많은 업데이트를 생성할 수 있습니다.
* **on_trade** - 모든 거래 이벤트(열기, 청산, 수정, 삭제)에서 트리거됩니다.
* **on_trade_transaction** - 가장 상세하며, 모든 트랜잭션 유형과 상태를 포함합니다.
* **on_position_profit** - 지정된 간격(예: 500ms마다)으로 주기적 업데이트.
* **리소스 관리** - 연결을 닫고 리소스를 해제하려면 완료 시 항상 스트림을 취소하세요.
* **오류 처리** - 오류는 예외로 발생합니다 - 오류 처리를 위해 try/except로 감싸세요.
* **자동 재연결** - 모든 스트림은 `execute_stream_with_reconnect`를 통한 재연결 기능을 내장하고 있습니다.

---

## 🟢 최소 스니펫

```python
import asyncio
from MetaRpcMT5 import MT5Account

# EURUSD의 실시간 tick 스트리밍
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("중지 중...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# 거래 이벤트 모니터링
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"새 포지션: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"청산된 포지션: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# 포지션 수익/손실 모니터링
async def monitor_pnl():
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
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# 포지션 ticket 모니터링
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

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"열린 포지션: {len(update.position_tickets)}")
            print(f"대기 주문: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# 상세 트랜잭션 로그
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"트랜잭션: 주문 #{tx.order_ticket}, "
                  f"체결 #{tx.deal_ticket}, 상태: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# 취소와 함께 여러 스트림
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] 이벤트 수신됨")

    try:
        # 여러 스트림을 동시에 실행
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # 30초 후 모두 중지
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# 정상 종료를 위한 취소 이벤트 사용
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """Ctrl+C를 기다렸다가 취소 트리거"""
        try:
            await asyncio.Event().wait()  # 영원히 대기
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # 키보드 인터럽트 처리를 위한 task 생성
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # 취소 지원과 함께 스트리밍
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\n스트림을 정상적으로 중지하는 중...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 함께 보기

* **계좌 정보:** [account_summary](../1.%20Account_Information/account_summary.md) - 현재 계좌 상태 가져오기
* **포지션:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - 현재 포지션 스냅샷 가져오기
* **심볼 정보:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 현재 가격 스냅샷 가져오기
