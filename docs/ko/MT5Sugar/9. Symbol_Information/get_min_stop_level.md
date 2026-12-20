# 최소 Stop Level 조회 (`get_min_stop_level`)

> **Sugar 메서드:** Stop Loss와 Take Profit에 허용되는 최소 거리를 points 단위로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_min_stop_level(symbol)`
* **반환값:** 최소 stop level(points, 정수)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 예 | - | 거래 심볼 (예: "EURUSD") |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `int` | 최소 stop level(points, 0이면 제한 없음) |

---

## 🏛️ 핵심 사항

**기능:**

- 가격과 SL/TP 사이에 허용되는 최소 거리를 가져옵니다
- 값을 points 단위로 반환합니다 (pips 아님)
- SL/TP 배치를 검증하는 데 사용됩니다
- 브로커가 정의한 제한입니다

**주요 동작:**

- 최소 제한이 없으면 0을 반환합니다
- 값은 points 단위입니다 (EURUSD: 1 point = 0.00001)
- 동일한 최소값이 SL과 TP 모두에 적용됩니다
- 오픈 가격이 아닌 현재 가격으로부터 측정됩니다
- 이를 위반하면 거래가 거부됩니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**호출 체인:**

1. Sugar가 SYMBOL_TRADE_STOPS_LEVEL 속성으로 Service.get_symbol_integer()를 호출합니다
2. Service가 Account.symbol_info_integer()로 전달합니다
3. Account가 속성 enum과 함께 gRPC 요청을 보냅니다
4. 터미널이 심볼의 최소 stop level을 가져옵니다
5. points 단위의 정수 값을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## 사용 시점

**다음과 같은 경우에 `get_min_stop_level()`을 사용하세요:**

- 주문 배치 전 SL/TP를 검증할 때
- 안전한 SL/TP 거리를 계산할 때
- 주문 검증 로직을 만들 때
- 자동 매매에서 오류를 방지할 때
- SL/TP를 브로커 요구사항에 맞게 조정할 때

**사용하지 말아야 할 경우:**

- 브로커에 제한이 없을 때 (어차피 0을 반환)
- 이미 최소 레벨을 알고 있을 때
- 주문에 SL/TP를 사용하지 않을 때
- SL/TP 없이 시장가 주문만 할 때

---

## 🔗 예제

### 예제 1: 최소 Stop Level 확인

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 최소 stop level 가져오기
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: 최소 stop level 제한 없음")
    else:
        print(f"{symbol}: 최소 stop level = {min_level} points")

        # points를 가격으로 변환하기 위해 심볼 정보 가져오기
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"최소 SL/TP 거리: {min_distance:.{info.digits}f}")

# 출력:
# EURUSD: 최소 stop level = 20 points
# 최소 SL/TP 거리: 0.00020
```

### 예제 2: 주문 전 SL/TP 검증

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 현재 가격과 최소 레벨 가져오기
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # 가격에서 10 points 떨어진 SL 원함
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # 검증
    if min_level > 0 and desired_sl_points < min_level:
        print(f"오류: SL이 가격에 너무 가까움")
        print(f"원하는 값: {desired_sl_points} points")
        print(f"최소값: {min_level} points")

        # 최소값으로 조정
        adjusted_sl = bid - (min_level * info.point)
        print(f"조정된 SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL 검증 통과")

        # 주문을 배치해도 안전함
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# 출력:
# 오류: SL이 가격에 너무 가까움
# 원하는 값: 10 points
# 최소값: 20 points
# 조정된 SL: 1.08412
```

### 예제 3: 안전한 SL/TP 계산기

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 요구사항 가져오기
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # 사용자가 50 pips SL/TP를 원함
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # 최소값과 비교
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"{desired_pips}에서 {actual_points/10} pips로 조정됨 (브로커 최소값)")

    # BUY 주문의 SL/TP 계산
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"진입: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # 주문 배치
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"주문 배치됨: {ticket}")
```

---

## 흔한 실수

**실수 1: points와 pips를 혼동함**
```python
# 오류: min_level은 pips가 아닌 points 단위
min_level = await sugar.get_min_stop_level("EURUSD")
# 2(pips)가 아닌 20(points)을 반환

# 20 points 대신 20 pips 떨어진 SL 설정
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # 틀림! 너무 멀음
```

**해결책:** points를 직접 사용하세요
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# 올바름: min_level은 이미 points 단위
sl = bid - (min_level * info.point)
```

**실수 2: 0을 확인하지 않음**
```python
# 항상 최소값이 존재한다고 가정
min_level = await sugar.get_min_stop_level("EURUSD")

# 0을 반환하면 최소값이 필요 없음
# 검증 로직이 실패할 수 있습니다
if desired_points < min_level:  # min_level=0이면 항상 False
    print("너무 가까움")
```

**해결책:** 0을 명시적으로 확인하세요
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"너무 가까움, 최소값은 {min_level} points")
```

**실수 3: 현재 가격 대신 오픈 가격 사용**
```python
# 오류: 최소값은 오픈 가격이 아닌 현재 가격으로부터 계산됨
open_price = 1.08500
sl = open_price - (min_level * info.point)

# 현재 가격이 움직였다면 이 SL이 최소값을 위반할 수 있습니다
```

**해결책:** 항상 현재 시장 가격을 사용하세요
```python
# BUY 포지션의 경우 (BID와 비교)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL 포지션의 경우 (ASK와 비교)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## 프로 팁

**팁 1: SL/TP 검증 헬퍼**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """SL/TP가 최소 거리 요구사항을 충족하는지 검증합니다."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # 제한 없음

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL 확인
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL이 너무 가까움: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP 확인
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP가 너무 가까움: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# 사용 예
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**팁 2: 최소값으로 자동 조정**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """SL/TP가 최소 요구사항을 충족하도록 보장합니다."""
    min_level = await sugar.get_min_stop_level(symbol)

    # 원하는 값과 최소값 중 큰 값 사용
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"{desired_points}에서 {actual_points} points로 조정됨 (브로커 최소값)")

    return actual_points

# 사용 예
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**팁 3: points를 가격으로 변환하는 헬퍼**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """최소 거리를 보장하며 SL/TP 가격을 계산합니다."""
    # 최소값을 가져와 조정
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# 사용 예
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"진입: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 참고

- [get_symbol_info](get_symbol_info.md) - point 값을 포함한 심볼 파라미터 조회
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP와 함께 BUY 열기
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 포지션의 SL/TP 수정
