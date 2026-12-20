## order_history — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `order_history()`를 사용하여 **주어진 기간의 과거 트레이딩 데이터**를 가져오고 클라이언트 측에서 **사용자 정의 거래 분석**을 수행하는 방법을 보여줍니다.

이 시나리오에서는 다음을 계산하기 위한 원시 데이터 소스로 메서드를 사용합니다.

* 승리한 거래 수
* 손실난 거래 수
* 승률
* 총수익과 손실

모든 분석 로직은 사용자 코드에서 구현됩니다.

---

## 메서드 시그니처

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `from_dt` / `to_dt`는 히스토리를 가져올 기간을 정의합니다.
* `items_per_page=0`은 페이지네이션을 비활성화하여 모든 데이터를 한 번에 반환합니다.
* 이 메서드는 어떤 분석도 하지 않고 과거 기록을 반환합니다.

---

## 🧩 코드 예제 — 승리 거래 대 손실 거래 분석

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """승리 거래와 손실 거래를 분석합니다"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("트레이딩 통계:")
    print(f"  전체 거래: {total_trades}")
    print(f"  승리: {wins} ({win_rate:.1f}%)")
    print(f"  손실: {losses}")
    print(f"  승리 수익: ${total_win_profit:.2f}")
    print(f"  손실 수익: ${total_loss_profit:.2f}")
    print(f"  순수익: ${result['net_profit']:+.2f}")

    return result
```

이 예제는 원시 과거 데이터를 바탕으로 구축된 완전한 사용자 수준 분석 워크플로를 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ order_history 메서드 호출

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

이 단계에서는:

* 하나의 비동기 요청이 수행됩니다.
* 서버가 주어진 기간 내의 모든 과거 기록을 반환합니다.
* 필터링, 집계, 분류가 적용되지 않습니다.

결과는 **원시 과거 트레이딩 데이터**를 나타냅니다.

---

### 2️⃣ 카운터와 누산기 초기화

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

이 변수들은 사용자 로직의 일부입니다.

* API는 승/패 통계를 추적하지 않습니다.
* 모든 카운터는 직접 초기화합니다.

---

### 3️⃣ 과거 기록 순회

```python
for item in data.history_data:
```

`history_data`는 히스토리 기록의 목록입니다.

각 기록은 서로 다른 개체(주문, 체결 등)를 나타낼 수 있으므로, 무엇을 처리할지는 사용자 코드가 결정해야 합니다.

---

### 4️⃣ 체결된 거래만 필터링

```python
if item.history_deal:
```

이 예제에서는:

* 체결된 거래만 분석합니다.
* deal이 없는 기록은 건너뜁니다.

이 필터링 규칙은 전적으로 사용자가 정의합니다.

---

### 5️⃣ 수익 기준으로 거래 분류

```python
profit = item.history_deal.profit
```

그런 다음 profit 값을 분류합니다.

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API는 무엇이 승리이고 무엇이 손실인지 정의하지 않습니다.

---

### 6️⃣ 최종 통계 계산

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

엣지 케이스 처리를 포함한 모든 통계 계산은 사용자 코드에서 수행됩니다.

---

### 7️⃣ 결과 객체 구성

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

최종 분석 결과는 순수하게 클라이언트 측에서 만들어낸 구조물입니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`order_history()`**:

* 과거 트레이딩 기록을 가져옵니다.
* 기간으로 필터링합니다.
* 정렬과 페이지네이션을 지원합니다.
* 데이터를 분석하거나 집계하지 않습니다.

**사용자 코드**:

* 어떤 기록을 처리할지 선택합니다.
* 승/패 로직을 정의합니다.
* 통계를 계산합니다.
* 분석 결과를 산출합니다.

---

## 요약

이 예제는 과거 데이터를 다루는 표준 패턴을 보여줍니다.

> **원시 히스토리 가져오기 → 기록 필터링 → 결과 분석 → 통계 구성**

`order_history()` 메서드는 과거 데이터 접근을 제공하며, 모든 분석과 의사 결정 로직은 사용자 측에 남습니다.
