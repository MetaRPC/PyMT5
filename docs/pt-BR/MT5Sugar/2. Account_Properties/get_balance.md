# Obter saldo da conta (`get_balance`)

> **Método Sugar:** Retorna o saldo atual da conta em uma linha.

**Informações da API:**

* **Método:** `sugar.get_balance()`
* **Retorna:** Saldo atual como `float`
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_balance(self) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| *Nenhuma* | - | Nenhum parâmetro necessário |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `balance` | `float` | Saldo atual da conta |

---

## 🏛️ Fundamentos

* **O que é:** Obtém o saldo da sua conta - o dinheiro que você tem antes de considerar as posições abertas.
* **Por que você precisa:** Verificar os fundos disponíveis, calcular valores de risco, validar antes de operar.
* **Verificação de sanidade:** Saldo <= Patrimônio líquido (o patrimônio líquido inclui o P/L flutuante).

---

## ⚡ Nos bastidores

Este método demonstra a arquitetura de três camadas em ação:

```
MT5Sugar.get_balance()
    ↓ chama
MT5Service.get_account_summary()
    ↓ chama
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**O que acontece:**

1. **Camada Sugar:** Método assíncrono simples, sem parâmetros
2. **Camada Service:** Chama `account_summary()` e extrai o campo `balance` da dataclass AccountSummary
3. **Camada Account:** Faz a chamada gRPC ao terminal MT5, retorna o objeto protobuf Data
4. **Resultado:** Um valor float limpo, pronto para uso

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quando usar

**Antes de operar** - Verificar se você tem fundos suficientes

**Cálculo de risco** - Calcular o tamanho da posição com base no saldo

**Monitoramento** - Acompanhar o valor da conta

**Relatórios** - Gerar relatórios da conta

**Validação** - Garantir fundos suficientes para operar

---

## 🔗 Exemplos de uso

### 1) Uso básico

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Saída: Saldo: $10000.00
```

---

### 2) Verificar antes de operar

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Saldo insuficiente para operar")
    return

print("Saldo suficiente - prosseguindo com a operação")
```

---

### 3) Calcular o valor de risco

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:       ${balance:.2f}")
print(f"Risco (2%):  ${risk_amount:.2f}")

# Melhor: use calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Tamanho do lote: {lot_size:.2f}")
```

---

## Métodos relacionados

**Outros métodos de saldo:**

* `get_equity()` - Saldo + P/L flutuante
* `get_margin()` - Margem usada
* `get_free_margin()` - Margem disponível para operar
* `get_floating_profit()` - Lucro/prejuízo flutuante atual
* `get_account_info()` - Obtém todos os dados da conta de uma vez

**Padrão recomendado:**

```python
# Em vez de chamar get_balance, get_equity, etc. separadamente:
account_info = await sugar.get_account_info()
# Agora você tem: balance, equity, margin, free_margin, profit, etc.
```

---

## Armadilhas comuns

### 1) Confundir saldo com patrimônio líquido

```python
# ERRADO - usar o saldo quando você precisa do patrimônio líquido
balance = await sugar.get_balance()  # Não inclui as posições abertas!

# CORRETO - use o patrimônio líquido para o valor total da conta
equity = await sugar.get_equity()  # Inclui o P/L flutuante
```

### 2) Não usar await

```python
# ERRADO - esquecer o await
balance = sugar.get_balance()  # Retorna uma coroutine, não um float!

# CORRETO - sempre use await em métodos assíncronos
balance = await sugar.get_balance()
```

---

## Dicas profissionais

1. **Use get_account_info()** - Mais eficiente do que chamar vários métodos

2. **Saldo para cálculo de risco** - Use o saldo (não o patrimônio líquido) para dimensionar posições

3. **Verifique antes de operar** - Sempre confirme que há saldo suficiente

4. **Acompanhe as mudanças** - Monitore o saldo para medir o desempenho

5. **O patrimônio líquido é a realidade** - O saldo é histórico, o patrimônio líquido é o atual

---

## 📚 Veja também

- [get_equity](get_equity.md) - Obtém o patrimônio líquido (saldo + P/L flutuante)
- [get_account_info](get_account_info.md) - Obtém todos os dados da conta de uma vez
