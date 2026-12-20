## order_send — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método de baixo nível `order_send()` para **enviar efetivamente uma ordem de trading** ao servidor, com tratamento do resultado e lógica de retry.

O método `order_send()` é o ponto-chave de toda a cadeia de trading:

* os cálculos e verificações são realizados antes dele
* o estado da conta pode mudar depois dele

É aqui que a decisão de trading se transforma em ação.

---

## Assinatura do método

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Pontos-chave:

* o método é assíncrono
* executa uma operação de trading real
* envia a ordem ao servidor
* retorna o resultado da execução

---

## 🧩 Exemplo de código — Ordem com lógica de retry

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Ordem executada na tentativa {attempt}")
        print(f"Negócio: #{result.deal}, Preço: {result.price}")
        break
    else:
        print(f"[FAILED] Código: {result.returned_code}")
        print(f"Motivo: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Formando a solicitação de trading

```python
request = OrderSendRequest(...)
```

Nesta etapa:

* uma ordem de trading completa é formada
* todos os parâmetros obrigatórios são especificados
* a solicitação descreve totalmente o trade futuro

Este é o mesmo objeto usado no trading efetivo.

---

### 2️⃣ Enviando a ordem ao servidor

```python
result = await account.order_send(request)
```

A cada chamada:

* a solicitação é enviada ao servidor de trading
* o servidor tenta executar a ordem
* o resultado da execução é retornado

Importante: a ausência de exceção **não significa sucesso**.

---

### 3️⃣ Verificando o resultado da execução

```python
result.returned_code
```

O código de retorno determina o desfecho da operação:

* `10009` — ordem executada com sucesso
* qualquer outro valor — rejeição

Adicionalmente, o servidor retorna:

* o número do negócio (`deal`)
* o preço de execução (`price`)
* a descrição em texto do motivo da rejeição

---

### 4️⃣ Lógica de retry

```python
for attempt in range(...)
```

A lógica de retry é implementada **inteiramente no código do usuário**:

* a API não tenta novamente de forma automática
* o usuário decide quantas vezes tentar
* uma pausa é mantida entre as tentativas

Isso permite a adaptação às condições de mercado em mudança.

---

### 5️⃣ Término do loop

O loop termina:

* na execução bem-sucedida da ordem
* ou após esgotar todas as tentativas

Em ambos os casos, o código do usuário sabe exatamente o desfecho da operação.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`order_send()`**:

* envia a ordem de trading
* tenta executá-la no servidor
* retorna o resultado técnico
* não garante sucesso
* não refaz as tentativas

**Código do usuário**:

* forma a decisão de trading
* define a estratégia de retry
* analisa o resultado
* gerencia o risco de reenvios

---

## Resumo

O método `order_send()` é a etapa final da cadeia de trading:

> **cálculo → validação → envio → resultado**

O uso correto sempre implica:

* verificar o `returned_code`
* tratar as rejeições
* gerenciar conscientemente as tentativas de retry

Essa abordagem torna os sistemas de trading robustos e previsíveis em condições reais de mercado.
