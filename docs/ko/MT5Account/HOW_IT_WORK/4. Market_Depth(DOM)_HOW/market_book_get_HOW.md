## market_book_get — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `market_book_get()`을 사용하여 **현재 Depth of Market(DOM) 스냅샷**을 가져오고 BUY와 SELL 측으로 **사용자 정의 유동성 계산**을 수행하는 방법을 보여줍니다.

이 시나리오에서 DOM은 순간적인 시장 상태의 소스로 사용되며, 모든 분석과 해석은 클라이언트 측에서 수행됩니다.

---

## 메서드 시그니처

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* 갱신 스트림이 아니라 **현재 DOM 스냅샷**을 반환합니다.
* 데이터를 집계하거나 분석하지 않습니다.
* DOM 구독이 이미 열려 있다고 가정합니다.

---

## 🧩 코드 예제 — 전체 유동성 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. DOM 열기
        await account.market_book_add(symbol)

        # 2. 현재 DOM 스냅샷 가져오기
        dom_data = await account.market_book_get(symbol)

        # 3. 측별 전체 볼륨 계산
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  전체 DOM 레벨: {len(dom_data.mql_book_infos)}")
        print(f"  BUY 측 볼륨: {buy_volume:.2f} lots")
        print(f"  SELL 측 볼륨: {sell_volume:.2f} lots")
        print(f"  전체 볼륨: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] 강한 BUY 측 유동성")
            elif sell_percent > 60:
                print("  [SIGNAL] 강한 SELL 측 유동성")
            else:
                print("  [SIGNAL] 균형 잡힌 유동성")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

이 예제는 DOM 데이터를 바탕으로 한 완전한 사용자 수준의 유동성 계산을 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ DOM 열기

```python
await account.market_book_add(symbol)
```

이 단계에서는:

* 터미널이 심볼의 호가창 유지를 시작합니다.
* 이 호출이 없으면 `market_book_get`이 빈 데이터를 반환할 수 있습니다.

---

### 2️⃣ DOM 스냅샷 가져오기

```python
dom_data = await account.market_book_get(symbol)
```

이 메서드는 다음을 반환합니다.

* 주문 레벨 목록 `mql_book_infos`
* 각 요소는 하나의 호가창 레벨을 나타냅니다.

이것은 스트림이 아니라 **순간적인 스냅샷**입니다.

---

### 3️⃣ 측별 주문 분리

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

주문 유형이 시장의 측을 결정합니다.

* SELL — 유동성 공급
* BUY — 유동성 수요

유형 해석은 사용자가 수행합니다.

---

### 4️⃣ 볼륨 집계

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

이 단계에서는:

* 측별로 볼륨이 합산됩니다.
* API는 집계를 수행하지 않습니다.

---

### 5️⃣ 사용자 수준 분석

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

임계값은:

* 사용자가 선택합니다.
* API에 고정된 값이 없습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`market_book_get()`**:

* 현재 호가창 상태를 반환합니다.
* 히스토리를 저장하지 않습니다.
* 유동성을 계산하지 않습니다.
* 시그널을 생성하지 않습니다.

**사용자 코드**:

* 볼륨을 집계합니다.
* 백분율을 계산합니다.
* 공급과 수요의 균형을 해석합니다.

---

## 요약

이 예제는 DOM 분석 패턴을 보여줍니다.

> **호가창 스냅샷 가져오기 → 레벨 집계 → 유동성 평가 → 결론 도출**

`market_book_get()` 메서드는 원시 DOM 데이터를 제공하며, 모든 분석과 시그널은 전적으로 사용자 측에서 구성됩니다.
