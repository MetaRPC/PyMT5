## on_position_profit — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método de streaming de baixo nível `on_position_profit()` para **reagir a mudanças de lucro de posições abertas em tempo real** e executar ações de trading automáticas quando uma condição especificada é atendida.

Neste caso, um take-profit lógico é implementado:

> se o lucro da posição atingir um valor especificado — a posição é fechada automaticamente.

Importante: isto **não é um TP do lado do servidor**, mas sim lógica do usuário construída sobre o stream de atualizações.

---

## Assinatura do método

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Pontos-chave:

* o método é assíncrono e de streaming (`async for`)
* funciona ao longo do tempo, não como uma chamada única
* retorna **atualizações**, não um snapshot completo do estado
* não toma decisões de trading

---

## 🧩 Exemplo de código — Take-profit automático ao atingir o lucro-alvo

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCESSO] Posição #{pos.ticket} fechada")
            else:
                print(f"[FALHA] Código: {result.returned_code}")
                print(f"Descrição: {result.returned_code_description}")
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Assinando o stream de atualizações de lucro

```python
async for update in account.on_position_profit(...):
```

Nesta etapa:

* uma assinatura de atualizações de lucro é criada
* o servidor envia dados periodicamente
* o loop continua até ser explicitamente interrompido

Isto é um **stream**, não uma solicitação comum.

---

### 2️⃣ Intervalo de atualização

```python
interval_ms=500
```

O parâmetro define:

* a frequência de polling do servidor
* o equilíbrio entre atualidade dos dados e carga

O método não funciona "por evento de mercado", mas sim em um intervalo especificado.

---

### 3️⃣ Filtrando atualizações vazias

```python
ignore_empty=True
```

Quando habilitado:

* frames sem mudanças são ignorados
* o código do usuário recebe apenas eventos significativos

Isso simplifica o processamento e reduz o ruído.

---

### 4️⃣ Trabalhando apenas com posições alteradas

```python
for pos in update.updated_positions:
```

Importante:

* nem todas as posições chegam em cada atualização
* apenas aquelas cujo lucro mudou
* este é um padrão típico orientado a eventos

---

### 5️⃣ Verificando a condição do usuário

```python
if pos.profit >= target_profit:
```

Aqui é executada a **lógica de negócio do usuário**:

* a API não sabe qual é o lucro-alvo
* a API não compara valores
* a API apenas reporta fatos

---

### 6️⃣ Iniciando a ação de trading

```python
result = await account.order_close(close_req)
```

Quando a condição é atendida:

* um comando de fechamento de posição é enviado
* o estado da conta pode mudar
* uma operação de trading real é executada

---

### 7️⃣ Verificando o resultado do fechamento

```python
if result.returned_code == 10009:
```

Mesmo o fechamento automático:

* não é considerado bem-sucedido por padrão
* exige verificação do resultado (código 10009 = execução bem-sucedida)
* pode ser rejeitado pelo servidor

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`on_position_profit()`**:

* fornece o stream de atualizações de lucro
* não toma decisões
* não fecha posições

**`order_close()`**:

* executa a ação de trading
* tenta fechar a posição
* retorna o resultado

**Código do usuário**:

* define o lucro-alvo
* toma a decisão de fechamento
* conecta evento e ação

---

## Padrão arquitetural

Este exemplo ilustra um padrão fundamental:

> **stream → condição → ação**

Ou em termos de estratégia de trading:

> **observação → gatilho → execução**

---

## Resumo

O método `on_position_profit()` foi projetado para **controle reativo do estado das posições**.

Ele permite construir estratégias de gerenciamento personalizadas:

* take-profit
* lógica de trailing
* saídas baseadas em risco

mantendo-se estritamente como uma fonte de dados de baixo nível, e não como um mecanismo de tomada de decisão.
