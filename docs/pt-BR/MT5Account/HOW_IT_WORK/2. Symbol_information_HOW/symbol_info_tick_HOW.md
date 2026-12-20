## symbol_info_tick — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `symbol_info_tick()` para obter o tick atual de um símbolo e realizar a **validação personalizada dos dados de mercado antes de operar**.

Um tick é a informação de mercado mais recente disponível (Bid, Ask, hora, etc.). Por si só, ele não garante que os dados sejam adequados para operar, por isso o exemplo demonstra em seguida como esses dados são validados do lado do usuário.

---

## Assinatura do método

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos principais:

* O método é assíncrono e chamado com `await`
* `symbol` — nome do símbolo de trading
* O método retorna um objeto com o último tick conhecido
* O método não realiza verificações de correção dos dados

---

## 🧩 Exemplo de código — Validação do tick antes de operar

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Preços inválidos: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread inválido: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick muito antigo: {age} segundos")
                return False

        print("Validação do tick aprovada")
        return True

    except Exception as e:
        print(f"Erro de validação: {e}")
        return False
```

Este exemplo demonstra uma verificação de segurança típica realizada **antes de enviar operações de trading**.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Obtendo o último tick

```python
tick = await account.symbol_info_tick(symbol)
```

Nesta etapa:

* uma chamada assíncrona é realizada
* o terminal retorna o último tick conhecido para o símbolo
* o objeto `tick` contém os preços e a hora

O método retorna os dados "como estão", sem interpretação.

---

### 2️⃣ Verificando os preços Bid e Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

A presença de preços válidos é verificada:

* valores `<= 0` indicam ausência de cotações válidas
* tais dados não podem ser usados para operar

---

### 3️⃣ Verificando o spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Aqui, a correção lógica dos preços é verificada:

* o Ask deve ser maior que o Bid
* o spread deve ser positivo

---

### 4️⃣ Verificando a atualidade do tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

A hora do tick é comparada com a hora atual:

* `tick.time_utc` — Unix timestamp
* a idade do tick é calculada em segundos

---

```python
if age > 10:
```

O exemplo usa uma regra personalizada:

* um tick com mais de 10 segundos é considerado inadequado para operar

Esta não é uma regra da API, mas uma decisão do código da aplicação.

---

### 5️⃣ Validação bem-sucedida

```python
print("Validação do tick aprovada")
return True
```

Se todas as verificações passarem, o tick é considerado válido.

---

### 6️⃣ Tratamento de erros

```python
except Exception:
    return False
```

Qualquer erro ao obter ou verificar o tick leva à proibição de operar.

---

## O papel do método de baixo nível

Limite claro de responsabilidade:

**`symbol_info_tick()`**:

* retorna o último tick
* não verifica sua correção
* não avalia a atualidade dos dados

**`validate_tick()`**:

* verifica os preços
* verifica o spread
* verifica a idade do tick
* decide se é permitido operar

---

## Resumo

Este exemplo ilustra o padrão básico de trabalho com a API de baixo nível:

> **dados de baixo nível → validação personalizada → decisão de trading**

O método `symbol_info_tick()` fornece dados de mercado crus, enquanto toda a lógica de interpretação e validação permanece do lado do usuário.
