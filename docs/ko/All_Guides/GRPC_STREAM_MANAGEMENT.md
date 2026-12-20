# gRPC Streaming 및 구독 관리 가이드

> **완전 가이드** — PyMT5에서 실시간 구독을 다루는 방법

이 문서가 다루는 내용:

- ✅ **올바르게 구독하는 방법** — 시장 데이터 stream 구독
- ✅ **구독을 중지하는 방법** — 리소스 누수 없이
- ✅ **일반적인 패턴** — 단순한 것부터 고급까지
- ✅ **아키텍처** 와 내장 안전 메커니즘
- ✅ **문제 해결** 과 모범 사례

---

## 목차

1. [빠른 시작 - 간단한 구독](#quick-start-simple-subscription)
2. [사용 가능한 Streaming 메서드](#available-streaming-methods)
3. [전체 패턴 (단순 → 고급)](#complete-patterns-simple-advanced)
4. [문제: 왜 stream을 관리해야 하는가](#problem-why-streams-need-management)
5. [해결책과 모범 사례](#solutions-and-best-practices)
6. [Enum을 활용한 고급 예제](#advanced-examples-with-enums)
7. [여러 개의 동시 stream](#multiple-concurrent-streams)
8. [아키텍처와 안전성](#architecture-notes)
9. [문제 해결](#troubleshooting-and-async-task-leaks)

---

## 빠른 시작 - 간단한 구독

### 1️⃣ 가장 간단한 패턴 (자동 timeout)

**asyncio.wait_for 사용** - 시간이 만료되면 자동으로 중지됩니다:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # 연결 설정
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 10초 동안 stream - 자동으로 중지됩니다!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream 완료")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(main())
```

**사용 시점:** 간단한 예제, 테스트, 짧은 모니터링 세션

---

### 2️⃣ 수동 제어 패턴

**완전한 제어를 위해** - 언제 중지할지 직접 결정합니다:

```python
async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 취소 이벤트 생성
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"가격: {tick.bid:.5f}")

    # 백그라운드에서 모니터링 시작
    monitor_task = asyncio.create_task(monitor_prices())

    # ... 다른 작업 수행 ...

    # 필요할 때 중지
    await asyncio.sleep(5)
    cancel_event.set()  # stream에 중지 신호 전송
    await asyncio.sleep(0.5)  # stream이 정리할 시간을 줌

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(main())
```

**사용 시점:** 장기 모니터링, 백그라운드 서비스, 프로덕션 애플리케이션

---

## 사용 가능한 Streaming 메서드

### MT5Account (저수준 Stream)

모든 streaming 메서드는 데이터 객체를 yield하는 **async generator** 를 반환합니다.

| 메서드 | 설명 | 반환값 (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | 심볼의 실시간 가격 tick | `OnSymbolTickData` |
| `on_trade()` | 거래 이벤트 (주문 실행, 수정 등) | `OnTradeData` |
| `on_position_profit()` | 포지션 P&L 업데이트 | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | 주문/포지션 ticket | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | 저수준 거래 트랜잭션 이벤트 | `OnTradeTransactionData` |

**모든 메서드가 정상적인 중지를 위해 `cancellation_event` 파라미터를 지원합니다!**

**문서:**

- [Streaming 메서드 개요](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**예제:**

- `examples/1_lowlevel/03_streaming_methods.py` - 저수준 streaming 예제

- `examples/2_service/05_service_streaming.py` - 중간 수준 streaming 예제

---

## 전체 패턴 (단순 → 고급)

### 패턴 1: 빠른 예제 (5-10초)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ 자동 timeout - 테스트에 적합
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(quick_stream_example())
# 5개의 tick 또는 10초 후 자동으로 중지됩니다 ✅
```

---

### 패턴 2: 이벤트 제한 Streaming

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"최대 이벤트 수({max_events}) 도달 - 중지합니다")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # 정상적인 정리를 위해 대기
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(event_limited_streaming())
```

---

### 패턴 3: 조건 기반 중지

```python
async def condition_based_stop():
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

    try:
        # ✅ 특정 조건이 충족되면 중지
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"가격: {tick.bid:.5f}")

            # 가격이 임계값을 넘으면 중지
            if tick.bid > 1.10000:
                print("목표 가격 도달!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(condition_based_stop())
```

---

### 패턴 4: 수동 제어가 있는 백그라운드 서비스

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """백그라운드에서 모니터링 시작"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """내부 모니터링 루프"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """각 tick 처리"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # 여기에 로직 작성...

    async def stop(self):
        """모니터링을 정상적으로 중지"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # 정리할 시간을 줌
            await self.task

# 사용법:
async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("모니터링 중... 중지하려면 Ctrl+C를 누르세요")
    await asyncio.sleep(30)  # 30초 동안 모니터링

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(main())
```

---

## 문제: 왜 stream을 관리해야 하는가

PyMT5에서 gRPC streaming을 다룰 때 stream 수명 주기를 이해하는 것이 매우 중요합니다:

**Stream 구독** (`on_symbol_tick`, `on_trade` 등)은 명시적으로 중지할 때까지 계속 실행되는 **네트워크 연결을 가진 활성 async task** 입니다.

---

## 문제 설명

### 적절한 정리 없이는 어떤 일이 발생하는가

```python
# ❌ 잘못된 예: Stream이 영원히 계속 실행됨
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ 문제: Stream이 여전히 백그라운드에서 실행 중!
                   # ❌ 문제: gRPC 연결이 닫히지 않음!

    # ❌ Stream이 계속 리소스를 소비함
    # ❌ 네트워크 연결이 열린 채로 유지됨
    # ❌ 메모리가 점차 누적됨
```

**결과:**

- 백그라운드 async task가 계속 리소스를 소비함
- MT5 terminal이 계속 업데이트를 전송함
- **Async task 누수** - task가 event loop에 누적됨
- 네트워크 연결이 열린 채로 유지됨
- 버려진 여러 stream = **심각한 리소스 누수**

---

## 해결책과 모범 사례

## 해결책 1: 항상 cancellation_event를 사용하라 ✅

### 패턴 1: cancellation_event를 일찍 생성하기

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ 중요: 취소 이벤트 생성
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ stream에 전달
        ):
            tick = tick_data.symbol_tick
            print(f"가격: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ 올바른 예: 중지 신호 전송
                break

    finally:
        # ✅ 중요: stream이 정리할 시간을 줌
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(proper_cancellation())
```

### 패턴 2: asyncio.wait_for로 timeout 처리

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"가격: {tick_data.symbol_tick.bid:.5f}")

        # ✅ 30초 후 자동으로 중지됨
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream이 timeout에 도달했습니다")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(timeout_pattern())
```

---

## 해결책 2: 항상 finally 블록에서 정리하라 ✅

**중요:** 항상 연결을 해제하고 stream 정리를 기다리세요

### ✅ 올바른 예 - 적절한 정리

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # 데이터 처리...
            pass

    finally:
        # ✅ 중요: 적절한 정리 순서
        # 1단계: 모든 stream에 중지 신호 전송
        cancel_event.set()

        # 2단계: 정상적인 정리를 위해 대기 (0.5-1.0초)
        await asyncio.sleep(0.5)

        # 3단계: gRPC 채널 닫기
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(proper_cleanup())
```

---

## 흔한 Streaming 실수

### ❌ 실수 1: 취소 이벤트 없음

```python
# ❌ 잘못된 예: stream을 정상적으로 중지할 방법이 없음
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # 중지하고 싶어도 - 정상적으로 중지할 수 없습니다!
```

**수정:**
```python
# ✅ 올바른 예: 언제든지 정상적으로 중지 가능
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # 이제 cancel_event.set()을 호출하여 중지할 수 있음
```

---

### ❌ 실수 2: 정리 없이 Break

```python
# ❌ 잘못된 예: break는 리소스를 정리하지 않음
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream이 여전히 실행 중!

    # ❌ 정리 없음 - 리소스 누수!
```

**수정:**
```python
# ✅ 올바른 예: finally에서 적절한 정리
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ 정리 시간
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")
```

---

### ❌ 실수 3: 연결 해제 없음

```python
# ❌ 잘못된 예: 채널이 닫히지 않음
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # 처리...
        pass

    # ❌ 연결 해제를 잊음 - 연결 누수!
```

**수정:**
```python
# ✅ 올바른 예: 항상 finally에서 연결 해제
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # 처리...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ 중요: gRPC 채널을 닫음
```

---

## Enum을 활용한 고급 예제

### 예제 1: 유형별로 거래 이벤트 필터링

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    거래 이벤트를 모니터링하고 protobuf enum을 사용하여 유형별로 필터링합니다.
    SUB_ENUM_TRADE_TRANSACTION_TYPE를 다루는 방법을 보여줍니다.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 필터링에 protobuf enum 사용
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("거래 트랜잭션 모니터링 중 (유형별 필터링)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ enum을 사용하여 트랜잭션 유형별로 필터링
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(filter_trade_events())
```

---

### 예제 2: 수익별로 포지션 정렬 및 필터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    포지션 수익을 모니터링하고 P&L 기준으로 정렬합니다.
    streaming을 사용한 고급 데이터 처리를 보여줍니다.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("포지션 모니터링 중 (수익순 정렬)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ 업데이트된 모든 포지션 수집
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ 수익 기준 정렬 (내림차순 - 이익 포지션 먼저)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] 전체 포지션: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ 상위 5개 이익 포지션과 상위 5개 손실 포지션 표시
            for pos in positions_sorted[:5]:  # 상위 5개 이익 포지션
                status = "✅ 수익" if pos.profit > 0 else "❌ 손실"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... 중간 포지션 생략 ...")

            for pos in positions_sorted[-5:]:  # 상위 5개 손실 포지션
                status = "✅ 수익" if pos.profit > 0 else "❌ 손실"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ 통계 계산
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"총 P&L: {total_profit:+.2f} | 이익: {winners} | 손실: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### 예제 3: 상태와 유형별로 주문 필터링

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    거래 이벤트를 모니터링하고 주문을 상태와 유형별로 필터링합니다.
    여러 enum을 사용한 복잡한 필터링을 보여줍니다.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 필터링에 사용할 enum 값 정의
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("대기 주문 모니터링 중 (상태별 필터링)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ 신규 주문 처리 - 대기 중인 limit 주문만 필터링
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ 상태가 변경된 주문 처리 - 체결 또는 취소된 것만 표시
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] 주문 #{current.ticket} 체결됨: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] 주문 #{current.ticket} 취소됨: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(filter_orders_by_state())
```

---

### 예제 4: 다중 심볼 Tick 집계 및 정렬

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    여러 심볼의 tick을 집계하고 spread 기준으로 정렬합니다.
    여러 심볼을 사용한 고급 데이터 처리를 보여줍니다.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 각 심볼의 최신 tick 추적
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"{len(symbols)}개 심볼 모니터링 중, spread 기준 정렬...")
        print("-" * 80)

        update_interval = 5  # 5개 tick마다 정렬된 결과 출력
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ 심볼의 최신 tick 업데이트
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ N개 tick마다 정렬된 요약 표시
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick 요약 (spread 기준 정렬):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ spread 계산 및 정렬
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # spread 기준 정렬 (오름차순 - 가장 좁은 것 먼저)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ 정렬된 결과 표시
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 4자리 통화쌍용
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"수신된 총 tick: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## 여러 개의 동시 stream

### 예제: 여러 stream을 동시에 실행

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    여러 streaming 메서드를 동시에 실행합니다.
    여러 stream의 적절한 관리를 보여줍니다.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ 모든 stream에 대한 단일 취소 이벤트
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """tick 데이터 모니터링"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """거래 이벤트 모니터링"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] 이벤트 수신: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """포지션 수익 모니터링"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions}개 포지션 업데이트됨")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """지정된 시간 후 자동 중지"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] {duration}초 후 자동 중지...")
        cancel_event.set()

    try:
        print("여러 동시 stream 시작 중...")
        print("-" * 60)

        # ✅ 모든 stream을 동시에 실행
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # 30초 후 모두 중지
        )

    finally:
        # ✅ 취소 이벤트가 설정되었는지 확인
        cancel_event.set()

        # ✅ 모든 stream이 정리될 때까지 대기
        await asyncio.sleep(0.5)

        # ✅ 연결 해제 (채널을 닫음)
        try:
            await account.disconnect()
            print("[DONE] 모든 stream이 정상적으로 중지됨")
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## 아키텍처 참고 사항

### MT5Account에서 Python Streaming이 작동하는 방식

**🔑 핵심 이해:**

**모든 streaming 메서드** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`)는 내부적으로 **동일한 숨겨진 메커니즘** 인 `execute_stream_with_reconnect`를 사용합니다.

그 이유는 다음과 같습니다:
- while 루프 동작이 **모든** streaming 작업에 적용됩니다
- `cancellation_event` 메커니즘이 **모든** streaming 메서드에 필요합니다
- 리소스 정리 규칙이 모든 streaming 작업에 대해 **동일합니다**

**사용자는 이를 직접 보지 못합니다** - `account.on_symbol_tick()`을 호출하면 내부적으로 무한 재연결 루프를 포함하는 `execute_stream_with_reconnect`를 호출합니다.

**데이터 흐름:**

```
사용자 코드 (async for 루프)
    ↓
Async generator (데이터 yield)
    ↓
execute_stream_with_reconnect (백그라운드 async task)
    ↓
gRPC ClientStream
    ↓
네트워크 (MT5 terminal로)
```

**취소 전파:**
```
사용자 코드 → cancellation_event → async generator → gRPC 호출 → 네트워크
```

**cancellation_event를 설정하면:**

1. 사용자가 코드에서 `cancel_event.set()`을 호출합니다
2. while 루프가 다음 반복에서 조건을 확인합니다:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # .set() 후 → 두 조건 모두 False → 루프 중지
   ```
3. 현재 반복이 완료됩니다 (async for가 마지막 데이터를 yield)
4. `finally` 블록이 실행됩니다 → `stream.cancel()`이 gRPC stream을 닫습니다 ✅
5. 루프가 중단됩니다 (새 stream이 생성되지 않음)
6. 네트워크 연결이 닫힙니다
7. 리소스가 해제됩니다 ✅

**핵심 통찰:** while 루프는 **각 반복마다** `cancellation_event.is_set()`을 확인합니다. `.set()`을 호출하면 현재 stream이 완료된 후 루프가 종료됩니다.

### MT5Account 정리 메커니즘

⚠️ **중요:** 이 메커니즘은 **모든 streaming 메서드의 내부에 있습니다**. streaming 메서드(`on_symbol_tick`, `on_trade` 등)를 호출하면 실제로는 뒤에서 `execute_stream_with_reconnect`를 사용하는 것입니다.

`execute_stream_with_reconnect` 메서드에는 자동 stream 정리 기능이 있는 내장 재연결 로직이 있습니다:

```python
# MT5Account 내부 (실제 구조)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ 중요: 무한 재연결 루프
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # 사용자에게 데이터 yield
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # 네트워크 오류 → 재연결 시도
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ 항상 현재 gRPC stream을 닫음

        # 재연결 로직
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ 루프가 계속됨 → 새 stream 생성
        else:
            break  # 여기서만 종료
```

**이것이 의미하는 바:**

✅ **하는 일:**
- 현재 gRPC stream을 자동으로 닫음 (`finally` 블록에서)
- 자동 재연결로 네트워크 오류 처리
- 각 개별 stream의 리소스를 정리함

⚠️ **하지 않는 일:**
- `cancellation_event` 없이 **재연결 루프를 중지**
- 새 stream이 생성되는 것을 **방지**

**핵심 이해:**

```python
# ❌ cancellation_event 없이:
async for tick in account.on_symbol_tick(["EURUSD"]):  # cancellation_event 없음!
    if count >= 10:
        break  # 사용자가 break → 현재 stream 닫힘 ✅
                # 하지만 while 루프가 계속됨 → 새 stream 생성 ❌
                # → 누수: 고아 stream이 계속 실행됨

# ✅ cancellation_event 사용:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # while 루프 중지 ✅
        break               # 현재 stream 닫힘 ✅
                            # → 깔끔: 새 stream이 생성되지 않음
```

**요점:**

- ✅ `stream.cancel()`은 **현재** stream을 정리함
- ❌ **오직** `cancellation_event.set()`만이 **재연결 while 루프**를 중지함
- 🔑 **작동 방식**: `while cancellation_event is None or not cancellation_event.is_set()`가 각 반복마다 확인함
- 🔴 **cancellation_event 없이** → while 조건이 항상 True → 루프가 영원히 실행됨 → **누수**
- 🔴 **cancellation_event는 있지만 .set() 없이** → while 조건이 계속 True → 루프가 영원히 실행됨 → **누수**
- ✅ **cancellation_event.set() 사용** → while 조건이 False가 됨 → 루프 중지 → **깔끔**
- ✅ gRPC 연결을 해제하려면 **반드시 `disconnect()`를 호출해야 합니다** (채널을 닫음)

---

## 권장 사항

### ✅ 해야 할 것:

1. streaming 메서드에 **항상 `cancellation_event`를 사용하세요**
2. 종료하기 전에 **항상 `cancel_event.set()`을 호출하세요**
3. 정리를 위해 **항상 `try/finally` 블록을 사용하세요**
4. cancellation_event를 설정한 후 **항상 0.5-1.0초 대기하세요**
5. finally 블록에서 **항상 연결을 해제하세요**: `await account.disconnect()`
6. 자동 timeout을 위해 **`asyncio.wait_for()`를 사용하세요**
7. 여러 stream을 동시에 실행하려면 **`asyncio.gather()`를 사용하세요**

### ❌ 하지 말아야 할 것:

1. **cancellation_event 없이 streaming을 시작하지 마세요**
2. **cancellation_event를 설정하지 않고 루프에서 break하지 마세요**
3. 정리 코드가 있는 **finally 블록을 잊지 마세요**
4. 취소 후 **대기 시간을 건너뛰지 마세요**
5. streaming 후 **채널을 열린 채로 두지 마세요**
6. stream의 **예외를 무시하지 마세요**

---

## 문제 해결 및 Async Task 누수

### Task 누수 확인

```python
import asyncio

async def check_task_leaks():
    # streaming 전
    before = len(asyncio.all_tasks())
    print(f"이전 task: {before}")

    # 여기에 streaming 코드 작성...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  연결 해제 경고: {e}")

    # streaming 후 (정리를 위해 잠시 대기)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"이후 task: {after}")
    print(f"누수된 task: {after - before}")
    # 적절히 정리되었다면 0-1이어야 함

asyncio.run(check_task_leaks())
```

### 대기 중인 Task 디버깅

```python
import asyncio

async def debug_pending_tasks():
    # 모든 task 가져오기
    tasks = asyncio.all_tasks()

    print(f"전체 대기 중인 task: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  코루틴: {task.get_coro()}")
        print(f"  완료: {task.done()}")
        if not task.done():
            print(f"  ⚠️  아직 실행 중!")
        print()
```

### 흔한 누수 패턴

1. **cancellation_event를 사용하지 않음:**
   ```python
   # ❌ 누수: stream이 절대 중지되지 않음
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # cancellation_event 파라미터를 잊음
       pass
   ```

2. **cancellation_event를 설정하지 않음:**
   ```python
   # ❌ 누수: break 후에도 stream이 계속 실행됨
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set()을 잊음
   ```

3. **채널을 닫지 않음:**
   ```python
   # ❌ 누수: 연결이 열린 채로 유지됨
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect()를 잊음
   ```

---

## 참고 자료

* **[Streaming 메서드 개요](../MT5Account/MT5Account.Master.Overview.md)** - 전체 streaming 메서드 문서
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Tick streaming 참조
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - 거래 이벤트 참조
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** - 공식 asyncio 가이드
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - 공식 gRPC Python 가이드

---

**기억하세요:** stream은 실시간 시장 데이터를 위한 강력한 도구이지만, 적절한 수명 주기 관리가 필요합니다. cancellation_event를 숙달하고, 항상 finally 블록에서 정리하면 streaming 코드가 견고하고 누수가 없을 것입니다. 즐거운 streaming 되세요! 🚀
