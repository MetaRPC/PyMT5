## market_book_add / market_book_get / market_book_release — Cum funcționează

---

## 📌 Prezentare generală

Exemplul parcurge **toate etapele de lucru cu registrul de ordine (Depth of Market, DOM)**:

1. abonarea la registrul de ordine al unui simbol
2. preluarea periodică a stării registrului
3. afișarea nivelurilor din registru
4. închiderea abonamentului

Registrul reflectă evoluția pieței. Metodele de nivel jos gestionează abonamentul și furnizează datele curente.

---

## Metode folosite

Exemplul folosește trei metode de nivel jos:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Rolul fiecărei metode:

* `market_book_add` — deschide registrul și activează abonamentul
* `market_book_get` — returnează starea curentă a registrului
* `market_book_release` — închide registrul și eliberează resursele

---

## 🧩 Exemplu de cod — Abonare și monitorizare

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Abonează-te la registru și urmărește-l pe durata specificată."""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Abonare la registrul de ordine
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[EROARE] Abonarea la registrul de ordine pentru {symbol} a eșuat.")
            return

        print(f"[ABONARE] Urmărim registrul de ordine pentru {symbol} timp de {duration} secunde.\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Citește periodic starea registrului
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # Șterge conținutul ecranului

            print(f"=== Adâncimea pieței pentru {symbol} ===")
            print(f"Număr total de niveluri: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tip':<10} {'Preț':<15} {'Volum':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "Cumpărare" if book_entry.type in [1, 3] else "Vânzare"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Închide abonamentul la registru
        await account.market_book_release(symbol)
        print(f"\n[DEZABONARE] Monitorizarea registrului pentru {symbol} s-a încheiat.")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Abonarea la registrul de ordine

```python
result = await account.market_book_add(symbol)
```

La abonare:

* terminalul deschide registrul de ordine al simbolului
* serverul începe să actualizeze starea registrului
* rezultatul indică dacă abonarea a reușit

Apelează `market_book_add` înainte de a citi registrul cu `market_book_get`.

---

### 2️⃣ Bucla de monitorizare

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Bucla:

* rulează pe durata specificată
* cere periodic starea curentă a registrului
* folosește doar datele preluate la ultima citire

---

### 3️⃣ Citirea stării curente a registrului

```python
dom_data = await account.market_book_get(symbol)
```

Metoda returnează o listă de niveluri din registrul de ordine:

* fiecare element corespunde unui nivel
* fiecare nivel conține prețul, volumul și tipul ordinului

Datele reflectă **starea pieței la momentul citirii**.

---

### 4️⃣ Afișarea nivelurilor

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Codul clientului:

* stabilește câte niveluri afișează
* identifică sensul ordinului (cumpărare sau vânzare)
* formatează datele pentru afișare

Afișarea este gestionată de aplicația client.

---

### 5️⃣ Închiderea abonamentului

```python
await account.market_book_release(symbol)
```

La finalul monitorizării:

* închide explicit abonamentul la registru
* apelul eliberează resursele de pe server și din terminal
* abonamentul rămâne activ până la închidere

---

## Rolul metodelor de nivel jos

Fiecare metodă acoperă o etapă a abonamentului:

**`market_book_add`**:

* deschide registrul
* activează abonamentul

**`market_book_get`**:

* returnează starea curentă a registrului
* furnizează date la fiecare apel

**`market_book_release`**:

* închide registrul
* eliberează resursele

**Codul clientului**:

* stabilește frecvența citirilor
* formatează datele
* stabilește durata monitorizării

---

## Rezumat

Pașii obișnuiți pentru monitorizarea registrului sunt:

> **abonează-te → citește periodic registrul → prelucrează datele → închide abonamentul**

Metodele de nivel jos gestionează accesul la registru. Aplicația client decide când preia datele și cum le folosește.
