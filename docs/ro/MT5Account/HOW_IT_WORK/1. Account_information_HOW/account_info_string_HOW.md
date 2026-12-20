## Cum funcționează account_info_string

---

## 📌 Prezentare

Exemplul arată cum să citești **o proprietate text a contului** cu metoda asincronă de nivel jos `account_info_string()`.

MetaTrader reprezintă ca text numele serverului, numele titularului, moneda de depozit și alți parametri ai contului.

Metoda trimite **o singură cerere** și returnează **o valoare de tip `str`**.

---

## Semnătura metodei

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Detalii de apelare:**

* Metoda este asincronă. Apeleaz-o cu `await`.
* `property_id` identifică proprietatea text de citit.
* `deadline` stabilește termenul-limită, iar `cancellation_event` permite anularea apelului.
* Rezultatul este un șir de caractere Python (`str`).

---

## 🧩 Exemplu de cod: verificarea serverului curent

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[AVERTISMENT] Serverul curent este {server}; serverul așteptat este {expected_server}")
        return False

    print(f"[OK] Conexiune confirmată la serverul {server}")
    return True
```

Exemplul citește numele serverului cu `account_info_string()` și verifică dacă acesta corespunde mediului de tranzacționare dorit.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea unei proprietăți text

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Apelul cere o singură proprietate text a contului.

* `ACCOUNT_SERVER` identifică numele serverului.
* Apelul așteaptă asincron răspunsul terminalului.
* Rezultatul este un șir de caractere Python.

După citire, codul apelant poate:

* valida conținutul șirului;
* uniformiza majusculele și minusculele;
* interpreta valoarea în contextul aplicației.

Metoda returnează textul în forma primită de la terminal.

---

### 2️⃣ Compararea numelor de server

```python
if server.lower() != expected_server.lower():
```

După citire, funcția compară numele primit cu cel așteptat.

În exemplu:

* `server` este numele primit de la terminal.
* `expected_server` este numele configurat de utilizator sau de strategie.

Funcția convertește ambele nume în litere mici pentru a le compara fără a ține cont de majuscule.

---

### 3️⃣ Tratarea rezultatului verificării

```python
print(f"[AVERTISMENT] Serverul curent este {server}; serverul așteptat este {expected_server}")
return False
```

Dacă numele diferă:

* Funcția afișează un avertisment.
* Funcția returnează `False`.

Regula este definită în codul aplicației:

* Apelantul furnizează numele așteptat.
* Funcția de verificare stabilește dacă serverul curent corespunde.

---

```python
print(f"[OK] Conexiune confirmată la serverul {server}")
return True
```

Dacă numele coincid:

* Funcția afișează confirmarea.
* Funcția returnează `True`.

---

## Pe scurt

`account_info_string()` citește o proprietate text a contului.

Codul apelant verifică numele primit și decide cum continuă.
