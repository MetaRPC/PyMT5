## Cum funcționează account_info_double

---

## 📌 Prezentare

Exemplul arată cum să citești **o proprietate numerică a contului** cu metoda asincronă de nivel jos `account_info_double()`.

Poți cere o singură valoare în virgulă mobilă, cum ar fi soldul, capitalul propriu sau nivelul marjei.

Apelul trimite **o singură cerere** și returnează **o valoare de tip `float`**.

Validarea valorii și deciziile de tranzacționare țin de codul apelant.

Pe scurt:

> Ceri o proprietate numerică a contului după identificator,
> iar metoda îți dă valoarea direct ca `float` în Python.

---

## Semnătura metodei

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Detalii de apelare:**

* Metoda este **asincronă**. Apeleaz-o cu `await`.
* `property_id` identifică proprietatea de citit.
* `deadline` stabilește termenul-limită, iar `cancellation_event` permite anularea apelului.
* Rezultatul este un `float` Python.

---

## 🧩 Exemplu de cod: verificarea nivelului marjei înainte de tranzacționare

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Nivelul marjei: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Nivelul marjei ({margin_level:.2f}%) este sub minimul de {min_level:.2f}%"
        )

    return True
```

Exemplul citește nivelul marjei cu `account_info_double()` și îl verifică înainte de a deschide poziții.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Apelarea metodei

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Apelul cere o singură proprietate numerică a contului.

* `ACCOUNT_MARGIN_LEVEL` identifică nivelul marjei.
* Apelul așteaptă asincron răspunsul terminalului.
* Dacă cererea reușește, metoda returnează un `float`.

În această etapă:

* Validarea nivelului se face în codul apelant.
* Pragul acceptabil se stabilește în funcție de strategia ta.
* Valoarea numerică provine de la terminal.

---

### 2️⃣ Folosirea valorii returnate

```python
print(f"Nivelul marjei: {margin_level:.2f}%")
```

Rezultatul este un număr Python.

* Poți formata direct valoarea într-un mesaj.
* O poți folosi ca operand într-o comparație.
* Metoda a extras deja valoarea din răspunsul Protobuf.

Același `float` poate fi folosit în calcule, jurnale și condiții.

---

### 3️⃣ Aplicarea regulii de tranzacționare

```python
if margin_level < min_level:
    raise ValueError(...)
```

După ce primești valoarea, poți aplica regula din strategia ta.

În exemplu:

* `margin_level` este valoarea returnată de `account_info_double()`.
* `min_level` este pragul stabilit de strategie sau de regulile de gestionare a riscului.

Codul compară cele două valori:

* Dacă nivelul marjei este sub minim, funcția ridică `ValueError`.
* Dacă nivelul atinge pragul, funcția se încheie normal.

Rolurile sunt distincte:

* `account_info_double()` furnizează valoarea numerică.
* Codul apelant compară valoarea cu pragul și decide cum continuă.

Astfel poți refolosi aceeași metodă de citire în strategii cu praguri diferite.

---

## Ce face metoda

* Cere o singură proprietate numerică a contului.
* Efectuează un singur apel asincron.
* Returnează o valoare de tip `float`.

Situații frecvente:

* verificarea soldului;
* monitorizarea capitalului propriu;
* verificarea marjei utilizate și disponibile;
* aplicarea regulilor de gestionare a riscului.


---

## Pe scurt

* `account_info_double()` este o metodă de nivel jos pentru citirea proprietăților numerice ale contului.
* Fiecare apel citește proprietatea indicată de `property_id`.
* Rezultatul este un `float` disponibil imediat pentru calcule.
* Codul apelant decide cum folosește valoarea.
