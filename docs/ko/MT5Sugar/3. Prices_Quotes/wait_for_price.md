# 가격 갱신 대기 (`wait_for_price`)

> **Sugar 메서드:** 설정 가능한 타임아웃으로 유효한 가격 갱신을 기다립니다.

**API 정보:**

* **메서드:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **반환:** 가격을 받으면 `PriceInfo` dataclass
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 아니요 | `None` | 심볼 이름 (지정하지 않으면 기본값 사용) |
| `timeout` | `float` | 아니요 | `5.0` | 최대 대기 시간(초) |

---

## 반환 값

| 필드 | 유형 | 설명 |
|-------|------|-------------|
| `symbol` | `str` | 심볼 이름 |
| `bid` | `float` | 현재 BID 가격 (매도 가격) |
| `ask` | `float` | 현재 ASK 가격 (매수 가격) |
| `spread` | `float` | 현재 Spread (ask - bid) |
| `time` | `datetime` | 가격 타임스탬프 |

---

## 🏛️ 핵심 사항

**하는 일:**

- 타임아웃 기간 내에 가격을 가져오려고 시도합니다
- 시간 제한 작업에 asyncio.timeout을 사용합니다
- 제시간에 가격을 받지 못하면 TimeoutError를 발생시킵니다
- 성공 시 PriceInfo를 반환합니다

**주요 동작:**

- 심볼을 지정하지 않고 기본값도 설정되지 않으면 `ValueError`를 발생시킵니다
- 가격을 받기 전에 타임아웃이 만료되면 `TimeoutError`를 발생시킵니다
- 기본 타임아웃은 5초입니다
- 내부적으로 `get_price_info()`를 호출합니다

---

## ⚡ 내부 동작

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 asyncio.timeout 컨텍스트로 get_price_info()를 감쌉니다
2. 타임아웃 내에 가격을 받으면 PriceInfo를 반환합니다
3. 타임아웃이 만료되면 설명 메시지와 함께 TimeoutError를 발생시킵니다
4. 타임아웃 메커니즘이 무기한 멈춤을 방지합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- get_price_info에 대한 내부 호출: `src/pymt5/mt5_sugar.py:530`

---

## 사용 시점

**다음과 같은 경우에 `wait_for_price()`를 사용하세요:**

- 시작할 때 시장 연결을 확인해야 할 때
- 심볼에 실시간 호가가 있는지 검증할 때
- 타임아웃 보장이 있는 가격이 필요할 때
- 견고한 시작 시퀀스를 구축할 때

**사용하지 말아야 할 경우:**

- 시장이 열려 있음을 아는 경우 (`get_price_info()` 사용)
- 스트리밍 갱신이 필요한 경우 (포지션 수익 스트리밍 사용)
- 타임아웃이 중요하지 않은 경우 (`get_price_info()` 사용)

---

## 🔗 예제

### 예제 1: 안전한 연결 시작

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # 유효한 가격을 최대 10초 대기
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"연결 확인됨! BID: {price.bid}")

    except TimeoutError as e:
        print(f"가격 가져오기 실패: {e}")
        await sugar.disconnect()
        return

    # 거래 로직 계속
    await sugar.disconnect()
```

### 예제 2: 여러 심볼 검증

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: 사용 가능한 호가 없음")

    await sugar.disconnect()
```

### 예제 3: 지수 백오프를 사용한 재시도

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"{attempt + 1}번째 시도에서 성공")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"{attempt + 1}번째 시도 실패, 재시도 중...")
            timeout *= 2  # 지수 백오프

            if attempt == max_attempts - 1:
                print("모든 시도 실패")

    await sugar.disconnect()
```

---

## 흔한 실수

**실수 1: 너무 짧은 타임아웃**
```python
# 오류: 느린 연결에는 타임아웃이 너무 짧음
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # 연결이 유효해도 실패함
    pass
```

**해결책:** 합리적인 타임아웃을 사용하세요 (5~10초)
```python
# 네트워크와 터미널에 충분한 시간을 주세요
price = await sugar.wait_for_price(timeout=10.0)
```

**실수 2: 시장 마감 중 사용**
```python
# 시장이 마감되어 항상 타임아웃됨
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # 주말/공휴일에는 예상되는 동작
    pass
```

**해결책:** 먼저 거래 시간을 확인하거나 타임아웃을 적절히 처리하세요
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("시장이 마감되었거나 심볼을 사용할 수 없음")
```

**실수 3: TimeoutError를 처리하지 않음**
```python
# 오류: 처리되지 않은 예외가 프로그램을 중단시킴
price = await sugar.wait_for_price(timeout=3.0)  # 발생할 수 있음!
```

**해결책:** 항상 try-except로 감싸세요
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # 타임아웃을 적절히 처리
    logger.error(f"가격 타임아웃: {e}")
```

---

## 유용한 팁

**팁 1: 연결 후 연결 상태 검증**
```python
await sugar.quick_connect("YourBroker-Demo")

# 연결이 완전히 작동하는지 확인
try:
    await sugar.wait_for_price(timeout=10.0)
    print("연결 준비됨")
except TimeoutError:
    print("연결은 되었지만 시장 데이터 없음")
```

**팁 2: 거래 시간 감지에 사용**
```python
# 빠른 시장 가용성 확인
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"시장 {'개장' if market_open else '마감'}")
```

**팁 3: 심볼 선택과 결합**
```python
# 심볼이 선택되고 호가가 있는지 확인
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# 선택이 작동했는지 확인하기 위해 가격 대기
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} 선택됨, 호가 수신 중")
except TimeoutError:
    print(f"{symbol} 선택 실패 또는 호가 없음")
```

---

## 📚 함께 보기

- [get_price_info](get_price_info.md) - 타임아웃 없이 가격 가져오기
- [get_bid](get_bid.md) - BID 가격만 가져오기
- [get_ask](get_ask.md) - ASK 가격만 가져오기
- [get_spread](get_spread.md) - Spread만 가져오기
