## opened_orders_tickets — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `opened_orders_tickets()` per seguire **i cambiamenti nello stato dell'account di trading tramite gli identificatori (ticket ID)**.

A differenza di `opened_orders()`, che restituisce informazioni dettagliate, questo metodo è pensato per un **monitoraggio leggero dei cambiamenti**:

* comparsa di nuovi ordini o posizioni
* chiusura di quelli esistenti

È particolarmente utile per il monitoraggio in background e la logica reattiva.

---

## Firma del metodo

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* il metodo è asincrono e viene chiamato con `await`
* non accetta parametri di filtraggio
* restituisce solo gli identificatori (ticket)
* non contiene informazioni dettagliate sugli ordini o sulle posizioni

---

## 🧩 Esempio di codice — Monitorare i cambiamenti tramite i ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nuovo ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket chiuso: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Questo esempio implementa un semplice ciclo di osservazione per seguire i cambiamenti nello stato di trading.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Memorizzare lo stato precedente

```python
previous_tickets = set()
```

* si usa un `set` per un confronto rapido
* vi vengono memorizzati i ticket dell'iterazione precedente

---

### 2️⃣ Ottenere l'elenco attuale dei ticket

```python
data = await account.opened_orders_tickets()
```

In questo passaggio:

* viene eseguita una chiamata asincrona
* il server restituisce:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Sono due elenchi indipendenti di identificatori numerici.

---

### 3️⃣ Unire ordini e posizioni

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Qui:

* gli elenchi vengono uniti
* convertiti in un `set`
* si forma lo stato attuale dei ticket dell'account

---

### 4️⃣ Confrontare gli stati

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Si usa la logica standard delle operazioni tra insiemi:

* `new` — i ticket comparsi dall'ultima interrogazione
* `closed` — i ticket che sono scomparsi

---

### 5️⃣ Reagire ai cambiamenti

```python
for ticket in new:
    print(f"[+] Nuovo ticket: #{ticket}")
```

Il codice dell'applicazione:

* decide autonomamente come reagire
* può registrare, aggiornare l'interfaccia, attivare della logica

Il metodo dell'API non interpreta i cambiamenti.

---

### 6️⃣ Aggiornare lo stato

```python
previous_tickets = current_tickets
```

Lo stato attuale viene salvato per l'iterazione successiva del ciclo.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`opened_orders_tickets()`**:

* restituisce solo gli identificatori di ordini e posizioni
* non contiene prezzi, volumi o profitti
* non segue i cambiamenti nel tempo

**`monitor_tickets()`**:

* implementa il ciclo di interrogazione
* confronta gli stati
* determina cosa è comparso e cosa è scomparso
* prende le decisioni

---

## Riepilogo

Questo esempio illustra lo schema di **monitoraggio leggero dello stato**:

> **ottenere gli identificatori → confrontare gli stati → reagire ai cambiamenti**

Il metodo `opened_orders_tickets()` fornisce l'insieme minimo di dati per seguire i cambiamenti, mentre tutta la logica di monitoraggio e interpretazione è implementata a carico del codice dell'applicazione.
