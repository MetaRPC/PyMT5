## order_modify — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método de baixo nível `order_modify()` para **modificar os parâmetros de uma ordem já existente**, especificamente — **alterar o preço de entrada de uma ordem pendente**.

Importante entender:

* a ordem **já existe**
* ela tem um `ticket`
* o método **não cria uma nova ordem**
* o método **não abre uma posição**

Ele é usado quando você precisa adaptar uma ordem previamente colocada à situação atual do mercado.

---

## Assinatura do método

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Pontos-chave:

* o método é assíncrono
* executa uma ação de trading real
* trabalha com uma ordem existente pelo `ticket`
* modifica **apenas os parâmetros explicitamente especificados**

---

## 🧩 Exemplo de código — Modificar o preço de uma ordem pendente

```python
# Obter o preço atual do instrumento
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Calcular o novo preço (15 pips abaixo do mercado)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Formar a solicitação de modificação da ordem
request = OrderModifyRequest(
    ticket=789012,      # ticket da ordem pendente existente
    stop_loss=0,        # SL não é alterado
    take_profit=0,      # TP não é alterado
    price=new_price     # novo preço de entrada
)

result = await account.order_modify(request)
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Obtendo o preço atual de mercado

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Nesta etapa:

* o último tick do símbolo é solicitado
* o preço Bid atual é usado
* a API retorna apenas dados de mercado, sem lógica de trading

O preço é usado como base para calcular o novo preço da ordem.

---

### 2️⃣ Calculando o novo preço da ordem pendente

```python
new_price = current_bid - (15 * pip_size)
```

Esta é a lógica de trading do usuário:

* a ordem é deslocada abaixo do preço atual
* cenário típico para BUY LIMIT
* o valor do deslocamento (15 pips) é definido pela estratégia

A API não participa desta etapa.

---

### 3️⃣ Formando o OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Pontos-chave:

* `ticket` — identificador da ordem sendo modificada
* **apenas o parâmetro `price` está sendo alterado**
* os parâmetros SL e TP são explicitamente indicados como inalterados

O método `order_modify()` não faz suposições e não altera parâmetros que não foram passados.

---

### 4️⃣ Enviando o comando de modificação

```python
result = await account.order_modify(request)
```

Nesta etapa:

* um comando de trading é enviado ao servidor
* o servidor verifica a validade do novo preço
* as restrições do broker e as regras de trading são levadas em conta

A ordem é modificada ou a operação é rejeitada.

---

### 5️⃣ Resultado da operação

A resposta contém:

* o código de execução da operação
* a descrição do resultado
* informações atualizadas da ordem

O resultado **deve ser verificado** pelo código do usuário.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`order_modify()`**:

* aceita a solicitação de modificação da ordem
* tenta aplicar as alterações no servidor
* retorna o resultado técnico
* não calcula lógica de trading

**Código do usuário**:

* decide quando e por que alterar a ordem
* calcula o novo preço
* seleciona os parâmetros a modificar
* analisa o resultado da operação

---

## Resumo

O método `order_modify()` é usado para a **modificação precisa dos parâmetros de uma ordem existente**.

Padrão de uso correto:

> **obter dados de mercado → calcular novos parâmetros → enviar a modificação → verificar o resultado**

É uma ferramenta essencial para o gerenciamento dinâmico de ordens pendentes em estratégias de trading automatizado.
