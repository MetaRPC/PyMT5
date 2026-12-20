## market_book_release — Como funciona

---

## 📌 Visão geral

O método `market_book_release()` foi projetado para **encerrar explicitamente o trabalho com a Depth of Market (DOM)** de um símbolo.

Ele não existe para recuperação de dados ou análise de mercado, mas para a **correta gestão do ciclo de vida do DOM como recurso**.

Este método deve ser chamado **sempre** que o trabalho com o order book for concluído.

---

## Por que market_book_release existe

O DOM **não é uma solicitação única**, mas um recurso ativo:

* é aberto chamando `market_book_add()`
* mantido pelo servidor e pelo terminal
* consome recursos
* existe ao longo do tempo

`market_book_release()` é necessário para **informar explicitamente ao sistema** que:

> "Este order book não é mais necessário, os recursos podem ser liberados"

Sem esta chamada, o DOM é considerado ativo.

---

## Assinatura do método

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* o método é assíncrono
* funciona dentro de uma conexão já estabelecida
* não retorna dados de mercado
* não fecha a conexão com o servidor

---

## 🧩 Exemplo de código — Cancelamento garantido via context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Falha ao assinar o DOM de {symbol}")

        print(f"[SUBSCRIBED] DOM de {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM de {symbol}")
```

Este exemplo demonstra o padrão correto de uso de `market_book_release()`.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Abrindo o DOM

```python
await account.market_book_add(symbol)
```

O DOM é transferido para o estado ativo:

* o terminal começa a manter o order book
* os dados ficam disponíveis através de `market_book_get()`

---

### 2️⃣ Trabalhando com o order book dentro do contexto

```python
yield
```

Neste bloco:

* o DOM está garantidamente aberto
* você pode solicitar seu estado com segurança
* o código do usuário pode terminar de qualquer forma

---

### 3️⃣ Cancelamento automático

```python
await account.market_book_release(symbol)
```

Este código é executado **sempre**:

* na saída normal
* em `return`
* em caso de exceção

Esta é uma garantia fundamental da correta liberação de recursos.

---

## O que market_book_release faz e o que NÃO faz

**Faz:**

* fecha o DOM do símbolo
* libera os recursos do terminal e do servidor
* encerra a assinatura do order book

**Não faz:**

* não fecha a conexão
* não encerra a sessão de trading
* não afeta outros símbolos
* não retorna dados

---

## O papel do método de baixo nível

Limite claro de responsabilidade:

**`market_book_release()`**:

* gerencia o ciclo de vida do DOM
* encerra o trabalho com o recurso

**Código do usuário**:

* decide quando o DOM não é mais necessário
* garante a chamada de liberação
* define a arquitetura (try/finally, context manager, etc.)

---

## Resumo

O método `market_book_release()` foi criado para um propósito específico:

> **encerrar o trabalho com o order book de forma explícita e segura**

Ele não é opcional e deve ser considerado uma **etapa obrigatória** em qualquer trabalho com o DOM.

Padrão correto de uso:

> **abrir o DOM → trabalhar → sempre liberar o recurso**
