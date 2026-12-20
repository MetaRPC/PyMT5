## on_positions_and_pending_orders_tickets — Como funciona

---

## 📌 Visão geral

Este exemplo demonstra um **cenário de uso completo** do método de streaming de baixo nível `on_positions_and_pending_orders_tickets()` para acompanhar mudanças no estado de trading da conta e transformar essas mudanças em eventos definidos pelo usuário.

Ideia central do exemplo:

> O servidor **não informa o que exatamente aconteceu** — ele apenas retorna o estado atual.
> Toda a interpretação é feita no lado do cliente.

---

## Assinatura do método

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Exemplo de código — Logger de mudanças de tickets em arquivo

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Explicação detalhada passo a passo

---

### 1️⃣ Inicialização do estado do usuário

```python
prev_positions = set()
prev_orders = set()
```

O código do usuário cria um **estado local** antecipadamente, que será usado para comparação.

O método da API **não armazena histórico** e não tem conhecimento de chamadas anteriores.

---

### 2️⃣ Abrindo o arquivo de log

```python
with open('ticket_changes.log', 'w') as logfile:
```

Isto é puramente responsabilidade do usuário:

* o formato do arquivo
* o método de armazenamento
* a política de escrita

A API não participa disso.

---

### 3️⃣ Assinando as atualizações de streaming

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Nesta etapa:

* um stream de longa duração é criado
* o servidor envia periodicamente um **snapshot completo**
* o loop continua até o cancelamento

---

### 4️⃣ Recebendo o snapshot atual

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Cada atualização contém:

* a lista completa de IDs de tickets de posições
* a lista completa de IDs de tickets de ordens pendentes

Isto é **estado**, não um evento.

---

### 5️⃣ Lógica de diff do usuário

```python
current_positions - prev_positions
prev_positions - current_positions
```

É aqui que acontece o trabalho principal do usuário:

* determinar o que apareceu
* determinar o que desapareceu

A API **intencionalmente** não faz isso pelo usuário.

---

### 6️⃣ Interpretando o diff como eventos

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Nesta etapa o usuário:

* dá significado às mudanças
* introduz tipos de evento personalizados
* decide o que é considerado importante

---

### 7️⃣ Registrando o resultado

```python
logfile.write(...)
logfile.flush()
```

O resultado do processamento:

* é salvo
* pode ser repassado adiante
* pode ser usado para auditoria

---

### 8️⃣ Atualizando o estado base

```python
prev_positions = current_positions
prev_orders = current_orders
```

Isso fecha o loop de processamento e prepara o código para o próximo snapshot.

---

## O papel do método de baixo nível

**`on_positions_and_pending_orders_tickets()`**:

* retorna o estado atual dos IDs de tickets
* não analisa mudanças
* não classifica eventos

**Lógica do usuário**:

* armazena o estado
* calcula o diff
* interpreta os eventos
* decide o que fazer com eles

---

## Resumo

Este método é a base para construir **lógica baseada em estado**:

* loggers
* auditoria
* alertas
* sincronização com sistemas externos

Ele deliberadamente permanece de baixo nível e delega toda a semântica ao usuário.
