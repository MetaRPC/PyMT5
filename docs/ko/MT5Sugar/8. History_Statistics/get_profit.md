# 과거 수익 조회 (`get_profit`)

> **Sugar 메서드:** 지정한 기간의 총 실현 손익을 계산합니다.

**API 정보:**

* **메서드:** `sugar.get_profit(period, from_date, to_date)`
* **반환값:** 총 수익(float)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | 아니오 | `Period.TODAY` | 기간 enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | 아니오 | `None` | 시작 날짜 (period=CUSTOM이면 필수) |
| `to_date` | `Optional[date]` | 아니오 | `None` | 종료 날짜 (period=CUSTOM이면 필수) |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `float` | 계좌 통화 기준 총 실현 손익 (양수 = 수익, 음수 = 손실) |

---

## 🏛️ 핵심 사항

**기능:**

- 기간 내 종료된 포지션을 가져옵니다
- 모든 체결의 profit 필드를 합산합니다
- 총 실현 P&L을 반환합니다
- 체결이 없으면 0.0을 반환합니다

**주요 동작:**

- 종료된 포지션만 (실현 수익)
- 수익과 손실을 모두 포함합니다
- 수수료/swap을 차감하지 않습니다 (순액은 `get_daily_stats` 사용)
- 체결이 없으면 0.0을 반환합니다 (None 아님)

---

## ⚡ 내부 동작

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**호출 체인:**

1. Sugar가 포지션을 가져오기 위해 get_deals()를 호출합니다
2. Sugar가 모든 포지션의 order.profit 필드를 합산합니다
3. 총합을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- get_deals 호출: `src/pymt5/mt5_sugar.py:1437`

---

## 편의 메서드

다음 메서드들은 모두 내부적으로 서로 다른 기간으로 `get_profit()`을 호출합니다:

```python
# 오늘의 수익
profit = await sugar.get_profit_today()
# 다음과 동일: await sugar.get_profit(Period.TODAY)

# 이번 주의 수익 (월요일부터 오늘까지)
profit = await sugar.get_profit_this_week()
# 다음과 동일: await sugar.get_profit(Period.THIS_WEEK)

# 이번 달의 수익
profit = await sugar.get_profit_this_month()
# 다음과 동일: await sugar.get_profit(Period.THIS_MONTH)

# 사용자 지정 날짜 범위
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 사용 시점

**다음과 같은 경우에 `get_profit()`을 사용하세요:**

- 기간별 수익을 빠르게 확인할 때
- 일간/주간/월간 성과를 추적할 때
- 기간 간 수익성을 비교할 때
- 성과 보고서를 작성할 때

**사용하지 말아야 할 경우:**

- 체결 상세 정보가 필요할 때 (`get_deals()` 사용)
- 수수료/swap 내역이 필요할 때 (`get_daily_stats()` 사용)
- floating 수익이 필요할 때 (`get_total_profit()` 사용)

---

## 🔗 예제

### 예제 1: 오늘의 성과

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 오늘의 수익 가져오기
    profit = await sugar.get_profit(Period.TODAY)
    # 또는: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"오늘의 수익: ${profit:.2f}")
    elif profit < 0:
        print(f"오늘의 손실: ${abs(profit):.2f}")
    else:
        print("손익분기점 또는 오늘 거래 없음")

# 출력:
# 오늘의 수익: $125.50
```

### 예제 2: 주간 진행 추적

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 이번 주의 수익 가져오기
    weekly = await sugar.get_profit_this_week()

    # 백분율 계산을 위해 잔고 가져오기
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"이번 주 성과:")
    print(f"  수익: ${weekly:.2f}")
    print(f"  수익률: {weekly_pct:+.2f}%")
```

### 예제 3: 월간 비교

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 최근 3개월 비교
    months = [
        ("1월", date(2024, 1, 1), date(2024, 1, 31)),
        ("2월", date(2024, 2, 1), date(2024, 2, 29)),
        ("3월", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("월간 성과:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# 출력:
# 월간 성과:
#   1월: $+250.30
#   2월: $-45.20
#   3월: $+180.50
```

---

## 흔한 실수

**실수 1: floating 수익과 혼동함**
```python
# get_profit() = 실현 수익 (종료된 포지션)
realized = await sugar.get_profit_today()

# get_total_profit() = floating 수익 (열린 포지션)
floating = await sugar.get_total_profit()

# 둘은 다릅니다!
print(f"실현: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**실수 2: 0 대신 None을 기대함**
```python
# 거래가 없으면 None이 아닌 0.0을 반환합니다
profit = await sugar.get_profit_today()

if profit:  # 0.0은 falsy이지만 유효함
    print("손익 발생")
```

**해결책:** 명시적으로 비교하세요
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"수익: ${profit:.2f}")
elif profit < 0:
    print(f"손실: ${abs(profit):.2f}")
else:
    print("거래 없음 또는 손익분기점")
```

**실수 3: 수수료/swap을 고려하지 않음**
```python
# get_profit()은 order.profit 필드만 합산합니다
# 수수료와 swap을 별도로 차감하지 않습니다
profit = await sugar.get_profit_today()
# 이것은 순액이 아닌 gross 수익입니다
```

**해결책:** 내역은 get_daily_stats를 사용하세요
```python
stats = await sugar.get_daily_stats()
print(f"Gross 수익: ${stats.total_profit:.2f}")
print(f"수수료: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"순수익: ${stats.net_profit:.2f}")
```

---

## 프로 팁

**팁 1: 일일 수익 목표**
```python
# 일일 수익 목표 설정
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"목표 도달: ${profit:.2f}")

    # 당일 거래 중단
    await sugar.close_all_positions()
```

**팁 2: 오늘과 어제 비교**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"오늘: ${today:.2f}")
print(f"어제: ${yesterday:.2f}")
print(f"변화: ${change:+.2f}")
```

**팁 3: 요일별 수익**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """요일별 평균 수익을 계산합니다."""
    from collections import defaultdict

    # 지난달 데이터 가져오기
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=월, 6=일
        by_weekday[weekday].append(deal.profit)

    days = ['월', '화', '수', '목', '금', '토', '일']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} 평균")
```

---

## 📚 참고

- [get_deals](get_deals.md) - 과거 체결(포지션) 조회
- [get_daily_stats](get_daily_stats.md) - 수수료/swap을 포함한 종합 일일 통계
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating 수익 (열린 포지션)
