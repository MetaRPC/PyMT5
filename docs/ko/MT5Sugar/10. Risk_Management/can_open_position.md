# 포지션 개설 가능 여부 (`can_open_position`)

> **Sugar 메서드:** 지정한 파라미터로 포지션을 열 수 있는지 검증합니다.

**API 정보:**

* **메서드:** `sugar.can_open_position(symbol, volume)`
* **반환값:** (can_open: bool, reason: str) 튜플
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 예 | - | 거래 심볼 (예: "EURUSD") |
| `volume` | `float` | 예 | - | 포지션 볼륨(lots) |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `Tuple[bool, str]` | 첫 번째 요소: 열 수 있으면 True, 그렇지 않으면 False. 두 번째 요소: reason 문자열 ("OK" 또는 오류 설명) |

---

## 🏛️ 핵심 사항

**기능:**

- 실제 배치 전에 주문을 검증합니다
- 증거금 요구사항을 확인합니다
- 심볼 사용 가능 여부를 확인합니다
- 볼륨 제약을 확인합니다
- 이유와 함께 검증 결과를 반환합니다

**주요 동작:**

- 현재 ASK 가격으로 BUY 주문을 시뮬레이션합니다
- 실제로 주문을 배치하지 않습니다
- MT5의 order_check 함수를 사용합니다
- 튜플 (success, message)을 반환합니다
- return code 0 = OK
- 0이 아닌 코드 = 검증 실패

---

## ⚡ 내부 동작

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**호출 체인:**

1. Sugar가 현재 가격을 위해 Service.get_symbol_tick()을 호출합니다
2. Sugar가 BUY 주문으로 MrpcMqlTradeRequest를 생성합니다
3. Sugar가 요청을 OrderCheckRequest로 감쌉니다
4. Sugar가 Service.check_order()를 호출합니다
5. Service가 Account.order_check()로 전달합니다
6. Account가 주문 확인 gRPC 요청을 보냅니다
7. 터미널이 주문 파라미터를 검증합니다
8. code와 comment를 담은 결과를 반환합니다
9. Sugar가 튜플 (success: bool, reason: str)을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## 사용 시점

**다음과 같은 경우에 `can_open_position()`을 사용하세요:**
- 배치 전에 주문을 검증할 때
- 증거금 가용성을 확인할 때
- 트레이딩 시스템에서 사전 점검을 할 때
- 오류를 방지할 때
- 안전한 트레이딩 애플리케이션을 만들 때

**사용하지 말아야 할 경우:**
- 주문이 성공할 것이라고 이미 확신할 때
- 성능이 중요할 때 (추가 호출이 발생함)
- 주문 검증이 중복될 때
- 데모 계좌로 테스트할 때

---

## 🔗 예제

### 예제 1: 열기 전에 검증

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # 열 수 있는지 확인
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"검증 통과: {reason}")

        # 열어도 안전함
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"주문 열림: {ticket}")
    else:
        print(f"포지션을 열 수 없음: {reason}")

# 출력:
# 검증 통과: OK
# 주문 열림: 123456789
```

### 예제 2: 거래 전 증거금 확인

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 큰 포지션을 열고자 함
    desired_volume = 10.0

    # 가능한지 확인
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"{desired_volume} lots를 열 수 없음: {reason}")

        # 더 작은 크기 시도
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"{volume} lots를 열 수 있음")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"열림: {ticket}")
                break
    else:
        print(f"전체 {desired_volume} lots를 열 수 있음")

# 출력:
# 10.0 lots를 열 수 없음: Check failed: code=1
# 2.0 lots를 열 수 있음
# 열림: 123456789
```

### 예제 3: 여러 심볼 검증

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 여러 심볼 확인
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("거래 가능한 심볼 확인 중:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\n거래 가능 ({len(tradable)}): {tradable}")
    print(f"거래 불가 ({len(not_tradable)}): {not_tradable}")
```

---

## 흔한 실수

**실수 1: 자세한 오류 메시지를 기대함**
```python
# 오류: reason 문자열이 그다지 상세하지 않을 수 있음
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # 단지 "Check failed: code=1"일 수 있음
```

**해결책:** 특정 조건을 별도로 확인하세요
```python
# 증거금을 별도로 확인
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"증거금 부족: ${margin_needed:.2f} 필요, ${free_margin:.2f} 보유")
```

**실수 2: 검증이 성공을 보장한다고 가정함**
```python
# 검증은 통과했지만 주문이 여전히 실패할 수 있음
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # 확인과 실행 사이에 시장 상황이 바뀔 수 있습니다
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # 여전히 실패할 수 있음
```

**해결책:** 주문 오류를 처리하세요
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"검증에도 불구하고 주문 실패: {e}")
```

**실수 3: BUY 주문만 검증함**
```python
# can_open_position은 BUY 주문만 확인합니다
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# 하지만 SELL을 열고 싶을 수 있습니다
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**해결책:** 증거금 관점에서 검증은 방향에 무관합니다
```python
# 증거금 목적으로는 BUY/SELL 검증이 비슷합니다
# 볼륨과 증거금 요구사항이 동일합니다
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # 어느 방향이든 작동해야 함
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## 프로 팁

**팁 1: 안전한 거래 wrapper**
```python
async def safe_buy_market(sugar, symbol, volume):
    """검증과 함께 BUY 포지션을 엽니다."""
    # 먼저 검증
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"포지션을 열 수 없음: {reason}")

    # 포지션 열기
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# 사용 예
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"열림: {ticket}")
except ValueError as e:
    print(f"오류: {e}")
```

**팁 2: 거래 가능한 최대 볼륨 찾기**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """열 수 있는 최대 볼륨을 찾습니다."""
    volume = start_volume

    # 최대값을 위한 이진 탐색
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # 절반 시도
        volume = volume / 2

    return 0.01  # 최소값

# 사용 예
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"최대 볼륨: {max_vol} lots")
```

**팁 3: 거래 전 검증 체크리스트**
```python
async def validate_trade(sugar, symbol, volume):
    """완전한 거래 검증."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # 확인 1: 심볼 존재
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "심볼을 사용할 수 없음"

    # 확인 2: 포지션 개설 가능
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"검증 실패: {reason}"

    # 확인 3: 증거금 확인
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"증거금 부족: ${margin_needed:.2f} 필요, ${free_margin:.2f} 사용 가능"

    return checks, "모든 확인 통과"

# 사용 예
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"검증: {message}")
print(f"확인 항목: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 참고

- [calculate_required_margin](calculate_required_margin.md) - 필요 증거금 계산
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - 사용 가능한 증거금 확인
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY 포지션 열기
- [calculate_position_size](calculate_position_size.md) - 안전한 포지션 크기 계산
