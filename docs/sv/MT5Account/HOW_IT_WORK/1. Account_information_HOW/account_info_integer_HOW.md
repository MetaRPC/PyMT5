## account_info_integer — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar **heltalsegenskaper för kontot** med den asynkrona lågnivåmetoden `account_info_integer()`.

Metoden används för att begära värden som i MetaTrader representeras som heltal: om handel är tillåten, hävstångens storlek, kontots login, trade mode och andra flaggor eller parametrar.

Till skillnad från `account_info_double()` returnerar den här metoden alltid ett **heltal (`int`)**.

---

## Metodsignatur

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Viktiga punkter:**

* Metoden är asynkron och anropas med `await`.
* `property_id` anger **vilken heltalsegenskap** för kontot som ska begäras.
* `deadline` och `cancellation_event` styr anropets exekveringstid.
* Resultatet returneras som en vanlig Python-`int`.

---

## 🧩 Kodexempel — Förvalidering av kontot före trading

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kontroll: är handel tillåten på kontot
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Handel är inaktiverad på detta konto")
        return False

    # Kontroll: är hävstången korrekt konfigurerad
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ogiltig hävstångsinställning")
        return False

    print(f"[OK] Kontot är redo att handla (Hävstång: 1:{leverage})")
    return True
```

I detta exempel används `account_info_integer()` som en källa för **flaggor och parametrar** som behövs för en grundläggande validering av om kontot är redo för trading.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Kontrollera handelstillstånd

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Här görs en begäran om en enda heltalsegenskap för kontot — en flagga som anger om handel är tillåten.

* metoden utför ett asynkront anrop
* returvärdet är ett heltal (`int`)

I praktiken används detta värde som en boolesk flagga:

* `0` — handel är inaktiverad
* värde skilt från noll — handel är tillåten

Metoden själv **tolkar inte** detta värde — den returnerar bara ett tal.

---

### 2️⃣ Använda värdet i applikationslogik

```python
if not trade_allowed:
    print("[ERROR] Handel är inaktiverad på detta konto")
    return False
```

I detta skede börjar vanlig användarlogik:

* värdet som tas emot från `account_info_integer()` används i ett villkor
* när handel är inaktiverad avslutas funktionens exekvering

Detta beslut ligger helt **utanför lågnivå-API:ets ansvar**.

---

### 3️⃣ Kontrollera hävstång

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Här utförs ett andra anrop till samma metod, men med ett annat `property_id`.

Viktigt:

* varje anrop begär **exakt en egenskap**
* metoden cachar inte värden
* varje värde hämtas oberoende

---

### 4️⃣ Tillämpa kontrollen

```python
if leverage < 1:
    print("[ERROR] Ogiltig hävstångsinställning")
    return False
```

Det mottagna värdet används direkt:

* jämförs mot förväntat tröskelvärde
* när värdet är felaktigt avbryts exekveringen

Precis som i föregående fall:

* metoden vet inte vilken hävstång som anses godtagbar
* tolkningen av värdet är den anropande kodens ansvar

---

## Sammanfattning

I detta exempel används `account_info_integer()` som en enkel källa för heltalsparametrar för kontot.

Metoden anropas flera gånger med olika `property_id`, och all beslutslogik byggs ovanpå de returnerade värdena.

Detta tillvägagångssätt gör det möjligt att:

* separera datahämtning från tolkning
* återanvända lågnivå-API:et i olika strategier
* uttryckligen styra trading-logikens beteende
