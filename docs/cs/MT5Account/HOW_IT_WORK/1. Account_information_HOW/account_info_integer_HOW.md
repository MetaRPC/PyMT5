## account_info_integer — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak získat **celočíselné vlastnosti účtu** pomocí nízkoúrovňové asynchronní metody `account_info_integer()`.

Metoda se používá k vyžádání hodnot, které jsou v MetaTraderu reprezentovány jako celá čísla: zda je obchodování povoleno, velikost leverage, login účtu, trade mode a další příznaky nebo parametry.

Na rozdíl od `account_info_double()` tato metoda vždy vrací **celé číslo (`int`)**.

---

## Signatura metody

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Klíčové body:**

* Metoda je asynchronní a volá se s `await`.
* `property_id` určuje, **kterou celočíselnou vlastnost** účtu si vyžádat.
* `deadline` a `cancellation_event` řídí dobu provádění volání.
* Výsledek je vrácen jako běžný Python `int`.

---

## 🧩 Příklad kódu — Předběžná validace účtu před obchodováním

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kontrola: je na účtu povoleno obchodování
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Obchodování je na tomto účtu zakázáno")
        return False

    # Kontrola: je leverage nastavena správně
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Neplatné nastavení leverage")
        return False

    print(f"[OK] Účet připraven k obchodování (Leverage: 1:{leverage})")
    return True
```

V tomto příkladu se `account_info_integer()` používá jako zdroj **příznaků a parametrů** potřebných pro základní validaci připravenosti účtu k obchodování.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Kontrola povolení obchodování

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Zde se provádí požadavek na jednu celočíselnou vlastnost účtu — příznak, který udává, zda je obchodování povoleno.

* metoda provede asynchronní volání
* návratová hodnota je celé číslo (`int`)

V praxi se tato hodnota používá jako booleovský příznak:

* `0` — obchodování je zakázáno
* nenulová hodnota — obchodování je povoleno

Metoda samotná tuto hodnotu **neinterpretuje** — pouze vrací číslo.

---

### 2️⃣ Použití hodnoty v aplikační logice

```python
if not trade_allowed:
    print("[ERROR] Obchodování je na tomto účtu zakázáno")
    return False
```

V této fázi začíná běžná uživatelská logika:

* hodnota získaná z `account_info_integer()` se použije v podmínce
* je-li obchodování zakázáno, provádění funkce se ukončí

Toto rozhodnutí je zcela **mimo odpovědnost nízkoúrovňového API**.

---

### 3️⃣ Kontrola leverage

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Zde se provádí druhé volání téže metody, ale s jiným `property_id`.

Důležité:

* každé volání si vyžádá **přesně jednu vlastnost**
* metoda neukládá hodnoty do cache
* každá hodnota je získávána nezávisle

---

### 4️⃣ Aplikace kontroly

```python
if leverage < 1:
    print("[ERROR] Neplatné nastavení leverage")
    return False
```

Získaná hodnota se použije přímo:

* porovná se s očekávaným prahem
* je-li hodnota nesprávná, provádění se přeruší

Stejně jako v předchozím případě:

* metoda neví, která leverage je považována za přijatelnou
* interpretace hodnoty je odpovědností volajícího kódu

---

## Shrnutí

V tomto příkladu se `account_info_integer()` používá jako jednoduchý zdroj celočíselných parametrů účtu.

Metoda je volána vícekrát s různými `property_id` a veškerá rozhodovací logika je postavena nad vrácenými hodnotami.

Tento přístup umožňuje:

* oddělit získávání dat od interpretace
* znovu využívat nízkoúrovňové API v různých strategiích
* explicitně řídit chování obchodní logiky
