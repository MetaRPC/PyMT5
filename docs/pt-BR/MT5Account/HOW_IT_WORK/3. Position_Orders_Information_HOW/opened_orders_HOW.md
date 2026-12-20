## opened_orders — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `opened_orders()` para obter **um snapshot atual do estado da conta de trading**:

* lista de ordens pendentes
* lista de posições abertas

O método é usado para monitoramento da conta, exibição do estado de trading e para tomar decisões subsequentes.

---

## Assinatura do método

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e chamado com `await`
* `sort_mode` afeta **apenas a ordenação das ordens pendentes**
* as posições são retornadas sem ordenação
* O método retorna um único objeto de estado agregado

---

## 🧩 Exemplo de código — Obtendo ordens abertas e posições

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Ordens pendentes: {len(data.opened_orders)}")
print(f"Posições abertas: {len(data.position_infos)}")

# Exibe as posições
for pos in data.position_infos:
    print(
        f"Posição #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Exibe as ordens
for order in data.opened_orders:
    print(
        f"Ordem #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Este exemplo demonstra o trabalho com o resultado sem filtragem ou transformações adicionais.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Chamando o método opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Nesta etapa:

* uma única solicitação assíncrona é realizada
* o servidor forma o estado de trading atual da conta
* os dados são retornados como um único objeto

Esse objeto representa **um snapshot do estado em um momento específico no tempo**.

---

### 2️⃣ Estrutura do resultado

A resposta contém duas listas independentes:

```python
data.opened_orders     # ordens pendentes
data.position_infos    # posições abertas
```

São entidades fundamentalmente diferentes:

* posições — trades já abertos
* ordens — instruções aguardando execução

Elas são retornadas juntas porque refletem o mesmo estado da conta.

---

### 3️⃣ Contando ordens e posições

```python
len(data.opened_orders)
len(data.position_infos)
```

Aqui:

* as listas já são formadas pelo servidor
* o cliente apenas conta os elementos

O método não filtra nem oculta dados.

---

### 4️⃣ Iterando pelas posições abertas

```python
for pos in data.position_infos:
```

Cada elemento da lista de posições contém um conjunto de campos, como:

* `ticket` — identificador da posição
* `symbol` — instrumento de trading
* `volume` — volume da posição
* `price_open` — preço de abertura
* `profit` — lucro ou prejuízo atual

O código do usuário:

* seleciona os campos necessários
* formata a saída
* decide o que considerar importante

---

### 5️⃣ Iterando pelas ordens pendentes

```python
for order in data.opened_orders:
```

As ordens pendentes:

* não têm lucro atual
* usam `volume_initial` em vez de `volume`
* existem separadamente das posições

Isso enfatiza por que o método retorna duas listas diferentes.

---

### 6️⃣ O papel do parâmetro sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Importante:

* a ordenação se aplica **apenas às ordens pendentes**
* as posições não são ordenadas
* a ordenação é realizada no lado do servidor

O cliente recebe uma lista de ordens já ordenada.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`opened_orders()`**:

* retorna o estado atual das ordens e posições
* agrega os dados no lado do servidor
* não os filtra nem analisa
* não toma decisões de trading

**Código do usuário**:

* decide quais campos usar
* como exibir os dados
* quais ações realizar em seguida

---

## Resumo

Este exemplo ilustra o padrão básico de trabalho com métodos agregadores de baixo nível:

> **obter snapshot do estado → analisar os dados → tomar decisão**

O método `opened_orders()` fornece o estado de trading atual, enquanto toda a lógica de análise e as ações subsequentes permanecem do lado do código do usuário.
