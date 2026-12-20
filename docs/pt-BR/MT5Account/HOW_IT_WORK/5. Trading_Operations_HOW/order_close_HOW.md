## order_close — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método de baixo nível `order_close()` para **fechar efetivamente uma posição de trading já aberta**.

Diferentemente dos métodos de cálculo e validação, `order_close()` inicia uma **operação de trading efetiva** que:

* altera o estado da conta
* fecha a posição
* consolida o resultado financeiro

O método é usado quando uma posição já existe e seu `ticket` é conhecido.

---

## Assinatura do método

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Pontos-chave:

* o método é assíncrono
* executa uma operação de trading
* trabalha com um ticket específico
* retorna o resultado da execução

---

## 🧩 Exemplo de código — Fechando a posição inteira

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = fecha a posição completamente
    slippage=20      # slippage máximo aceitável
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Posição fechada")
else:
    print(f"[FAILED] Código: {result.returned_code}")
    print(f"Descrição: {result.returned_code_description}")
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Especificando o ticket da posição

```python
ticket=123456
```

O ticket identifica a posição de forma única:

* o método não procura a posição automaticamente
* não verifica sua existência de antemão
* a responsabilidade pela correção do ticket é do usuário

Se o ticket estiver incorreto — o servidor retornará um erro.

---

### 2️⃣ Fechamento total da posição via `volume = 0`

```python
volume=0
```

Característica do parâmetro:

* `0` significa **fechar a posição completamente**
* o servidor determina por si mesmo o volume atual da posição
* não é necessário conhecer o tamanho real

Se você especificar `volume > 0`, será executado um **fechamento parcial**.

---

### 3️⃣ Controle de slippage

```python
slippage=20
```

Este parâmetro define:

* o desvio máximo de preço aceitável
* a proteção contra execução desfavorável
* uma restrição de trading, não lógica da API

Se o preço se moveu além da faixa aceitável — o fechamento pode ser rejeitado.

---

### 4️⃣ Executando a operação de trading

```python
result = await account.order_close(request)
```

Nesta etapa:

* um comando de trading é enviado ao servidor
* ocorre uma tentativa de fechar a posição a mercado
* o estado da conta pode mudar

Esta é uma **operação não segura** no sentido de que afeta o resultado do trading.

---

### 5️⃣ Verificando o resultado da execução

```python
result.returned_code
```

O código de retorno determina o desfecho da operação:

* `10009` — execução bem-sucedida
* qualquer outro valor — rejeição

Adicionalmente, é retornada uma descrição em texto do motivo da rejeição.

Verificar o resultado é uma parte obrigatória do uso correto do método.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`order_close()`**:

* envia o comando de fechamento da posição
* tenta executá-lo no servidor
* retorna o resultado técnico

**Código do usuário**:

* seleciona a posição a fechar
* determina o volume de fechamento
* define o slippage aceitável
* analisa o resultado
* toma as decisões seguintes

---

## Resumo

O método `order_close()` é usado para **fechamento explícito e controlado de posições**.

Padrão de uso correto:

> **formar a solicitação → enviar → verificar o resultado → agir em seguida**

Este é um bloco de construção básico para sistemas de trading automatizado, gerenciamento de risco e estratégias de saída do mercado.
