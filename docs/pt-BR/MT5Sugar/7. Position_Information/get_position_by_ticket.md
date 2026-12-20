# Obter Posição pelo Ticket (`get_position_by_ticket`)

> **Método Sugar:** Retorna uma posição específica pelo número do ticket.

**Informações da API:**

* **Método:** `sugar.get_position_by_ticket(ticket)`
* **Retorna:** Objeto de posição ou `None` se não encontrado
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sim | - | Número do ticket da posição a localizar |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `PositionInfo \| None` | Objeto de posição se encontrado, `None` se não encontrado |

---

## 🏛️ Fundamentos

**O que faz:**

- Procura a posição com um número de ticket específico
- Retorna as informações completas da posição se encontrada
- Retorna `None` se a posição não for encontrada
- Pesquisa em todas as posições abertas

**Comportamentos principais:**

- Retorna None (não uma exceção) se não encontrado
- Pesquisa apenas posições abertas (não fechadas)
- Retorna a primeira correspondência (tickets são únicos)
- Objeto de posição completo com todos os campos

---

## ⚡ Nos Bastidores

```
MT5Sugar.get_position_by_ticket()
    ↓ chama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ itera position_infos
    ↓ corresponde ao ticket
    ↓ retorna a posição ou None
```

**Cadeia de chamadas:**

1. Sugar chama Service.get_opened_orders()
2. Sugar itera pela lista position_infos
3. Compara cada pos.ticket com o ticket alvo
4. Retorna o objeto de posição na correspondência
5. Retorna None se nenhuma correspondência for encontrada

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando Usar

**Use `get_position_by_ticket()` quando:**

- Precisar dos detalhes de uma posição específica
- Tiver o número do ticket de uma operação anterior
- Verificar se uma posição específica ainda está aberta
- Monitorar uma negociação específica

**Não use quando:**

- Precisar de todas as posições (use `get_open_positions()`)
- Apenas verificar a existência (use `has_open_position()`)
- Precisar das posições por símbolo (use `get_positions_by_symbol()`)

---

## 🔗 Exemplos

### Exemplo 1: Verificar o Status da Posição

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre a posição
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posição aberta #{ticket}")

    # Mais tarde: obtém os detalhes da posição
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Posição encontrada:")
        print(f"  Símbolo: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Lucro: ${position.profit:.2f}")
    else:
        print(f"Posição #{ticket} não encontrada (já fechada?)")
```

### Exemplo 2: Monitorar a Posição Até o Alvo

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre a posição
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Monitorando a posição #{ticket} até ${target_profit} de lucro")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Posição fechada (SL/TP atingido ou fechada manualmente)")
            break

        print(f"Lucro atual: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Alvo atingido, fechando a posição")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Exemplo 3: Verificar Múltiplas Posições

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre várias posições
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Mais tarde: verifica se todas ainda estão abertas
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Ainda abertas: {len(still_open)}")
    print(f"Fechadas: {len(closed)}")
```

---

## Armadilhas Comuns

**Armadilha 1: Não verificar se é None**
```python
# ERRO: Trava se a posição estiver fechada
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError se for None
```

**Solução:** Sempre verifique se é None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Posição não encontrada")
```

**Armadilha 2: Usar o ticket errado**
```python
# Ticket da colocação da ordem (ordem pendente)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERRO: ticket da ordem pendente != ticket da posição
position = await sugar.get_position_by_ticket(order_ticket)
# Retorna None até a ordem ser executada
```

**Solução:** Diferencie entre tickets de ordem e de posição
```python
# Quando a limit order é executada, torna-se posição com o MESMO ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Aguarde a execução da ordem...
# Então ela se torna uma posição
position = await sugar.get_position_by_ticket(order_ticket)
```

**Armadilha 3: Chamadas repetidas em um loop apertado**
```python
# Ineficiente: buscar todas as posições repetidamente
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Busca TODAS as posições a cada iteração
    await asyncio.sleep(0.1)  # 10 vezes por segundo!
```

**Solução:** Use um intervalo de polling razoável
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Uma vez a cada 5 segundos
```

---

## Dicas Profissionais

**Dica 1: Armazenar os dados da posição em cache**

```python
# Evita buscas repetidas
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Usa os dados em cache para várias operações
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Dica 2: Acompanhar a posição ao longo das operações**
```python
# Abre e acompanha a posição
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Depois de algum tempo
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Moveu {pips_moved:.1f} pips desde a entrada")
```

**Dica 3: Verificar múltiplos tickets em lote**

```python
async def check_tickets(sugar, tickets):
    """Verifica múltiplos tickets de forma eficiente."""
    # Obtém todas as posições de uma vez
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtra em memória
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Uso
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Encontradas {len(positions)} de {len(tickets)} posições")
```

---

## 📚 Veja Também

- [get_open_positions](get_open_positions.md) - Obtém todas as posições
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtra por símbolo
- [has_open_position](has_open_position.md) - Verifica se existem posições
- [close_position](../6.%20Position_Management/close_position.md) - Fecha a posição
