## account_info_double — Paano gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano kunin ang **isang partikular na numeric property ng account** gamit ang low-level async method na `account_info_double()`.

Idinisenyo ang method para humiling ng **eksaktong isang value ng account** na naka-store bilang floating-point (hal., balance, equity, margin level).

Gumagawa ito ng **isang request** at nagbabalik ng **isang `float`**.

Walang aggregation, validation, o trading logic sa method mismo.

Sa madaling salita:

> Humihiling lang ang method ng *"ibigay mo ang numeric property ng account na ito"*
> at ibinabalik ang resulta bilang karaniwang Python `float`.

---

## Method Signature

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Mga puntos:**

* **Async** ang method at dapat tawagin gamit ang `await`.
* Tinutukoy ng `property_id` **aling property ng account** ang hihilingin.
* Kinokontrol ng `deadline` at `cancellation_event` ang **oras ng pagtawag**.
* Ang return ay karaniwang Python `float`.

---

## 🧩 Halimbawa ng code — Suriin ang margin level bago mag-trade

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

Sa halimbawang ito, ginagamit ang `account_info_double()` bilang **building block** para sa simpleng safety check bago magbukas ng trade.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Pagtawag sa method

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Isang request lang ang ginagawa para sa isang numeric property ng account.

* `ACCOUNT_MARGIN_LEVEL` ang tumutukoy **kung aling value** ang kukunin
* Nag-a-await ang method sa sagot ng terminal
* Kapag matagumpay, `float` ang ibinabalik

Sa yugtong ito:

* walang validation
* walang interpretasyon ng value
* eksaktong bilang mula sa terminal ang ibinabalik

---

### 2️⃣ Paggamit ng return value

```python
print(f"Margin Level: {margin_level:.2f}%")
```

Karaniwang numerong Python ang return.

* walang protobuf object
* walang nested structure
* hindi kailangan ng karagdagang parsing

Puwede agad gamitin sa kalkulasyon, log, o kondisyon.

---

### 3️⃣ Paglalapat ng business logic

```python
if margin_level < min_level:
    raise ValueError(...)
```

Pagkatapos makuha ang numero, nagsisimula ang **logic ng application mo**.

* `margin_level` — value mula sa `account_info_double()`
* `min_level` — threshold mula sa strategy o risk management

Dalawang numero lang ang inihahambing:

* kapag mababa ang margin level — ititigil ang execution
* kapag OK ang kondisyon — matagumpay ang function

Hangganan ng responsibilidad:

* **`account_info_double()` — numero lang ang ibinabalik**
* ang paghahambing at reaksyon **hindi bahagi ng API**

Ganito dapat gamitin ang low-level method — pinagkukunan ng data, at sa ibabaw nito ang sarili mong strategy logic.

---

## Ano ang ginagawa ng method na ito

* Humihiling ng **isang numeric property ng account**
* Gumagawa ng **isang async call**
* Nagbabalik ng **isang `float`**

Karaniwang gamit:

* suri sa balance
* subaybay sa equity
* kontrol sa margin at free margin
* kondisyon sa risk management

---

## Buod

* Low-level **getter** ang `account_info_double()` para sa numeric property ng account.
* **Isang property** bawat tawag.
* Malinis na Python `float` ang ibinabalik, handa nang gamitin.
* Nasa calling code ang lahat ng decision logic.