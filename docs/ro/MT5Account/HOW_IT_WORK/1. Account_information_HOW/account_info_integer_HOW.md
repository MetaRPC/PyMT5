## Cum funcționează account_info_integer

---

## 📌 Prezentare

Exemplul arată cum să citești **proprietăți întregi ale contului** cu metoda asincronă de nivel jos `account_info_integer()`.

MetaTrader reprezintă ca numere întregi permisiunea de tranzacționare, efectul de levier, numărul contului, tipul contului și alți parametri.

Fiecare apel returnează un **număr întreg (`int`)**.

---

## Semnătura metodei

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Detalii de apelare:**

* Metoda este asincronă. Apeleaz-o cu `await`.
* `property_id` identifică proprietatea întreagă de citit.
* `deadline` stabilește termenul-limită, iar `cancellation_event` permite anularea apelului.
* Rezultatul este un `int` Python.

---

## 🧩 Exemplu de cod: verificarea contului înainte de tranzacționare

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Verifică dacă tranzacționarea este permisă pe cont
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[EROARE] Tranzacționarea este dezactivată pe acest cont")
        return False

    # Verifică valoarea efectului de levier
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[EROARE] Valoare nevalidă pentru levier")
        return False

    print(f"[OK] Contul a trecut verificările pentru tranzacționare (levier: 1:{leverage})")
    return True
```

Exemplul citește două proprietăți cu `account_info_integer()` și verifică dacă setările contului permit continuarea.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Verificarea permisiunii de tranzacționare

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Prima cerere citește o proprietate întreagă care indică dacă tranzacționarea este permisă.

* Metoda efectuează un apel asincron.
* Rezultatul este un număr întreg (`int`).

În cod, valoarea se folosește ca indicator logic:

* `0` — tranzacționarea este dezactivată;
* o valoare diferită de zero — tranzacționarea este permisă.

Conversia în condiție logică se face în codul apelant.

---

### 2️⃣ Folosirea valorii în codul aplicației

```python
if not trade_allowed:
    print("[EROARE] Tranzacționarea este dezactivată pe acest cont")
    return False
```

Funcția aplică regula de validare:

* Folosește valoarea primită de la `account_info_integer()` într-o condiție.
* Dacă tranzacționarea este dezactivată, afișează mesajul și returnează `False`.

Metoda de nivel jos furnizează valoarea, iar funcția care o apelează decide dacă poate continua.

---

### 3️⃣ Verificarea efectului de levier

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Al doilea apel folosește aceeași metodă, cu un alt `property_id`.

Cum se citesc valorile:

* Fiecare apel cere o singură proprietate.
* Metoda citește valoarea de la terminal la fiecare apel.
* Cele două proprietăți sunt citite independent.

---

### 4️⃣ Aplicarea verificării

```python
if leverage < 1:
    print("[EROARE] Valoare nevalidă pentru levier")
    return False
```

Funcția folosește direct valoarea primită:

* O compară cu pragul stabilit.
* Dacă valoarea este nevalidă, afișează mesajul și returnează `False`.

Aceeași separare se aplică și aici:

* Metoda furnizează efectul de levier al contului.
* Codul apelant stabilește ce valoare acceptă.

---

## Pe scurt

`account_info_integer()` furnizează parametrii întregi ai contului.

Exemplul apelează metoda cu doi identificatori `property_id` diferiți și aplică regulile de verificare valorilor primite.

Astfel poți:

* separa citirea datelor de interpretarea lor;
* refolosi API-ul de nivel jos în strategii diferite;
* controla explicit condițiile în care strategia continuă.
