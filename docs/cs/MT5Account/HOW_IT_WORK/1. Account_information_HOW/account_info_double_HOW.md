## account_info_double — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak získat **konkrétní číselnou vlastnost účtu** pomocí nízkoúrovňové asynchronní metody `account_info_double()`.

Metoda je navržena tak, aby si vyžádala **přesně jednu hodnotu účtu** uloženou jako číslo s plovoucí desetinnou čárkou (např. zůstatek, vlastní kapitál, úroveň marže).

Provede **jeden požadavek** a vrátí **jednu hodnotu typu `float`**.

Metoda neprovádí žádnou agregaci, validaci ani obchodní logiku.

Jednoduše řečeno:

> Metoda si jednoduše vyžádá *„dej mi tuto číselnou vlastnost účtu“*
> a vrátí výsledek jako běžný Python `float`.

---

## Signatura metody

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Klíčové body:**

* Metoda je **asynchronní** a musí být volána s `await`.
* `property_id` určuje, **kterou vlastnost účtu** si vyžádat.
* `deadline` a `cancellation_event` řídí **dobu provádění volání**.
* Návratová hodnota je **běžný Python `float`**.

---

## 🧩 Příklad kódu — Kontrola úrovně marže před obchodováním

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Úroveň marže: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Úroveň marže {margin_level:.2f}% je pod minimem {min_level:.2f}%"
        )

    return True
```

V tomto příkladu se `account_info_double()` používá jako **stavební kámen** pro jednoduchou bezpečnostní kontrolu před otevřením obchodů.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Volání metody

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Tento řádek provede **jeden požadavek** na jednu číselnou vlastnost účtu.

* `ACCOUNT_MARGIN_LEVEL` určuje, **kterou hodnotu získat**
* metoda asynchronně čeká na odpověď terminálu
* po úspěšném provedení je vrácen `float`

V této fázi:

* neprobíhá žádná validace
* nedochází k žádné interpretaci hodnoty
* číslo je vráceno přesně tak, jak jej poskytl terminál

---

### 2️⃣ Práce s návratovou hodnotou

```python
print(f"Úroveň marže: {margin_level:.2f}%")
```

Návratová hodnota je **běžné číslo Pythonu**.

* žádné protobuf objekty
* žádné vnořené struktury
* není potřeba žádné další parsování dat

Hodnotu lze okamžitě použít ve výpočtech, logách nebo podmínkách.

---

### 3️⃣ Aplikace business logiky

```python
if margin_level < min_level:
    raise ValueError(...)
```

Po obdržení číselné hodnoty začíná **běžná uživatelská aplikační logika**.

V tomto příkladu:

* `margin_level` je hodnota vrácená z `account_info_double()`
* `min_level` je práh definovaný logikou strategie nebo řízením rizik

Kód jednoduše porovná dvě čísla a rozhodne se:

* pokud je úroveň marže pod přijatelnou hranicí — provádění se přeruší
* pokud je podmínka splněna — funkce úspěšně dokončí

Je důležité pochopit hranici odpovědnosti:

* `account_info_double()` **pouze vrací číslo**
* porovnání, interpretace a reakce na hodnotu **nejsou součástí API**

Přesně takto jsou nízkoúrovňové metody zamýšleny k použití — jako zdroj dat, nad nímž je postavena vaše vlastní logika strategie.

---

## Co tato metoda dělá

* Vyžádá si **jednu číselnou vlastnost účtu**
* Provede **jedno asynchronní volání**
* Vrátí **jednu hodnotu typu `float`**

Typické případy použití:

* kontrola zůstatku
* sledování vlastního kapitálu
* kontrola marže a volné marže
* podmínky řízení rizik


---

## Shrnutí

* `account_info_double()` je **nízkoúrovňový getter** pro číselné vlastnosti účtu.
* Získává **přesně jednu vlastnost** na volání.
* Metoda vrací **čistý Python `float`** připravený k použití.
* Veškerá rozhodovací logika zůstává na straně volajícího kódu.
