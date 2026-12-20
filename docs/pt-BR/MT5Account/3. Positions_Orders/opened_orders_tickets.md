# Obter os Ticket IDs de Ordens e Posições Abertas

> **Solicitação:** ticket IDs de todas as ordens e posições atualmente abertas (alternativa leve aos detalhes completos).

**Informações da API:**

* **API de baixo nível:** `MT5Account.opened_orders_tickets(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountHelper`
* **Definição proto:** `OpenedOrdersTickets` (definida em `mt5-term-api-account-helper.proto`)

### RPC

* **Serviço:** `mt5_term_api.AccountHelper`
* **Método:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Cliente de baixo nível (gerado):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém apenas os ticket IDs das ordens e posições abertas, sem os detalhes completos.
* **Por que você precisa.** Verificação leve de quais ordens/posições existem. Mais eficiente que `opened_orders()`.
* **Quando usar.** Use isto quando você precisar apenas dos ticket IDs. Use `opened_orders()` para os detalhes completos.

---

## 🎯 Propósito

Use-o para obter apenas os ticket IDs:

* Verificar quais ordens/posições estão atualmente abertas
* Rastrear ticket IDs para consultas posteriores
* Monitorar ordens novas/fechadas de forma eficiente
* Payload mais leve que o `opened_orders()` completo
* Verificação rápida de existência antes de buscar os detalhes completos

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Assinatura do método

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Mensagem de solicitação:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Mensagem de resposta:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime em UTC)         |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                 |

**Sem parâmetros adicionais** - este método retorna apenas os ticket IDs.

**Opções de deadline:**

```python
from datetime import datetime, timedelta, timezone

# Com deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Sem deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Saída - `OpenedOrdersTicketsData`

| Campo                       | Tipo                | Tipo Python    | Descrição                                        |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Lista de ticket IDs das ordens pendentes         |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Lista de ticket IDs das posições abertas         |

**Valor de retorno:** O método retorna o objeto `OpenedOrdersTicketsData` com ambas as listas acessíveis como atributos.

---

## 🧱 Enums relacionados (do proto)

Nenhum enum usado por este método.

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC.
* **Leve:** Apenas os ticket IDs são retornados - payload muito menor que o `opened_orders()`.
* **Duas listas separadas:** Os tickets de ordens e os tickets de posições estão em listas separadas.
* **Conexão obrigatória:** Você deve chamar `connect_by_host_port()` ou `connect_by_server_name()` primeiro.
* **Segurança de threads:** Seguro para chamar concorrentemente a partir de múltiplas tasks asyncio.
* **Tratamento de UUID:** O UUID da instância do terminal é gerado automaticamente pelo servidor se não for fornecido. Para controle explícito (por exemplo, em cenários de streaming), passe `id_=uuid4()` ao construtor.

---

## 🔗 Exemplos de uso

### 1) Obter todos os ticket IDs

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Tickets de ordens: {data.opened_orders_tickets}")
        print(f"Tickets de posições: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Verificar se um ticket existe

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Verifica se o ticket ID existe nas ordens/posições abertas"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} encontrado")
    else:
        print(f"[INFO] Ticket #{ticket} não encontrado")

    return exists

# Uso:
if await ticket_exists(account, 123456):
    print("Ordem/posição ainda aberta")
```

### 3) Monitorar mudanças de tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Monitora mudanças nos ticket IDs"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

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

# Uso:
# await monitor_tickets(account, interval=5.0)
```

### 4) Obter todos os tickets combinados

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Obtém todos os tickets de ordens e posições combinados"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Total de tickets: {len(all_tickets)}")
    return all_tickets

# Uso:
tickets = await get_all_tickets(account)
print(f"Todos os tickets: {tickets}")
```

### 5) Comparar com um snapshot anterior

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Compara os tickets atuais com um snapshot anterior"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Novas ordens: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Ordens fechadas: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Novas posições: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Posições fechadas: {result['closed_positions']}")

    return result

# Uso:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Padrões comuns

### Verificação rápida de contagem

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Obtém a contagem de ordens e posições"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Operações de conjunto com tickets

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Obtém os ticket IDs como conjuntos para facilitar a comparação"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Veja também

* [opened_orders](./opened_orders.md) - Obtém os detalhes completos de ordens e posições
* [positions_total](./positions_total.md) - Obtém apenas a contagem (ainda mais leve)
* [positions_history](./positions_history.md) - Obtém as posições fechadas históricas
