# 심볼 동기화 여부 확인

> **Request:** 심볼 데이터가 서버와 동기화되어 있는지 확인합니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_is_synchronized(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolIsSynchronized` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 심볼의 시장 데이터가 현재 브로커 서버와 동기화되어 있는지 확인합니다.
* **왜 필요한가.** 가격을 조회하거나 주문을 넣기 전에 심볼에 유효하고 최신인 데이터가 있는지 확인합니다.
* **언제 사용하는가.** 심볼을 선택한 후, tick 데이터를 읽기 전에, 또는 심볼 가용성을 검증할 때.

---

## 🎯 목적

심볼 데이터 가용성을 확인할 때 사용합니다:

* 거래 전 심볼 동기화 상태 확인
* `symbol_select()` 호출 후 심볼 데이터 검증
* tick 데이터가 최신이고 유효한지 확인
* 누락되거나 오래된 시장 데이터 진단
* 심볼 선택을 위한 재시도 로직 구현
* 작업 전 심볼 연결 확인

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_is_synchronized - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**요청 메시지:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**응답 메시지:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 입력

| 파라미터      | 타입                    | 설명                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | 확인할 심볼 이름                                        |
| `deadline`    | `datetime` (optional)   | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                      |

---

## ⬆️ 출력

| 필드           | 타입   | Python 타입 | 설명                                       |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | 심볼 데이터가 동기화되어 있으면 True       |

**반환 값:** 메서드는 `synchronized` 불리언 필드를 포함하는 `SymbolIsSynchronizedData` 객체를 반환합니다.

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **값 접근:** 반환된 객체에는 `.synchronized` 필드가 있습니다(`.is_synchronized` 아님).
* **심볼 선택:** `synchronized`가 `False`이면 `symbol_select(symbol, True)`를 호출해 심볼을 Market Watch에 추가하세요.
* **동기화 지연:** 심볼을 선택한 후 동기화에 1~2초가 걸릴 수 있습니다.
* **재시도 로직:** 동기화를 기다릴 때 지연을 둔 폴링을 구현하세요.
* **Tick 데이터 의존성:** 동기화되지 않으면 `symbol_info_tick()`이 0 또는 오래된 값을 반환할 수 있습니다.
* **오류 아님:** `False` 반환은 오류 상태가 아니라 정상 상태입니다.

---

## 🔗 사용 예제

### 1) 심볼 동기화 여부 확인

```python

# 동기화 상태 확인
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("심볼이 동기화됨")
else:
    print("심볼이 동기화되지 않음")
```

### 2) tick을 가져오기 전에 심볼 동기화 확인

```python

async def get_synchronized_tick(account, symbol: str):
    """심볼이 동기화된 경우에만 tick 데이터를 가져옵니다"""

    # 동기화 확인
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"심볼 {symbol}이(가) 동기화되지 않음, 선택 중...")

        # 심볼 선택
        await account.symbol_select(symbol, True)

        # 동기화를 위해 잠시 대기
        import asyncio
        await asyncio.sleep(1)

        # 다시 확인
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"{symbol} 동기화 실패")

    # 이제 tick을 가져와도 안전
    tick = await account.symbol_info_tick(symbol)
    return tick

# 사용
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) 타임아웃과 함께 동기화 대기

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """타임아웃과 함께 심볼이 동기화되기를 기다립니다"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # 현재 상태 확인
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} 동기화됨")
            return True

        # 타임아웃 확인
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"{symbol} 동기화 대기 타임아웃")
            return False

        # 다음 확인 전 대기
        await asyncio.sleep(check_interval)

# 사용
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("거래 준비 완료")
else:
    print("심볼을 사용할 수 없음")
```

### 4) 여러 심볼 일괄 확인

```python

async def check_symbols_sync(account, symbols: list[str]):
    """여러 심볼의 동기화 상태를 확인합니다"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"{symbol} 확인 오류: {e}")
            results[symbol] = False

    # 결과 표시
    print(f"{'심볼':<10} {'상태':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "동기화됨" if is_synced else "동기화 안 됨"
        print(f"{symbol:<10} {status:<15}")

    return results

# 사용
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) 심볼 선택 후 동기화 대기

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """심볼을 선택하고 동기화를 기다립니다"""

    # 먼저 이미 동기화되었는지 확인
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} 이미 동기화됨")
        return True

    # 심볼 선택
    print(f"{symbol} 선택 중...")
    await account.symbol_select(symbol, True)

    # 지수 백오프로 재시도
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5초, 1초, 1.5초, 2초, 2.5초

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} {attempt + 1}번 시도 후 동기화됨")
            return True

        print(f"시도 {attempt + 1}/{max_retries}: 아직 대기 중...")

    print(f"{max_retries}번 시도 후 {symbol} 동기화 실패")
    return False

# 사용
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) 타임아웃 파라미터와 함께 동기화 확인

```python
from datetime import datetime, timedelta, timezone

# 호출의 데드라인 설정
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("심볼이 동기화됨")
    else:
        print("심볼에 동기화가 필요함")
except Exception as e:
    print(f"타임아웃 또는 오류: {e}")
```

### 7) 거래 작업 전 검증

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    심볼이 거래 준비가 되었는지 종합적으로 확인합니다.
    심볼이 존재하고, 선택되어 있으며, 동기화된 경우에만 True를 반환합니다.
    """

    # 단계 1: 심볼 존재 확인
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"심볼 {symbol}가 존재하지 않음")
        return False
    print(f"심볼 존재함")

    # 단계 2: 선택 여부 확인
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"심볼이 선택되지 않음, Market Watch에 추가 중...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # 단계 3: 동기화 확인
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"동기화 대기 중...")

        # 최대 5초 대기
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"심볼 {symbol} 동기화 실패")
            return False

    print(f"심볼 {symbol}가 거래 준비됨")
    return True

# 사용
if await validate_symbol_ready(account, "EURUSD"):
    # 주문을 넣어도 안전
    print("거래 진행 중...")
else:
    print("거래할 수 없음 - 심볼이 준비되지 않음")
```

---

## 📚 함께 보기

* [symbol_select](./symbol_select.md) - Market Watch에서 심볼 선택/선택 해제
* [symbol_exist](./symbol_exist.md) - 심볼이 존재하는지 확인
* [symbol_info_tick](./symbol_info_tick.md) - 현재 tick 데이터 가져오기(동기화된 심볼 필요)
* [symbol_info_integer](./symbol_info_integer.md) - 심볼 정수 속성 가져오기
