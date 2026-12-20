## account_info_string — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `account_info_string()`을 사용하여 **트레이딩 계좌의 문자열 속성**을 가져오는 방법을 보여줍니다.

이 메서드는 MetaTrader에서 문자열로 표현되는 값을 요청하는 데 사용됩니다. 서버 이름, 계좌 이름, 입금 통화, 그 밖의 텍스트 파라미터 등이 여기에 해당합니다.

이 메서드는 **한 번의 요청**을 수행하고 **문자열 값 하나(`str`)**를 반환합니다.

---

## 메서드 시그니처

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

핵심 포인트:

* 이 메서드는 비동기이며 반드시 `await`로 호출해야 합니다.
* `property_id`는 **어떤 문자열 속성**을 요청할지 지정합니다.
* `deadline`과 `cancellation_event`는 실행 시간을 제어합니다.
* 결과는 일반적인 Python 문자열(`str`)로 반환됩니다.

---

## 🧩 코드 예제 — 서버 연결 확인

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server}에 연결됨, 기대값은 {expected_server}")
        return False

    print(f"[OK] 확인됨: {server}에 연결됨")
    return True
```

이 예제에서 `account_info_string()`은 서버 이름을 가져온 뒤 계좌가 기대한 트레이딩 환경에 연결되어 있는지 확인하는 데 사용됩니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 문자열 속성 요청

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

이 단계에서는 계좌의 문자열 속성 하나를 요청합니다.

* `ACCOUNT_SERVER`는 **어떤 값을 가져올지** 지정합니다.
* 이 메서드는 응답을 비동기적으로 기다립니다.
* 결과는 일반적인 Python 문자열입니다.

여기서 일어나지 **않는** 일:

* 문자열 내용에 대한 검증 없음
* 대소문자 정규화 없음
* 값 해석 없음

이 메서드는 터미널에서 받은 텍스트 값을 그대로 반환할 뿐입니다.

---

### 2️⃣ 가져온 문자열 다루기

```python
if server.lower() != expected_server.lower():
```

값을 받은 후에는 사용자 애플리케이션 로직이 시작됩니다.

이 예제에서는:

* `server` — 터미널에서 받은 실제 서버 이름
* `expected_server` — 사용자나 전략이 기대하는 서버 이름

비교를 대소문자 구분 없이 하기 위해 두 값 모두 소문자로 변환합니다.

---

### 3️⃣ 확인 결과에 반응하기

```python
print(f"[WARNING] {server}에 연결됨, 기대값은 {expected_server}")
return False
```

서버가 일치하지 않으면:

* 경고가 출력됩니다.
* 함수가 `False`를 반환합니다.

이것은 애플리케이션 코드에서 의도적으로 내리는 결정입니다. `account_info_string()` 메서드 자체는:

* 어떤 서버가 올바른지 알지 못합니다.
* 연결 유효성에 대해 어떤 결정도 내리지 않습니다.

---

```python
print(f"[OK] 확인됨: {server}에 연결됨")
return True
```

서버가 일치하면:

* 확인 메시지가 출력됩니다.
* 함수가 `True`를 반환합니다.

---

## 요약

이 예제에서 `account_info_string()`은 문자열 계좌 파라미터의 간단한 소스로 사용됩니다.

이 메서드는 문자열 값 하나를 반환하며, 모든 확인 로직과 결과에 대한 반응은 전적으로 호출하는 코드 안에 있습니다.
