## account_info_integer — Paano gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano kunin ang **integer property ng account** gamit ang low-level async method na `account_info_integer()`.

Ginagamit ang method para sa mga value na integer sa MetaTrader: kung pinapayagan ang trading, laki ng leverage, login ng account, trade mode, at iba pang flag o parameter.

Hindi tulad ng `account_info_double()`, palaging **`int`** ang ibinabalik ng method na ito.

---

## Method Signature

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Mga puntos:**

* Async ang method; tawagin gamit ang `await`.
* Tinutukoy ng `property_id` **aling integer property** ang hihilingin.
* Kinokontrol ng `deadline` at `cancellation_event` ang oras ng pagtawag.
* Karaniwang Python `int` ang resulta.

---

## 🧩 Halimbawa ng code — Pre-validation ng account bago mag-trade

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Check: is trading allowed on the account
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading is disabled on this account")
        return False

    # Check: is leverage configured correctly
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Invalid leverage setting")
        return False

    print(f"[OK] Account ready to trade (Leverage: 1:{leverage})")
    return True
```

Ginagamit dito ang `account_info_integer()` bilang pinagkukunan ng **mga flag at parameter** para sa batayang validation bago mag-trade.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Pagsuri kung pinapayagan ang trading

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Isang integer property lang ang hinihiling — flag kung pinapayagan ang trading.

* Isang async call ang isinasagawa
* `int` ang return

Sa praktika, ginagamit ito bilang boolean flag:

* `0` — naka-disable ang trading
* non-zero — pinapayagan ang trading

**Hindi ini-interpret** ng method mismo ang value — numero lang ang ibinibalik.

---

### 2️⃣ Paggamit sa application logic

```python
if not trade_allowed:
    print("[ERROR] Trading is disabled on this account")
    return False
```

Nagsisimula ang user logic:

* Ginagamit ang value mula sa `account_info_integer()` sa kondisyon
* Kapag naka-disable ang trading, humihinto ang function

Labas na ito sa responsibilidad ng low-level API.

---

### 3️⃣ Pagsuri sa leverage

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Pangalawang tawag sa parehong method, ibang `property_id`.

Mahalaga:

* **Isang property** bawat tawag
* Walang cache ng value
* Independente ang bawat pagkuha

---

### 4️⃣ Paglapat ng suri

```python
if leverage < 1:
    print("[ERROR] Invalid leverage setting")
    return False
```

Direktang ginagamit ang value:

* inihahambing sa inaasahang threshold
* kapag mali, humihinto ang execution

Tulad ng nauna:

* hindi alam ng method kung anong leverage ang acceptable
* interpretasyon ay nasa calling code

---

## Buod

Simple source ng integer parameter ng account ang `account_info_integer()` sa halimbawang ito.

Maraming beses itong tinatawag na may iba't ibang `property_id`; ang decision logic ay itinayo sa ibabaw ng mga value.

Nagbibigay-daan ito na:

* hiwalayin ang pagkuha ng data sa interpretasyon
* mag-reuse ng low-level API sa iba't ibang strategy
* malinaw na kontrolin ang trading logic