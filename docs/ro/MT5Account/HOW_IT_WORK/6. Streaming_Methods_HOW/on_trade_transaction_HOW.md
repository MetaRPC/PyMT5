## on_trade_transaction — Cum funcționează

---

## 📌 Prezentare generală

`on_trade_transaction()` este o metodă de streaming de nivel jos care transmite în timp real **evenimente individuale de tranzacționare**.

Fiecare eveniment reflectă o acțiune sau o schimbare de stare, de exemplu:

* apariția unui ordin
* schimbarea stării unui ordin
* executarea ordinului
* închiderea poziției

Aceste evenimente permit **auditarea, depanarea și reconstruirea istoricului observat în timpul abonamentului**.

Exemplul folosește `on_trade_transaction()` pentru a **urmări evoluția ordinelor**, grupând stările după `order_ticket`.

---

## Semnătura metodei

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Caracteristici:

* fluxul este asincron și se parcurge cu `async for`
* transmite evenimente individuale de tranzacționare
* furnizează câte un eveniment per actualizare
* lasă stocarea istoricului în sarcina aplicației
* permite analiza detaliată a executării

---

## 🧩 Exemplu de cod — Urmărirea stărilor unui ordin

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # Asociază fiecărui order_ticket lista stărilor observate

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[ISTORIC] Ordinul nr. {tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Stare: {state['state']}, "
                          f"Tip: {state['type']}, "
                          f"Preț: {state['price']}")

    except KeyboardInterrupt:
        print("\nSe oprește monitorizarea ordinelor...")
        print(f"\nNumăr de ordine urmărite: {len(order_states)}")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Abonarea la fluxul de tranzacții

```python
async for tx_data in account.on_trade_transaction():
```

Aplicația deschide fluxul de evenimente de nivel jos:

* serverul trimite evenimentele de tranzacționare
* actualizările sosesc pe măsură ce apar schimbările
* aplicația poate aplica propriile filtre

Fiecare iterație primește **un singur eveniment**.

---

### 2️⃣ Extragerea evenimentului

```python
tx = tx_data.trade_transaction
```

`trade_transaction` descrie o acțiune de tranzacționare și poate include:

* identificatorul ordinului (`order_ticket`)
* starea ordinului (`order_state`)
* tipul operațiunii
* prețul și volumul

Aceste date pot fi folosite pentru a înregistra fiecare pas observat.

---

### 3️⃣ Filtrarea evenimentelor cu identificator de ordin

```python
if tx.order_ticket > 0:
```

Unele evenimente sosesc fără un identificator de ordin valid.

Prin acest filtru, exemplul:

* păstrează doar evenimentele cu `order_ticket > 0`
* se concentrează pe evoluția ordinelor
* poate grupa înregistrările după identificator

---

### 4️⃣ Inițializarea istoricului unui ordin

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Când un `order_ticket` apare pentru prima dată:

* se creează o listă pentru ordin
* începe înregistrarea stărilor observate
* evenimentele următoare sunt adăugate în ordinea primirii

---

### 5️⃣ Înregistrarea stării ordinului

```python
order_states[tx.order_ticket].append({...})
```

Pentru fiecare eveniment asociat ordinului, codul păstrează:

* starea ordinului
* tipul operațiunii
* prețul și volumul raportate

Istoricul se formează în aplicație din actualizările primite prin `on_trade_transaction()`.

---

### 6️⃣ Reconstituirea succesiunii stărilor

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

La fiecare eveniment nou, exemplul afișează întregul istoric înregistrat pentru ordin:

* succesiunea stărilor devine vizibilă
* se poate urmări evoluția ordinului
* datele pot fi folosite la depanare și audit

Această afișare este utilă pentru depanare și poate fi adaptată după nevoie.

---

### 7️⃣ Oprirea fluxului

Exemplul rulează până la întrerupere:

* utilizatorul poate opri rularea cu `Ctrl+C`
* ramura `except` afișează totalul dacă primește un `KeyboardInterrupt`
* conexiunea este închisă în `finally`

---

## Rolul metodei și al aplicației

**`on_trade_transaction()`**:

* furnizează evenimente individuale de tranzacționare
* transmite fiecare schimbare sub forma unei actualizări
* furnizează datele folosite pentru analiză
* lasă păstrarea istoricului în sarcina aplicației

**Codul clientului**:

* grupează evenimentele
* reconstituie evoluția ordinelor
* folosește datele pentru audit și analiză
* poate afișa informații pentru depanare

---

## Rezumat

Exemplul reconstruiește evoluția ordinelor pe baza evenimentelor primite:

**abonează-te → primește evenimentele → grupează-le după ordin → reconstituie istoricul**

De reținut:

* `on_trade_transaction()` furnizează evenimente individuale
* fiecare eveniment descrie un pas al procesului de tranzacționare
* codul clientului se ocupă de:
  * gruparea evenimentelor după `order_ticket`
  * păstrarea ordinii în care au sosit
  * interpretarea succesiunii de stări pentru fiecare ordin

Istoricul acoperă evenimentele pe care aplicația le-a primit și înregistrat pe durata abonamentului.
