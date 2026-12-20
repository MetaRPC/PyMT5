# 심볼 Digits 조회 (`get_symbol_digits`)

> **Sugar 메서드:** 심볼 가격의 소수 자릿수를 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_symbol_digits(symbol)`
* **반환값:** 소수점 이하 자릿수(정수)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | 소수 자릿수 (예: EURUSD는 5, USDJPY는 3, XAUUSD는 2) |

---

## 🏛️ 핵심 사항

**기능:**

- 심볼 가격의 소수 정밀도를 가져옵니다
- 가격 포매팅에 필수적입니다
- 가격 계산에 사용됩니다
- 브로커별 값입니다

**주요 동작:**

- forex 메이저는 일반적으로 5 digits (EURUSD: 1.08432)
- JPY 쌍은 일반적으로 3 digits (USDJPY: 149.385)
- 금속은 일반적으로 2 digits (XAUUSD: 2043.50)
- 올바른 가격 표시에 필요합니다
- 반올림 계산에 사용됩니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**호출 체인:**

1. Sugar가 SYMBOL_DIGITS 속성으로 Service.get_symbol_integer()를 호출합니다
2. Service가 Account.symbol_info_integer()로 전달합니다
3. Account가 속성 enum과 함께 gRPC 요청을 보냅니다
4. 터미널이 심볼의 digits 값을 가져옵니다
5. 정수(소수 자릿수)를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## 사용 시점

**다음과 같은 경우에 `get_symbol_digits()`를 사용하세요:**

- 표시용으로 가격을 포매팅할 때
- 가격을 유효한 정밀도로 반올림할 때
- 가격 차이를 계산할 때
- 가격 값을 기록할 때
- 가격 입력 검증을 만들 때

**사용하지 말아야 할 경우:**

- 이미 SymbolInfo가 있을 때 (info.digits 사용)
- digits를 아는 하드코딩된 심볼일 때
- 정확한 포매팅이 필요 없을 때
- 가격이 아닌 볼륨으로 작업할 때

---

## 🔗 예제

### 예제 1: 가격을 올바르게 포매팅

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # digits 가져오기
        digits = await sugar.get_symbol_digits(symbol)

        # 현재 가격 가져오기
        bid = await sugar.get_bid(symbol)

        # 올바른 정밀도로 포매팅
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# 출력:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### 예제 2: 가격을 유효한 정밀도로 반올림

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 사용자가 커스텀 가격을 계산함
    calculated_price = 1.084567890123  # 소수가 너무 많음

    # 유효한 정밀도 가져오기
    digits = await sugar.get_symbol_digits(symbol)

    # 유효한 정밀도로 반올림
    valid_price = round(calculated_price, digits)

    print(f"계산됨: {calculated_price}")
    print(f"반올림 ({digits} digits): {valid_price:.{digits}f}")

    # 이제 주문에 사용해도 안전함
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# 출력:
# 계산됨: 1.084567890123
# 반올림 (5 digits): 1.08457
```

### 예제 3: Pip 값 계산

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 두 가격 가져오기
    price1 = 1.08432
    price2 = 1.08567

    # pip 크기를 결정하기 위해 digits 가져오기
    digits = await sugar.get_symbol_digits(symbol)

    # 차이 계산
    diff = abs(price2 - price1)

    # digits를 기반으로 pips로 변환
    if digits == 5 or digits == 3:
        # 5자리 가격: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4자리 가격: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"가격 1: {price1:.{digits}f}")
    print(f"가격 2: {price2:.{digits}f}")
    print(f"차이: {pips:.1f} pips")

# 출력:
# EURUSD (5 digits):
# 가격 1: 1.08432
# 가격 2: 1.08567
# 차이: 13.5 pips
```

---

## 흔한 실수

**실수 1: digits 하드코딩**
```python
# 오류: digits는 브로커마다 다를 수 있음
price = 1.08432
formatted = f"{price:.5f}"  # 5 digits로 가정

# 일부 브로커에서는 작동하지만 다른 브로커에서는 실패
```

**해결책:** 항상 동적으로 가져오세요
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**실수 2: digits와 point를 혼동함**
```python
# 오류: digits != point 값
digits = await sugar.get_symbol_digits("EURUSD")  # 5를 반환

# 이것은 point(0.00001)와 같지 않습니다
point = 10 ** -digits  # 0.00001 ✓
```

**해결책:** point에는 SymbolInfo를 사용하세요
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**실수 3: 잘못된 소수 구분 기호 사용**
```python
# 시스템 locale이 쉼표를 사용할 수 있음
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # 일부 locale에서는 "1,08432"로 출력될 수 있음

# MT5는 쉼표가 아닌 점을 기대합니다
```

**해결책:** 점 구분 기호를 강제하세요
```python
# MT5에는 항상 점을 사용
formatted = f"{price:.{digits}f}".replace(',', '.')

# 또는 명시적 포매팅 사용
formatted = "{:.{}f}".format(price, digits)
```

---

## 프로 팁

**팁 1: 가격 포매터 헬퍼**
```python
async def format_price(sugar, symbol, price):
    """심볼에 맞는 올바른 정밀도로 가격을 포매팅합니다."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# 사용 예
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**팁 2: 가격 검증기**
```python
async def validate_price_precision(sugar, symbol, price):
    """가격의 정밀도가 유효한지 확인합니다."""
    digits = await sugar.get_symbol_digits(symbol)

    # 유효한 정밀도로 반올림
    rounded = round(price, digits)

    # 변경되었는지 확인
    if rounded != price:
        print(f"경고: 가격 {price}이(가) {rounded:.{digits}f}로 반올림됨")
        return rounded

    return price

# 사용 예
price = 1.084567890  # 소수가 너무 많음
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**팁 3: 다중 심볼 가격 표**
```python
async def price_table(sugar, symbols):
    """여러 심볼의 포매팅된 가격을 표시합니다."""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# 사용 예
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# 출력:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 참고

- [get_symbol_info](get_symbol_info.md) - 전체 심볼 정보 조회 (digits 포함)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - 현재 BID 가격 조회
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - 현재 ASK 가격 조회
