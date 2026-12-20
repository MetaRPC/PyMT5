# Referência de Códigos de Retorno (RetCodes) do MT5 - Python

## 🛡️ O que é RetCode?

**RetCode** (Return Code, código de retorno) é um código de status que o terminal MT5 retorna após executar uma operação de trading. O código indica sucesso ou o motivo da falha.

Os RetCodes **aparecem apenas em métodos de trading** porque somente operações de trading passam pela corretora e podem ser rejeitadas por diversos motivos (margem insuficiente, preço inválido, mercado fechado, etc.).

### Exemplo rápido: tratamento correto de RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Enviar ordem
result = await service.place_order(request)

# ✅ SEMPRE verifique returned_code explicitamente
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade bem-sucedido! Ordem #{result.order}")
else:
    print(f"✗ Trade falhou: {get_retcode_message(result.returned_code)}")
    # Exemplo: "Insufficient funds" (10019) ou "Market closed" (10018)
```

**Ponto-chave:** Nenhuma exceção = a API funcionou, mas **verifique o RetCode** para saber se o **trade foi bem-sucedido**.

---

## Origem do RetCode

Os RetCodes são **códigos padrão do MQL5** definidos na documentação oficial da MetaQuotes:

**Documentação MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Esses códigos são:

- **Unificados entre todas as linguagens** (C#, Python, Java, Node.js, Go, PHP)
- **Unificados com o terminal MT5** - retornados diretamente do servidor de trading
- **Definidos em protobuf** - retornados como campo `uint32` `returned_code` nas estruturas de resultado de trading
- **Disponíveis como constantes Python** - definidos em `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Onde o RetCode é usado na API?

O RetCode é retornado em **todas as operações de trading** que modificam posições ou ordens:

### 1. OrderSend (Abertura de ordens)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Usando a API Sugar
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Ordem aberta: #{ticket}")
except ApiError as e:
    # Verifica se é um erro de trade com RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Descrição: {e.mql_error_trade_description()}")

