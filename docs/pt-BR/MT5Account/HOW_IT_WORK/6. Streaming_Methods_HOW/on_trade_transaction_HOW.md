## on_trade_transaction — Como funciona

---

## 📌 Visão geral

`on_trade_transaction()` é um método de streaming de baixo nível para receber **transações de trading atômicas** em tempo real.

Cada transação reflete **uma ação de trading específica ou uma transição de estado**, por exemplo:

* o surgimento de uma ordem
* a mudança de estado de uma ordem
* a execução
* o fechamento

Diferente dos streams de trading agregados, este método foi projetado para **auditoria, depuração e reconstrução do histórico completo de eventos**.

Neste exemplo, `on_trade_transaction()` é usado para **acompanhar o ciclo de vida das ordens**, registrando todos os seus estados por `order_ticket`.

---

## Assinatura do método

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Características principais:

* stream assíncrono (`async for`)
* retorna transações de trading atômicas
* não agrega eventos
* não armazena histórico
* projetado para análise detalhada dos processos de trading

---

## 🧩 Exemplo de código — Rastreador do ciclo de vida de ordens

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

    order_states = {}  # order_ticket -> lista de estados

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

                print(f"\n[LIFECYCLE] Ordem #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nParando o rastreador de ciclo de vida...")
        print(f"\nRastreadas {len(order_states)} ordens")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Assinando o stream de transações de trade

```python
async for tx_data in account.on_trade_transaction():
```

Uma assinatura do stream de trading de baixo nível é criada:

* o servidor envia cada transação de trading
* os eventos chegam conforme ocorrem
* o stream não agrega nem filtra os dados

Cada iteração do loop é **um evento atômico**.

---

### 2️⃣ Extraindo a transação

```python
tx = tx_data.trade_transaction
```

`trade_transaction` descreve uma única ação de trading e contém:

* o identificador da ordem (`order_ticket`)
* o estado atual da ordem (`order_state`)
* o tipo da operação
* preço e volume

Esta é a unidade mínima do histórico de trading.

---

### 3️⃣ Filtrando transações de ordens

```python
if tx.order_ticket > 0:
```

Nem toda transação de trading se refere a ordens.

A filtragem permite:

* excluir eventos de serviço e irrelevantes
* focar no ciclo de vida das ordens
* não misturar diferentes tipos de entidades de trading

---

### 4️⃣ Inicializando o histórico da ordem

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

No primeiro surgimento de um `order_ticket`:

* um novo registro é criado
* a coleta do histórico de estados começa
* os eventos seguintes são adicionados sequencialmente

---

### 5️⃣ Registrando o estado da ordem

```python
order_states[tx.order_ticket].append({...})
```

Cada transação é salva como um passo do ciclo de vida:

* o estado da ordem
* o tipo da operação
* os parâmetros do negócio

O método `on_trade_transaction()` não armazena histórico — isto é responsabilidade do usuário.

---

### 6️⃣ Reconstruindo o ciclo de vida

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

O histórico da ordem é exibido por completo a cada novo evento:

* a sequência de transições fica visível
* é conveniente para analisar o comportamento da ordem
* é útil para diagnóstico e auditoria

Esta é uma técnica de diagnóstico, não um padrão obrigatório.

---

### 7️⃣ Encerramento do stream

Neste exemplo, o stream roda indefinidamente:

* o encerramento é manual (`Ctrl+C`)
* `KeyboardInterrupt` é capturado
* a conexão é fechada corretamente

---

## Modelo final de responsabilidade

**`on_trade_transaction()`**:

* entrega transações de trading atômicas
* reflete cada passo do processo de trading
* não agrega nem interpreta eventos
* não armazena histórico

**Código do usuário**:

* agrupa as transações
* reconstrói os ciclos de vida
* realiza auditoria e análise
* constrói ferramentas de diagnóstico

---

## Resumo

Este exemplo ilustra o padrão de event sourcing em nível de transação:

**assinar → receber eventos atômicos → agrupar por entidade → reconstruir o ciclo de vida**

Pontos-chave:

* `on_trade_transaction()` entrega eventos de trade atômicos, não estado agregado
* cada evento representa um único passo no processo de trading
* o código do usuário é responsável por:
  * agrupar os eventos (por `order_ticket`)
  * preservar a ordem deles
  * reconstruir o significado de nível mais alto (o ciclo de vida da ordem)

A API atua puramente como uma fonte de fatos, enquanto toda a interpretação, construção de histórico e análise permanecem inteiramente no lado do usuário.
