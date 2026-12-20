## account_summary — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `account_summary()`를 사용하여 **트레이딩 계좌 요약**을 가져오는 방법을 보여줍니다.

특정 값 하나를 반환하는 `account_info_*` 메서드와 달리, `account_summary()`는 **서로 관련된 여러 계좌 파라미터를 한 번에** 필요로 할 때 사용합니다.

이 메서드는 **한 번의 요청**을 수행하고 미리 수집된 계좌 상태 데이터를 담은 객체를 반환합니다.

---

## 메서드 시그니처

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 반드시 `await`로 호출해야 합니다.
* `deadline`과 `cancellation_event` 매개변수는 실행 시간을 제어합니다.
* 이 메서드는 단일 필드가 아니라 **값의 집합**을 반환하므로 `property_id`를 받지 않습니다.

---

## 🧩 코드 예제 — 트레이딩 리스크 평가

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # 리스크 요인 계산
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # 리스크 점수
    if leverage > 200:
        risk = "높음"
    elif leverage > 100:
        risk = "보통"
    else:
        risk = "낮음"

    # 현재 손실 확인
    if equity < balance * 0.9:
        risk = "높음"

    print(f"리스크 평가: {risk}")
    print(f"  레버리지: 1:{leverage}")
    print(f"  잔고: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

이 예제에서 `account_summary()`는 현재 계좌 상태를 가져온 뒤 트레이딩 리스크 수준을 평가하는 데 사용됩니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 계좌 요약 데이터 가져오기

```python
summary = await account.account_summary()
```

이 단계에서는 하나의 비동기 호출이 수행됩니다.

* 이 메서드는 계좌 전체 상태를 요청합니다.
* 결과는 `summary` 객체입니다.
* 개별 필드를 읽기 위해 API를 다시 호출할 필요가 없습니다.

이 줄 이후로는 필요한 모든 데이터를 이미 로컬에서 사용할 수 있습니다.

---

### 2️⃣ Summary에서 값 추출

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

여기서는 서버 통신이 일어나지 않습니다.

* `summary`는 일반적인 Python 객체입니다.
* 값은 속성으로 접근할 수 있습니다.
* 필드를 읽는 것은 로컬 연산입니다.

각 줄은 이미 가져온 계좌 상태 스냅샷에서 필요한 파라미터를 추출할 뿐입니다.

---

### 3️⃣ 레버리지 기반 초기 리스크 평가

```python
if leverage > 200:
    risk = "높음"
elif leverage > 100:
    risk = "보통"
else:
    risk = "낮음"
```

리스크 평가를 위한 애플리케이션 로직이 시작됩니다.

* 레버리지 값만 사용됩니다.
* 임계값이 정의됩니다.
* 기본 리스크 수준이 선택됩니다.

이 임계값들은 사용자 로직의 일부이며 API 동작과는 관련이 없습니다.

---

### 4️⃣ 현재 손실에 대한 추가 확인

```python
if equity < balance * 0.9:
    risk = "높음"
```

두 번째 확인이 초기 평가를 보완합니다.

* 현재 equity를 잔고와 비교합니다.
* 손실이 지정된 임계값을 넘으면 리스크가 상향됩니다.

여기서는 특별한 규칙 없이 일반적인 산술 비교를 사용합니다.

---

### 5️⃣ 출력과 결과 반환

```python
print(f"리스크 평가: {risk}")
...
return risk
```

함수의 마지막에서는:

* 최종 리스크 평가가 출력됩니다.
* 리스크 수준의 문자열 값이 반환됩니다.

이 결과로 다음에 무엇을 할지는 호출하는 코드에 달려 있습니다.

---

## 요약

이 예제에서 `account_summary()`는 **계좌 상태 스냅샷**의 소스로 사용됩니다.

한 번의 API 호출로 서로 관련된 파라미터 집합이 반환되며, 그 후 모든 분석과 의사 결정 로직은 추가 서버 요청 없이 로컬에서 실행됩니다.
