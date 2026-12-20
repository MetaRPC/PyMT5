# Balance 프로퍼티 (`balance`)

> **비동기 프로퍼티:** `get_balance()`의 대체 구문입니다.

**API 정보:**

* **프로퍼티:** `await sugar.balance`
* **반환:** 현재 잔고 (`float`)
* **계층:** HIGH (MT5Sugar)

---

## 프로퍼티 시그니처

```python
@property
async def balance(self) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| *없음* | - | 필요한 파라미터 없음 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `balance` | `float` | 현재 계좌 잔고 |

---

## 🏛️ 핵심 사항

* **무엇인가:** 잔고를 가져오는 Python 프로퍼티 구문입니다.
* **왜 사용하는가:** `get_balance()`보다 더 깔끔하고 Pythonic한 구문입니다.
* **차이점:** `await sugar.balance`와 `await sugar.get_balance()` - 둘은 동일합니다.

---

## ⚡ 내부 동작

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**일어나는 일:**

1. **프로퍼티:** `get_balance()` 메서드로 전달합니다
2. **동일한 체인:** `get_balance()`를 직접 호출하는 것과 동일합니다

**관련 파일:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## 사용 시점

**더 깔끔한 구문** - 프로퍼티 스타일을 선호할 때

**빠른 접근** - 잔고 확인을 위한 더 짧은 코드

**Pythonic한 코드** - 더 자연스러운 Python 구문

---

## 🔗 사용 예제

### 1) 프로퍼티 vs 메서드 구문

```python
# 프로퍼티 사용 (더 깔끔함)
balance = await sugar.balance
print(f"잔고: ${balance:.2f}")

# 메서드 사용 (전통적)
balance = await sugar.get_balance()
print(f"잔고: ${balance:.2f}")

# 둘은 동일함
```

---

### 2) 표현식에서 사용

```python
# 프로퍼티 구문이 더 깔끔해 보임
if await sugar.balance < 1000:
    print("잔고 부족")

# vs 메서드 구문
if await sugar.get_balance() < 1000:
    print("잔고 부족")
```

---

### 3) 여러 프로퍼티를 함께 사용

```python
# 프로퍼티로 매우 깔끔하게
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"잔고: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"수익:  ${profit:+.2f}")
```

---

## 관련 프로퍼티

**다른 비동기 프로퍼티:**

* `equity` - 현재 equity
* `margin` - 사용 증거금
* `free_margin` - 여유 증거금
* `margin_level` - 증거금 유지율 %
* `profit` - 미실현 손익

**동등한 메서드:**

* `get_balance()` - 같은 결과, 다른 구문
* `get_account_info()` - 모든 계좌 데이터를 한 번에 가져오기

---

## 흔한 실수

### 1) await 누락

```python
# 잘못됨 - await 누락
balance = sugar.balance  # 코루틴을 반환함!

# 올바름 - 프로퍼티는 항상 await
balance = await sugar.balance
```

### 2) 프로퍼티에 값을 설정하려고 시도

```python
# 잘못됨 - 프로퍼티는 읽기 전용
sugar.balance = 10000  # 허용되지 않음!

# 프로퍼티는 읽기 전용입니다
balance = await sugar.balance  # 올바름
```

---

## 유용한 팁

1. **스타일을 선택하세요** - 프로퍼티 vs 메서드 - 둘 다 동일하게 작동합니다

2. **여전히 비동기** - 메서드와 마찬가지로 프로퍼티도 await해야 합니다

3. **읽기 전용** - 프로퍼티를 통해 값을 설정할 수 없습니다

4. **IDE 지원** - 프로퍼티는 자동 완성에 표시됩니다

5. **get_account_info() 사용** - 여러 값에 대해 더 효율적입니다

---

## 📚 함께 보기

- [get_balance](get_balance.md) - 메서드 스타일로 잔고에 접근
- [get_equity](get_equity.md) - equity 가져오기 (잔고 + 미실현 손익)
