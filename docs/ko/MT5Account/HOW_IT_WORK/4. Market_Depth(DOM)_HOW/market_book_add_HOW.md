## market_book_add / market_book_get / market_book_release — 동작 방식

---

## 📌 개요

이 예제는 **Depth of Market(DOM)을 다루는 전체 수명 주기**를 보여줍니다.

1. 심볼의 DOM 구독
2. 현재 호가창 상태를 주기적으로 가져오기
3. 주문 레벨 표시
4. 구독을 올바르게 종료하기

여기서 DOM은 시간이 지남에 따라 갱신되는 **실시간 시장 상태**로 사용되며, 저수준 메서드는 데이터 소스이자 제어 작업의 역할을 합니다.

---

## 사용하는 메서드

이 예제는 세 가지 저수준 메서드를 사용합니다.

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

각각의 역할:

* `market_book_add` — DOM을 열고 구독을 등록합니다.
* `market_book_get` — 현재 호가창 스냅샷을 반환합니다.
* `market_book_release` — DOM을 닫고 resource를 해제합니다.

---

## 🧩 코드 예제 — DOM 구독 및 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """지정된 기간 동안 DOM을 구독하고 모니터링합니다"""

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
        # 1. DOM 구독
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} DOM을 구독할 수 없습니다")
            return

        print(f"[SUBSCRIBED] {symbol} DOM을 {duration}초 동안 모니터링\n")

        start_time = asyncio.get_event_loop().time()

        # 2. DOM 스냅샷을 주기적으로 읽기
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # 화면 지우기

            print(f"=== {symbol} 시장 심도 ===")
            print(f"전체 레벨: {len(dom_data.mql_book_infos)}\n")

            print(f"{'유형':<10} {'가격':<15} {'볼륨':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. DOM 구독 취소
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM 모니터링 중지")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 자세한 설명

---

### 1️⃣ DOM 구독

```python
result = await account.market_book_add(symbol)
```

이 단계에서는:

* 터미널이 심볼의 호가창을 엽니다.
* 서버가 DOM 상태 유지를 시작합니다.
* 작업 성공 플래그가 반환됩니다.

이 단계가 없으면 `market_book_get`은 동작하지 않습니다.

---

### 2️⃣ 모니터링 루프

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

이 루프는:

* 지정된 시간 동안 실행됩니다.
* 현재 DOM 상태를 정기적으로 요청합니다.
* 히스토리를 저장하지 않습니다 — 오직 현재 스냅샷만 다룹니다.

---

### 3️⃣ 현재 호가창 상태 가져오기

```python
dom_data = await account.market_book_get(symbol)
```

이 메서드는 다음을 반환합니다.

* 주문 레벨 목록
* 각 레벨은 가격, 볼륨, 유형을 포함합니다.

이것은 **현재 시점의 시장 상태 스냅샷**입니다.

---

### 4️⃣ 레벨 표시

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

사용자 코드는:

* 몇 개의 레벨을 표시할지 선택합니다.
* 주문 유형(BUY / SELL)을 해석합니다.
* 출력을 포맷합니다.

API는 시각화에 관여하지 않습니다.

---

### 5️⃣ 구독 종료

```python
await account.market_book_release(symbol)
```

중요:

* DOM은 반드시 명시적으로 닫아야 합니다.
* 이로써 서버와 터미널의 resource가 해제됩니다.
* 이를 하지 않으면 구독이 활성 상태로 남습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`market_book_add`**:

* DOM을 엽니다.
* 구독을 등록합니다.

**`market_book_get`**:

* 현재 호가창 스냅샷을 반환합니다.
* 데이터를 스트리밍하지 않습니다.

**`market_book_release`**:

* DOM을 닫습니다.
* resource를 해제합니다.

**사용자 코드**:

* 폴링 주기를 결정합니다.
* 데이터를 포맷합니다.
* 시장을 얼마나 오래 모니터링할지 결정합니다.

---

## 요약

이 예제는 표준적인 DOM 패턴을 보여줍니다.

> **구독 → 상태를 정기적으로 가져오기 → 처리 → 올바르게 구독 취소**

저수준 메서드는 DOM 접근을 제어하며, 모든 모니터링과 데이터 사용 로직은 사용자 측에 남습니다.
