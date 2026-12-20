# 심볼 사용 가능 여부 (`is_symbol_available`)

> **Sugar 메서드:** 거래 심볼이 존재하고 사용 가능한지 확인합니다.

**API 정보:**

* **메서드:** `sugar.is_symbol_available(symbol)`
* **반환값:** 심볼 존재 여부를 나타내는 불리언
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 예 | - | 확인할 거래 심볼 (예: "EURUSD") |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `bool` | 심볼이 존재하고 사용 가능하면 `True`, 그렇지 않으면 `False` |

---

## 🏛️ 핵심 사항

**기능:**

- 브로커에 심볼이 존재하는지 확인합니다
- 심볼이 현재 사용 가능한지 검증합니다
- 거래 전 빠른 검증을 합니다
- 불리언(True/False)을 반환합니다

**주요 동작:**

- 심볼이 존재하지 않으면 False를 반환합니다
- 심볼이 비활성화되어 있으면 False를 반환합니다
- 심볼 이름은 대소문자를 구분합니다
- 빠른 단일 쿼리입니다 (일괄 처리 아님)
- 심볼이 거래 가능한지는 확인하지 않습니다 (존재 여부만)

---

## ⚡ 내부 동작

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**호출 체인:**

1. Sugar가 심볼 이름으로 Service.symbol_exist()를 호출합니다
2. Service가 Account.symbol_exist()로 전달합니다
3. Account가 터미널로 gRPC 요청을 보냅니다
4. 터미널이 심볼이 존재하는지 확인합니다
5. 튜플 (exists: bool, unknown)을 반환합니다
6. Sugar가 exists 불리언을 추출하여 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## 사용 시점

**다음과 같은 경우에 `is_symbol_available()`을 사용하세요:**

- 거래 전 사용자 입력을 검증할 때
- 정보를 가져오기 전 심볼 존재를 확인할 때
- 트레이딩 루프에서 오류를 방지할 때
- 설정에서 심볼을 검증할 때
- 안전한 트레이딩 애플리케이션을 만들 때

**사용하지 말아야 할 경우:**

- 이미 심볼이 존재함을 알 때 (확인 생략)
- 전체 심볼 정보가 필요할 때 (`get_symbol_info()` 사용)
- 모든 심볼을 나열할 때 (`get_all_symbols()` 사용)
- 심볼이 하드코딩되어 유효함을 알 때

---

## 🔗 예제

### 예제 1: 거래 전 심볼 검증

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 심볼이 존재하는지 확인
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} 사용 가능")

        # 거래해도 안전함
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"주문 배치됨: {ticket}")
    else:
        print(f"{symbol}은(는) 이 브로커에서 사용할 수 없음")

# 출력:
# EURUSD 사용 가능
# 주문 배치됨: 123456789
```

### 예제 2: 사용자 입력 검증

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 사용자가 심볼 제공
    user_symbol = input("심볼 입력: ").upper()

    # 검증
    if not await sugar.is_symbol_available(user_symbol):
        print(f"오류: '{user_symbol}'은(는) 사용할 수 없음")
        print("심볼 이름을 확인하고 다시 시도하세요")
        return

    # 유효한 심볼로 계속 진행
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# 상호작용 예:
# 심볼 입력: FAKEUSD
# 오류: 'FAKEUSD'은(는) 사용할 수 없음
# 심볼 이름을 확인하고 다시 시도하세요
```

### 예제 3: 심볼 목록 검증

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

    # 사용자의 관심 목록
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # 모든 심볼 검증
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"유효한 심볼 ({len(valid_symbols)}): {valid_symbols}")
    print(f"유효하지 않은 심볼 ({len(invalid_symbols)}): {invalid_symbols}")

# 출력:
# 유효한 심볼 (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# 유효하지 않은 심볼 (1): ['FAKEUSD']
```

---

## 흔한 실수

**실수 1: 대소문자 구분**
```python
# 오류: 심볼 대소문자가 중요함
exists = await sugar.is_symbol_available("eurusd")
# 브로커가 "EURUSD"를 사용하면 False를 반환
```

**해결책:** 항상 대문자를 사용하세요
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**실수 2: 사용 가능 = 거래 가능으로 가정함**
```python
# 심볼은 존재하지만 지금 당장 거래 가능하지 않을 수 있음
if await sugar.is_symbol_available("EURUSD"):
    # 심볼이 존재하지만 다음일 수 있습니다:
    # - 시장 마감
    # - 거래 비활성화
    # - 증거금 부족
    await sugar.buy_market("EURUSD", volume=0.1)  # 여전히 실패할 수 있음
```

**해결책:** 거래 오류를 별도로 처리하세요
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"거래 실패: {e}")
```

**실수 3: 모든 작업 전에 확인함**
```python
# 중복 확인
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # 이미 검증함

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # 역시 검증함
```

**해결책:** 한 번만 확인한 후 진행하세요
```python
# 단일 검증
if await sugar.is_symbol_available("EURUSD"):
    # 이후의 모든 호출이 작동합니다
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## 프로 팁

**팁 1: 대체 심볼로 검증**
```python
async def get_symbol_with_fallback(primary, fallback):
    """기본 심볼을 시도하고, 사용 불가하면 대체합니다."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} 사용 불가, {fallback} 사용")
        return fallback
    else:
        raise ValueError(f"{primary}와 {fallback} 모두 사용 불가")

# 사용 예
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**팁 2: 일괄 검증 헬퍼**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """여러 심볼을 효율적으로 검증합니다."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# 사용 예
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"유효함: {valid}")
print(f"유효하지 않음: {invalid}")
```

**팁 3: 안전한 심볼 getter**
```python
async def get_symbol_info_safe(symbol: str):
    """존재 여부 확인과 함께 심볼 정보를 가져옵니다."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"심볼 '{symbol}'을(를) 사용할 수 없음")

    return await sugar.get_symbol_info(symbol)

# 사용 예
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"정보 가져옴: {info.name}")
except ValueError as e:
    print(f"오류: {e}")
```

---

## 📚 참고

- [get_symbol_info](get_symbol_info.md) - 완전한 심볼 정보 조회
- [get_all_symbols](get_all_symbols.md) - 사용 가능한 모든 심볼 나열
- [get_symbol_digits](get_symbol_digits.md) - 소수 자릿수 조회
