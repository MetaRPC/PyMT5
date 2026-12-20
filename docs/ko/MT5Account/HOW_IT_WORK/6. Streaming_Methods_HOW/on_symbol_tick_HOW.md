## on_symbol_tick — 동작 방식

---

## 📌 개요

`on_symbol_tick()`은 하나 또는 여러 심볼에 대해 **원시 tick 데이터를 실시간으로** 받도록 설계된 저수준 스트리밍 메서드입니다.

이 메서드는 각 시장 tick(bid / ask)에 대한 접근을 제공하지만, **어떤 계산도 수행하지 않고 상태를 유지하지도 않습니다**. 모든 파생 지표, 분석, 트레이딩 로직은 오로지 사용자 측에서 구현됩니다.

이 예제에서는 tick 스트림을 사용하여 고정된 기간 동안 **bid-ask spread 통계를 수집**합니다.

---

## 메서드 시그니처

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

주요 특징:

* 비동기 스트리밍 메서드(`async for`)
* tick 갱신 스트림을 반환합니다.
* 내장된 중지 메커니즘이 없습니다.
* 수명은 전적으로 사용자가 제어합니다.

---

## 🧩 코드 예제 — bid-ask spread 통계 추적

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread 통계 ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  받은 tick 수: {len(values)}")
            print(f"  평균 spread: {avg_spread * 10000:.1f} pips")
            print(f"  최소 spread: {min(values) * 10000:.1f} pips")
            print(f"  최대 spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 자세한 설명

---

### 1️⃣ 데이터 저장 준비

```python
spreads = defaultdict(list)
```

사용자 데이터를 누적하기 위한 구조를 생성합니다.

* 키 — 트레이딩 심볼 이름
* 값 — 기록된 spread 값 목록

`on_symbol_tick()` 메서드는 **집계하거나 히스토리를 저장하지 않으므로**, 모든 통계는 수동으로 수집합니다.

---

### 2️⃣ 스트림 수명 관리

```python
cancel_event = asyncio.Event()
```

스트림에는 내장된 종료 메커니즘이 없습니다.

스트림 수명은 `cancellation_event`를 통해 전적으로 사용자가 제어합니다.

---

### 3️⃣ 비동기 타이머 기반 종료

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

헬퍼 코루틴:

* tick 처리와 병렬로 실행됩니다.
* 지정된 시간 간격을 기다립니다.
* 예외 없이 스트림을 올바르게 종료합니다.

---

### 4️⃣ tick 스트림 구독

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

이 단계에서는:

* 지정된 심볼에 대한 구독이 생성됩니다.
* 서버가 tick 갱신을 보내기 시작합니다.
* 각 루프 반복이 하나의 시장 tick에 대응합니다.

이 메서드는 시장 상태가 아니라 **이벤트 스트림**을 반환합니다.

---

### 5️⃣ 사용자 측 tick 처리

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

여기서 모든 비즈니스 로직이 실행됩니다.

* 파생 값 계산
* 데이터 집계
* 분석 준비

이 과정에서 API는 오로지 데이터 소스로서만 작동합니다.

---

### 6️⃣ 스트림 종료와 후처리

`cancel_event`가 설정된 후:

* 데이터 스트림이 올바르게 종료됩니다.
* 사용자 코드가 분석으로 넘어갑니다.
* 필요한 계산이 수행됩니다.

---

### 7️⃣ 후처리와 통계 출력

```python
print("\n=== Spread 통계 ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  받은 tick 수: {len(values)}")
    print(f"  평균 spread: {avg_spread * 10000:.1f} pips")
    print(f"  최소 spread: {min(values) * 10000:.1f} pips")
    print(f"  최대 spread: {max(values) * 10000:.1f} pips")
```

이 단계에서는 스트림이 이미 완료되었으며, 코드는 **오로지 누적된 데이터만** 다룹니다.

여기서 수행되는 것:

* tick을 받은 모든 심볼에 대한 순회
* 수집된 spread 값 분석
* 집계 지표 계산

---

#### 받은 tick 수

```python
len(values)
```

다음을 보여줍니다.

* 몇 개의 시장 이벤트를 받았는지
* 실제 스트림 밀도
* 선택한 기간에 대한 심볼 유동성의 간접적 평가

---

#### 평균 Spread

```python
avg_spread = sum(values) / len(values)
```

평균 값은 **스트림 완료 후에** 계산됩니다.

* API는 기성 집계를 제공하지 않습니다.
* 계산은 사용자 측에서 수행됩니다.
* 공식은 어떤 요구 사항에도 맞게 수정할 수 있습니다.

pips로 변환:

```python
avg_spread * 10000
```

— 이것은 API의 일부가 아니라 사용자 규약입니다.

---

#### 최소 및 최대 Spread

```python
min(values)
max(values)
```

다음이 가능합니다.

* spread 변동 범위 평가
* 극단값 식별
* 서로 다른 심볼의 동작 비교

---

## 최종 책임 모델

**`on_symbol_tick()`**:

* 원시 시장 이벤트를 전달합니다.
* 데이터를 해석하지 않습니다.
* 수명을 관리하지 않습니다.
* 히스토리를 저장하지 않습니다.

**사용자 코드**:

* 구독을 관리합니다.
* 처리 기간을 결정합니다.
* 지표를 계산합니다.
* 분석이나 전략을 구축합니다.

---

## 요약

이 예제는 원시 데이터 스트리밍 패턴을 보여줍니다.

**구독 → 원시 tick 수신 → 데이터 누적 → 통계 계산**

핵심 포인트:

* `on_symbol_tick()`은 파생 지표가 아니라 원시 시장 tick(bid/ask)을 전달합니다.
* 각 tick은 원자적인 시장 이벤트입니다.
* 사용자 코드가 다음을 담당합니다.
  * tick 히스토리 저장
  * 파생 값(spread, 평균, min/max) 계산
  * 스트림 수명 결정
  * 누적된 데이터 후처리

API는 순수하게 데이터 소스로서 작동하며, 모든 분석, 집계, 해석은 전적으로 사용자 측에 남습니다.