# Usando a API Service (nível intermediário)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Ordem aberta! Ticket: {result.order}")
else:
    print(f"[X] Ordem falhou: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (Modificação de SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Usando a API Sugar
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP modificado com sucesso")
except ApiError as e:
    print(f"[X] Modificação falhou: {e.mql_error_trade_description()}")

# Usando a API Service
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP modificado com sucesso")
else:
    print(f"[X] Modificação falhou: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (Fechamento de posições)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Usando a API Sugar
try:
    await sugar.close_position(ticket)
    print("[OK] Posição fechada")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posição já fechada")
    else:
        print(f"[X] Fechamento falhou: {e}")

# Usando a API Service
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Posição fechada")
```

---

## 👁️ Por que o RetCode só aparece em métodos de trading?

**Métodos informativos** (obter preços, símbolos, saldo) **NÃO retornam RetCode** porque:

- Eles não passam pela corretora
- Eles não podem ser "rejeitados" - ou os dados existem ou há um erro gRPC
- Eles trabalham com dados locais do terminal

**Métodos de trading** retornam RetCode porque:

- A solicitação é enviada à corretora via servidor de trading
- A corretora valida: margem, regras do símbolo, horário de trading, limites
- A corretora pode rejeitar a solicitação por dezenas de motivos
- Cada motivo tem seu próprio código único

---

## Lista completa de RetCodes

### Códigos de sucesso

| Código | Constante Python | Descrição | Quando é retornado |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Solicitação concluída com sucesso** | Ordem a mercado aberta/fechada |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Execução parcial** | Apenas parte do volume executada |
| **10008** | `TRADE_RETCODE_PLACED` | **Ordem pendente colocada** | Ordem Limit/Stop colocada |

### Códigos de requote (nova tentativa recomendada)

| Código | Constante Python | Descrição | Ação |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Preço mudou, repita a solicitação |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Preço alterado** | Semelhante a requote, tente novamente |

**Função auxiliar:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Tente novamente com o preço atualizado
    pass
```

### ⚠️ Erros de validação da solicitação

| Código | Constante Python | Descrição | Causa comum |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Solicitação inválida** | Parâmetros incorretos |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Volume inválido** | Volume < MinVolume ou > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Preço inválido** | Preço não corresponde às regras do símbolo |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Stops inválidos** | SL/TP muito próximo do preço (verifique StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Expiração inválida** | Horário de expiração incorreto |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Tipo de preenchimento da ordem inválido** | Tipo de preenchimento não permitido |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Tipo de ordem inválido** | Tipo de ordem proibido para o símbolo |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Volume de fechamento inválido** | Volume de fechamento excede o volume da posição |

### 🚫 Restrições de trading

| Código | Constante Python | Descrição | Motivo |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Trading desabilitado** | Trading desabilitado para o símbolo |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Mercado fechado** | Fora do horário de trading |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading desabilitado pelo servidor** | Servidor desabilitou o trading automático |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading desabilitado pelo cliente** | Terminal desabilitou o trading automático |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Apenas contas reais** | Ação indisponível em conta demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Apenas posições long permitidas** | Posições short proibidas |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Apenas posições short permitidas** | Posições long proibidas |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Apenas fechamento de posições permitido** | Abertura de novas posições proibida |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Fechamento de posição apenas pela regra FIFO** | Regra FIFO imposta |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Posições opostas proibidas** | Hedging desabilitado |

### 💰 Limites de recursos

| Código | Constante Python | Descrição | Solução |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Fundos insuficientes** | Verifique a margem livre |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limite de ordens pendentes** | Feche algumas ordens pendentes |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Limite de volume** | Reduza o volume da posição |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Limite de posições** | Feche algumas posições |

### 🔄 Problemas técnicos (passíveis de nova tentativa)

| Código | Constante Python | Descrição | Nova tentativa |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Erro de processamento** | Não |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Timeout da solicitação** | Sim |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Sem cotações** | Sim |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Limitação de taxa (rate limiting)** | Sim (com atraso) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Solicitação bloqueada para processamento** | Sim |
| **10029** | `TRADE_RETCODE_FROZEN` | **Ordem ou posição congelada** | Sim |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Sem conexão** | Sim |

**Função auxiliar:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Seguro repetir com backoff exponencial
    await asyncio.sleep(2)
    # Repete a operação...
```

### Gerenciamento de estado

| Código | Constante Python | Descrição | Significado |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Estado da ordem alterado** | Ordem já modificada/fechada |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Sem alterações** | Novos parâmetros = parâmetros atuais |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Posição fechada** | A posição não existe |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Ordem de fechamento existente** | Não é possível fechar mais que o volume da posição |

### ❌ Códigos de rejeição

| Código | Constante Python | Descrição | Motivo |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Solicitação rejeitada** | Rejeitada pela corretora |
| **10007** | `TRADE_RETCODE_CANCEL` | **Solicitação cancelada** | Cancelada pelo trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Ativação de ordem pendente rejeitada** | Ativação rejeitada e cancelada |

---

## Tratador de erros centralizado (`package/MetaRpcMT5/helpers/errors.py`)

**O PyMT5 fornece um módulo centralizado de tratamento de erros** que simplifica o trabalho com RetCodes.

Em vez de verificar manualmente os códigos de retorno e escrever suas próprias mensagens de erro, você pode usar as funções auxiliares integradas de `package/MetaRpcMT5/helpers/errors.py`:

### O que há dentro

O módulo contém:

- **Todas as constantes de RetCode** (ex.: `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Funções auxiliares** para verificar códigos de retorno (`is_retcode_success`, `is_retcode_requote`, etc.)

- **Mensagens de erro legíveis** para todos os RetCodes

- **Lógica de tratamento de erros pronta** para cenários comuns

### Por que usar?

✅ **Sem números mágicos** - Use constantes nomeadas em vez de `10009`, `10019`

✅ **Descrições de erro automáticas** - Obtenha mensagens legíveis para qualquer RetCode

✅ **Categorização inteligente** - Identifique facilmente requotes, erros passíveis de nova tentativa, etc.

✅ **Tratamento de erros consistente** - Use a mesma lógica em todo o seu projeto

### Quando verificar o RetCode explicitamente

**CRÍTICO:** Você **DEVE verificar explicitamente** `returned_code` após cada operação de trading:

```python
# ❌ ERRADO - Capturar apenas exceções NÃO é suficiente!
try:
    result = await service.place_order(request)
    print(f"Ordem enviada: {result.order}")  # ← Isso não significa sucesso!
except ApiError as e:
    print(f"Erro: {e}")

# ✅ CORRETO - Sempre verifique returned_code
try:
    result = await service.place_order(request)

    # DEVE verificar o RetCode explicitamente
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Ordem enviada: {result.order}")
    else:
        print(f"✗ Ordem falhou: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Erro de API: {e}")
```

**Por quê?** Porque:

- Nenhuma exceção significa que a **chamada da API foi bem-sucedida** (conexão OK, terminal respondeu)

- Mas isso **NÃO** significa que o **trade foi bem-sucedido** (a corretora pode tê-lo rejeitado)

- Você precisa verificar `returned_code` para saber o **resultado real do trade**

---

## Funções auxiliares Python

O módulo `package/MetaRpcMT5/helpers/errors.py` fornece funções auxiliares para trabalhar com RetCodes:

### is_retcode_success()

Verifica se o RetCode indica execução bem-sucedida do trade.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Uso
if is_retcode_success(result.returned_code):
    print("Trade bem-sucedido!")

# Retorna True somente para retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Verifica se o RetCode indica uma mudança de preço (requote) - seguro repetir imediatamente.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Uso
if is_retcode_requote(result.returned_code):
    print("Preço alterado, tentando novamente...")
    # Tente novamente com o preço atualizado

# Retorna True para 10004 ou 10020
```

### is_retcode_retryable()

Verifica se o RetCode indica um erro temporário - seguro repetir com atraso.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Uso
if is_retcode_retryable(result.returned_code):
    # Esses erros são temporários, repita com atraso
    await asyncio.sleep(2)
    # Repete a operação

# Retorna True para: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Retorna uma descrição legível para qualquer RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Uso
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Erro: {get_retcode_message(result.returned_code)}")

# Retorna uma descrição legível para qualquer RetCode
```

### check_retcode()

Imprime uma mensagem formatada com dicas e retorna `True` se bem-sucedido.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Uso
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket da ordem: {result.order}")

# Imprime uma mensagem formatada e dicas úteis para erros comuns
```

---

## Exemplos de uso

### Exemplo 1: Envio básico de ordem com verificação de RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Cria a instância de MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Conecta ao servidor MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Cria service e sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Envia ordem de compra a mercado
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Ordem a mercado
        )

        result = await service.place_order(request)

        # Verifica o RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Ordem aberta com sucesso!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lotes")
            print(f"   Preço: {result.price:.5f}")
        else:
            print(f"[X] Ordem falhou!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Descrição: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Exemplo 2: Tratamento de erros comuns (instrução if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Ordem #{ticket} aberta")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Fundos insuficientes!")
        print("   Solução: Reduza o volume ou adicione margem")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Mercado fechado")
        print("   Solução: Tente durante o horário de trading")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP muito próximo do preço de mercado")
        print("   Solução: Aumente a distância (verifique StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Volume inválido")
        # Obtém os limites do símbolo
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Preço alterado, tentando novamente...")
        await asyncio.sleep(0.1)
        # Repete a ordem

    else:
        print(f"[X] Erro: {e.mql_error_trade_description()}")
```

### Exemplo 3: Lógica de nova tentativa para erros temporários

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Envia uma ordem com lógica de nova tentativa automática."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Sucesso
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - repete imediatamente
            if is_retcode_requote(retcode):
                print(f"Requote na tentativa {attempt}, tentando novamente...")
                await asyncio.sleep(0.1)
                continue

            # Erro passível de nova tentativa - backoff exponencial
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Erro temporário na tentativa {attempt}, "
                      f"aguardando {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Erro permanente - para de tentar
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Outro erro (rede, etc.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Uso
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Ordem enviada: #{ticket}")
except Exception as e:
    print(f"Falha ao enviar a ordem: {e}")
```

### Exemplo 4: Usando check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode imprime uma mensagem formatada e retorna True em caso de sucesso
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket da ordem: {result.order}")

# Saída em caso de sucesso:
#   [OK] Order placement successful (RetCode: 10009)

# Saída em caso de falha (ex.: mercado fechado):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### Exemplo 5: Modificando SL/TP com validação

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP atualizado com sucesso")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Novo SL/TP igual ao atual - nenhuma ação tomada")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posição já fechada por SL/TP ou manualmente")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Distância de SL/TP inválida")
        # Obtém o stop level do símbolo
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Distância mínima: {symbol_info.spread} points")

    else:
        print(f"[X] Modificação falhou: {get_retcode_message(retcode)}")
```

---

## Boas práticas

### FAÇA:

1. **Sempre verifique returned_code** após operações de trading
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Sucesso
       pass
   ```

2. **Use funções auxiliares** para um código mais limpo
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Repita requotes** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Tente novamente com o preço atualizado
       pass
   ```

4. **Verifique a margem antes de operar** para evitar 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Margem insuficiente!")
   ```

### ❌ NÃO FAÇA:

1. **Não ignore returned_code** - capturar apenas exceções NÃO é suficiente!
   ```python
   # ❌ ERRADO - Perigoso! Isto parece sucesso, mas o trade pode ter falhado!
   try:
       result = await service.place_order(request)
       print(f"Ordem: {result.order}")  # ← NÃO! Isto pode ser 0 se o trade falhou
       # Falta de verificação de RetCode = falhas silenciosas!
   except ApiError:
       pass

   # ✅ CORRETO - Sempre verifique returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Agora SABEMOS que o trade foi bem-sucedido
           print(f"Ordem: {result.order}")
       else:
           # Trade falhou - trate o erro
           print(f"Falhou: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Trata o erro de API/conexão
       print(f"Erro de API: {e}")
   ```

2. **Não use números mágicos** - use constantes
   ```python
   # ERRADO:
   if retcode == 10009: ...

   # CORRETO:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Não repita erros permanentes** (margem insuficiente, mercado fechado)
   ```python
   # Use is_retcode_retryable() para verificar
   if is_retcode_retryable(retcode):
       # Seguro repetir
       pass
   ```

4. **Não presuma que nenhuma exceção = sucesso**
   ```python
   # Precisa verificar tanto a exceção QUANTO o RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Trata o erro
       pass
   ```

---

## ℹ️ Tabela de referência rápida

| Categoria | RetCodes | Ação |
|----------|----------|--------|
| **Sucesso** | 10008, 10009, 10010 | Continue normalmente |
| **Requote** | 10004, 10020 | Repita imediatamente |
| **Temporário** | 10012, 10021, 10024, 10028, 10029, 10031 | Repita com atraso |
| **Validação** | 10013-10016, 10022, 10030, 10035, 10038 | Corrija os parâmetros |
| **Restrições** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Verifique as condições de trading |
| **Limites** | 10019, 10033, 10034, 10040 | Reduza volume/posições |
| **Estado** | 10023, 10025, 10036, 10039 | Verifique o estado atual |
| **Rejeição** | 10006, 10007, 10041 | Verifique a solicitação |
| **Técnico** | 10011 | Contate o suporte |

---

## Referência de constantes

Todas as constantes de RetCode estão definidas em `package/MetaRpcMT5/helpers/errors.py`:

```python
# Códigos de sucesso
TRADE_RETCODE_SUCCESS = 0           # Sucesso (genérico, raramente usado - prefira DONE)
TRADE_RETCODE_DONE = 10009          # Solicitação concluída com sucesso
TRADE_RETCODE_DONE_PARTIAL = 10010  # Apenas parte da solicitação foi concluída
TRADE_RETCODE_PLACED = 10008        # Ordem colocada (ordem pendente ativada)

# Códigos de requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (preço mudou, é preciso repetir)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Preços mudaram (igual a requote)

# Códigos de rejeição de solicitação
TRADE_RETCODE_REJECT = 10006        # Solicitação rejeitada pelo servidor
TRADE_RETCODE_CANCEL = 10007        # Solicitação cancelada pelo trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Solicitação inválida
TRADE_RETCODE_INVALID_VOLUME = 10014        # Volume inválido na solicitação
TRADE_RETCODE_INVALID_PRICE = 10015         # Preço inválido na solicitação
TRADE_RETCODE_INVALID_STOPS = 10016         # Stops inválidos (SL/TP muito próximo do preço)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Data de expiração da ordem inválida
TRADE_RETCODE_INVALID_FILL = 10030          # Tipo de preenchimento da ordem inválido
TRADE_RETCODE_INVALID_ORDER = 10035         # Tipo de ordem incorreto ou proibido
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Volume de fechamento inválido

# Alias de compatibilidade retroativa
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Códigos de restrição de trading
TRADE_RETCODE_TRADE_DISABLED = 10017    # Trading está desabilitado
TRADE_RETCODE_MARKET_CLOSED = 10018     # Mercado está fechado
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading desabilitado pelo servidor
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading desabilitado pelo terminal cliente
TRADE_RETCODE_ONLY_REAL = 10032         # Operação permitida apenas para contas reais
TRADE_RETCODE_LONG_ONLY = 10042         # Apenas posições long permitidas
TRADE_RETCODE_SHORT_ONLY = 10043        # Apenas posições short permitidas
TRADE_RETCODE_CLOSE_ONLY = 10044        # Apenas operações de fechamento de posição permitidas
TRADE_RETCODE_FIFO_CLOSE = 10045        # Fechamento de posição apenas pela regra FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Posições opostas proibidas (hedging desabilitado)

# Códigos de limite de recursos
TRADE_RETCODE_NO_MONEY = 10019          # Dinheiro insuficiente (margem insuficiente)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Número de ordens pendentes atingiu o limite
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volume de ordens e posições atingiu o limite
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Número de posições abertas atingiu o limite

# Códigos de problemas técnicos
TRADE_RETCODE_ERROR = 10011             # Erro de processamento da solicitação
TRADE_RETCODE_TIMEOUT = 10012           # Solicitação cancelada por timeout
TRADE_RETCODE_NO_QUOTES = 10021         # Sem cotações para processar a solicitação
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Solicitações muito frequentes
TRADE_RETCODE_LOCKED = 10028            # Solicitação bloqueada para processamento
TRADE_RETCODE_FROZEN = 10029            # Ordem ou posição congelada
TRADE_RETCODE_NO_CONNECTION = 10031     # Sem conexão com o servidor de trading

# Aliases de compatibilidade retroativa
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Códigos de gerenciamento de estado
TRADE_RETCODE_ORDER_CHANGED = 10023     # Estado da ordem mudou durante a solicitação
TRADE_RETCODE_NO_CHANGES = 10025        # Sem alterações na solicitação
TRADE_RETCODE_POSITION_CLOSED = 10036   # Posição com o ID especificado já fechada
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Já existe uma ordem de fechamento para a posição
TRADE_RETCODE_REJECT_CANCEL = 10041     # Ativação de ordem pendente rejeitada e cancelada
```


## Resultado de trade desconhecido (falha de transporte)

Uma chamada de trade — `order_send`, `order_modify`, `order_close` — pode falhar no nível de **transporte** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` ou `INTERNAL`) **depois que a solicitação pode já ter chegado ao terminal**. Reenviá-la poderia abrir um trade **duplicado**, então o SDK **não** a repete automaticamente — em vez disso, lança `TradeOutcomeUnknownError`. Chamadas que não são de trade (somente leitura) continuam sendo repetidas/reconectadas de forma transparente.

`TradeOutcomeUnknownError` é ao mesmo tempo um `ApiError` (seu `error_code` é `"TRADE_OUTCOME_UNKNOWN"`) e um `grpc.aio.AioRpcError` cujos `code()` / `details()` carregam o status de transporte original, de modo que tanto `except ApiError` quanto `except grpc.RpcError` o capturam. Seu atributo `operation` nomeia a chamada que falhou.

**Não reenvie cegamente.** A ordem pode ou não ter sido executada. Reconcilie com o estado real primeiro (`order_history`, `opened_orders`) e reenvie apenas se você confirmar que o trade não foi concretizado.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # O transporte falhou DEPOIS que a solicitação pode ter chegado ao terminal - NÃO reenvie.
    # Reconcilie com order_history / opened_orders antes de qualquer nova tentativa.
    print(f"Resultado desconhecido para {e.operation}: {e.code()} {e.details()}")
```
