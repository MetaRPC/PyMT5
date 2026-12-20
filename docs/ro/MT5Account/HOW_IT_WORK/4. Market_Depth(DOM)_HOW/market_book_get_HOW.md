## market_book_get — Cum funcționează

---

## 📌 Prezentare generală

Exemplul arată cum se folosește metoda asincronă de nivel jos `market_book_get()` pentru a citi **starea curentă a registrului de ordine (Depth of Market, DOM)** și a calcula **lichiditatea la cumpărare și la vânzare**.

Registrul furnizează datele din momentul citirii. Aplicația client calculează și interpretează valorile.

---

## Semnătura metodei

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Caracteristici:

* metoda este asincronă și se apelează cu `await`
* returnează **starea curentă a registrului** la fiecare apel
* furnizează datele brute pentru analiză
* necesită un abonament activ la registru

---

## 🧩 Exemplu de cod — Calculul lichidității totale

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Deschide registrul de ordine
        await account.market_book_add(symbol)

        # 2. Citește starea curentă a registrului
        dom_data = await account.market_book_get(symbol)

        # 3. Calculează volumul total la cumpărare și la vânzare
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LICHIDITATE] {symbol}")
        print(f"  Număr total de niveluri în registru: {len(dom_data.mql_book_infos)}")
        print(f"  Volum la cumpărare: {buy_volume:.2f} loturi")
        print(f"  Volum la vânzare: {sell_volume:.2f} loturi")
        print(f"  Volum total: {total_volume:.2f} loturi")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  Cumpărare: {buy_percent:.1f}% | Vânzare: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SEMNAL] Predomină volumul la cumpărare")
            elif sell_percent > 60:
                print("  [SEMNAL] Predomină volumul la vânzare")
            else:
                print("  [SEMNAL] Lichiditate echilibrată")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Exemplul calculează lichiditatea în aplicația client, pe baza volumelor din registru.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Deschiderea registrului de ordine

```python
await account.market_book_add(symbol)
```

La deschiderea registrului:

* terminalul începe să actualizeze registrul de ordine al simbolului
* dacă sari peste acest pas, `market_book_get` poate returna o listă goală

---

### 2️⃣ Citirea stării curente a registrului

```python
dom_data = await account.market_book_get(symbol)
```

Metoda returnează:

* lista `mql_book_infos`
* câte un element pentru fiecare nivel din registru

Lista reflectă **starea registrului la momentul citirii**.

---

### 3️⃣ Gruparea ordinelor după sens

```python
e.type in [0, 2]  # Vânzare
e.type in [1, 3]  # Cumpărare
```

Aplicația folosește tipul ordinului pentru a stabili sensul:

* vânzare — oferta din registru
* cumpărare — cererea din registru

Codul clientului folosește această clasificare pentru a calcula volumele separat.

---

### 4️⃣ Însumarea volumelor

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

La acest pas:

* codul adună separat volumele la cumpărare și la vânzare
* calculul se face în aplicația client

---

### 5️⃣ Interpretarea rezultatelor

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Pragurile de interpretare:

* sunt stabilite în codul clientului
* pot fi ajustate în funcție de analiza dorită

---

## Rolul metodei de nivel jos

Metoda furnizează datele, iar aplicația le interpretează:

**`market_book_get()`**:

* returnează starea curentă a registrului pentru fiecare apel
* furnizează o singură citire
* include volumele de la fiecare nivel
* lasă interpretarea datelor în sarcina aplicației

**Codul clientului**:

* însumează volumele
* calculează ponderile
* interpretează raportul dintre cerere și ofertă

---

## Rezumat

Pentru a analiza lichiditatea pe baza registrului:

> **citește registrul → însumează volumele → evaluează lichiditatea → interpretează rezultatul**

`market_book_get()` furnizează datele brute. Aplicația client decide cum le analizează și când afișează un semnal.
