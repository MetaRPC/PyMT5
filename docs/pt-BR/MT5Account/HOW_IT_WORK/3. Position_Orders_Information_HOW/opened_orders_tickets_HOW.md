## opened_orders_tickets — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `opened_orders_tickets()` para rastrear **mudanças no estado da conta de trading por identificadores (ticket IDs)**.

Diferentemente de `opened_orders()`, que retorna informações detalhadas, este método foi projetado para **monitoramento leve de mudanças**:

* surgimento de novas ordens ou posições
* fechamento das existentes

Ele é especialmente útil para monitoramento em segundo plano e lógica reativa.

---

## Assinatura do método

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* o método é assíncrono e chamado com `await`
* não aceita parâmetros de filtragem
* retorna apenas identificadores (tickets)
* não contém informações detalhadas sobre ordens ou posições

---

## 🧩 Exemplo de código — Monitorando mudanças por tickets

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
                    print(f"[+] Novo ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket fechado: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Este exemplo implementa um loop de observação simples para rastrear mudanças no estado de trading.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Armazenando o estado anterior

```python
previous_tickets = set()
```

* `set` é usado para comparação rápida
* ele armazena os tickets da iteração anterior

---

### 2️⃣ Obtendo a lista atual de tickets

```python
data = await account.opened_orders_tickets()
```

Nesta etapa:

* uma única chamada assíncrona é realizada
* o servidor retorna:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Estas são duas listas independentes de identificadores numéricos.

---

### 3️⃣ Mesclando ordens e posições

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Aqui:

* as listas são mescladas
* convertidas em um `set`
* o estado atual dos tickets da conta é formado

---

### 4️⃣ Comparando os estados

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Usa-se a lógica padrão de operações com conjuntos (`set`):

* `new` — tickets que surgiram desde a última consulta
* `closed` — tickets que desapareceram

---

### 5️⃣ Reagindo às mudanças

```python
for ticket in new:
    print(f"[+] Novo ticket: #{ticket}")
```

O código do usuário:

* decide por conta própria como reagir
* pode registrar logs, atualizar a UI, disparar lógica

O método da API não interpreta as mudanças.

---

### 6️⃣ Atualizando o estado

```python
previous_tickets = current_tickets
```

O estado atual é salvo para a próxima iteração do loop.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`opened_orders_tickets()`**:

* retorna apenas os identificadores de ordens e posições
* não contém preços, volumes ou lucro
* não rastreia mudanças ao longo do tempo

**`monitor_tickets()`**:

* implementa o loop de polling
* compara os estados
* determina o que surgiu e o que desapareceu
* toma decisões

---

## Resumo

Este exemplo demonstra o padrão de **monitoramento leve de estado**:

> **obter identificadores → comparar estados → reagir às mudanças**

O método `opened_orders_tickets()` fornece o conjunto mínimo de dados para rastrear mudanças, enquanto toda a lógica de monitoramento e interpretação é implementada do lado do código do usuário.
