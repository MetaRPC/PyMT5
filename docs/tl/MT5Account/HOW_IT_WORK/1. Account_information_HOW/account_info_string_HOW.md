## account_info_string — Paano gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano kunin ang **string property ng trading account** gamit ang low-level async method na `account_info_string()`.

Ginagamit ang method para sa mga text value sa MetaTrader: pangalan ng server, pangalan ng account, deposit currency, at iba pang string parameter.

**Isang request** ang isinasagawa at **isang `str`** ang ibinabalik.

---

## Method Signature

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Mga puntos:

* Async ang method at dapat tawagin gamit ang `await`
* Tinutukoy ng `property_id` **aling string property** ang hihilingin
* Kinokontrol ng `deadline` at `cancellation_event` ang oras ng execution
* Karaniwang Python `str` ang resulta

---

## 🧩 Halimbawa ng code — Pag-verify ng koneksyon sa server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Connected to {server}, expected {expected_server}")
        return False

    print(f"[OK] Confirmed: Connected to {server}")
    return True
```

Ginagamit dito ang `account_info_string()` para makuha ang pangalan ng server at tiyakin na naka-connect sa inaasahang trading environment.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Paghingi ng string property

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Isang string property ng account ang hinihiling.

* `ACCOUNT_SERVER` ang tumutukoy **kung aling value**
* Nag-a-await ang method sa sagot
* Karaniwang Python string ang resulta

Hindi nangyayari dito:

* Walang validation ng nilalaman
* Walang normalization ng case
* Walang interpretasyon

Ibinabalik lang ng method ang text mula sa terminal.

---

### 2️⃣ Paggamit sa nakuha ng string

```python
if server.lower() != expected_server.lower():
```

Nagsisimula ang application logic.

* `server` — aktwal na pangalan ng server mula sa terminal
* `expected_server` — inaasahan ng user o strategy

Parehong lowercase para case-insensitive ang paghahambing.

---

### 3️⃣ Reaksyon sa resulta ng verification

```python
print(f"[WARNING] Connected to {server}, expected {expected_server}")
return False
```

Kapag hindi tumugma ang server:

* May warning na print
* `False` ang return

Desisyon ng application code ito. Ang `account_info_string()` mismo:

* Hindi alam kung aling server ang tama
* Hindi nagdedesisyon tungkol sa validity ng koneksyon

---

```python
print(f"[OK] Confirmed: Connected to {server}")
return True
```

Kapag tumugma:

* May kumpirmasyon na print
* `True` ang return

---

## Buod

Simple source ng string parameter ng account ang `account_info_string()` sa halimbawang ito.

Isang string ang ibinabalik; ang lahat ng verification at reaksyon ay nasa calling code.