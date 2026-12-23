# PWM dos motores

A velocidade de cada roda é definida por **PWM** (*Pulse Width Modulation*, modulação por largura de pulso): o pino liga e desliga muitas vezes por segundo, e o motor responde à média. O **duty cycle** é a fração do tempo em que o pino fica ligado. Na RoverLib, ele é a própria velocidade do comando:

| Comando | Duty cycle | Sinal a 1000 Hz |
|---|---|---|
| `forward(25)` | 25% | 0,25 ms ligado, 0,75 ms desligado |
| `forward(50)` | 50% | 0,5 ms ligado, 0,5 ms desligado |
| `forward(100)` | 100% | sempre ligado |

A calibração (`calibration` no `config.yaml`) multiplica a velocidade antes de ela virar duty cycle.

## Ligação

Cada motor usa duas entradas da ponte-H L298N. A que recebe o PWM define o sentido; a outra fica em 0.

| Motor | Frente (GPIO) | Trás (GPIO) |
|---|---|---|
| Direito | 17 | 26 |
| Esquerdo | 25 | 16 |

## Software ou hardware

O sinal pode ser gerado de duas formas, e a RoverLib escolhe sozinha:

| | PWM por software (padrão) | PWM por hardware (`pwm-pio`) |
|---|---|---|
| Quem gera o sinal | uma thread da RoverLib para cada pino | o chip RP1 da Raspberry Pi 5 |
| Precisão | os pulsos podem variar quando o processador está ocupado (por exemplo, com visão computacional) | constante, qualquer que seja a carga |
| Uso de CPU | cerca de 1,5% por pino a 1000 Hz, medido em um PC | nenhum |
| Requisitos | nenhum | Raspberry Pi 5 e quatro linhas no `config.txt` |

O código do seu projeto é o mesmo nos dois casos.

## Ativando o PWM por hardware

!!! warning "Ainda não testado no robô"
    O código segue o driver do kernel da Raspberry Pi e foi testado no PC, com arquivos do sistema simulados. Na primeira vez em uma Raspberry Pi, teste com as rodas suspensas.

**1. Atualize a RoverLib.** O módulo de GPIO precisa ser recompilado **antes** de ativar o overlay. Na pasta que contém o repositório `Rover`, com o ambiente virtual ativo:

```bash
pip install --force-reinstall --no-deps "./Rover/roverlib[cli]"
```

Se a instalação foi feita com o `rover_setup.sh` (modo de desenvolvimento), rode dentro de `Rover`: `pip install --force-reinstall --no-deps -e "./roverlib[cli]"`.

**2. Teste sem o overlay**, com as rodas suspensas. Os motores devem funcionar como antes.

**3. Ative o overlay nos quatro pinos.** Abra o arquivo com `sudo nano /boot/firmware/config.txt` e acrescente no final, depois de uma linha `[all]`:

```ini
[all]
dtoverlay=pwm-pio,gpio=17
dtoverlay=pwm-pio,gpio=26
dtoverlay=pwm-pio,gpio=25
dtoverlay=pwm-pio,gpio=16
```

**4. Reinicie e confira:**

```bash
sudo reboot
```

```bash
python -c "from roverlib.plugins.pin import has_pio_pwm; print([has_pio_pwm(n) for n in (17, 26, 25, 16)])"
```

O resultado deve ser `[True, True, True, True]`. Ao iniciar, cada motor passa a informar `(hardware)`:

```text
MotorDriver inicializado. Pinos: (17, 26)  Frequência PWM: 1000 Hz (hardware)
```

Para voltar ao PWM por software, apague as quatro linhas e reinicie.

!!! note "Limite de quatro pinos"
    Os quatro pinos dos motores ocupam todo o PIO da Raspberry Pi 5. Outros programas que usam o PIO, como alguns drivers de fita de LED, não funcionam ao mesmo tempo.

## Frequência

A frequência é a opção `pwm_frequency` da seção `motors` (padrão: 1000 Hz):

```yaml
motors:
  right: [17, 26]
  left: [25, 16]
  pwm_frequency: 1000
```

Com PWM por software, frequências mais altas gastam mais CPU e ficam menos precisas. Se mudar a frequência, refaça a calibração: a relação entre duty cycle e velocidade também muda.

## O que acontece quando o programa termina

Um pino mantém o último estado depois que o programa acaba. Por isso, a RoverLib zera o sinal de várias formas:

- **Fim normal ou erro no programa:** `with Rover.from_config(...)` ou `cleanup()` param os motores.
- **Programa morto à força** (`kill`, falha grave): um processo auxiliar zera os pinos.
- **Programa rodando, mas sem mandar comandos:** com a opção `command_timeout`, o Rover para sozinho. Veja [Configuração](configuracao.md).

Nada disso protege contra o travamento da própria Raspberry Pi. Nesse caso, desligue a alimentação dos motores.

## Usando PWM em outros componentes

Para um LED ou outro componente ligado direto à GPIO, use o plugin `pin`:

```python
from roverlib.plugins.pin import Pin, PinMode

# Por software: qualquer pino livre
with Pin(22, PinMode.DIGITAL_OUT) as led:
    led.pwm(0.3, frequency=500)      # 30% de brilho
    input("Enter para sair")
```

O modo `PinMode.PWM` (por hardware) aceita os pinos 12, 13, 18 e 19, com um overlay como `dtoverlay=pwm-2chan`, ou os pinos com `pwm-pio`. Os servos da câmera não usam a GPIO: quem gera o PWM deles é o PCA9685 (veja [Pan-tilt da câmera](api/pan_tilt.md)).

## Problemas comuns

`GPIO N esta reservado para PWM`
:   O overlay `pwm-pio` está ativo nesse pino, e o programa tentou abri-lo em um modo digital. Use `PinMode.PWM` ou remova a linha do `config.txt`.

`GPIO N nao suporta PWM hardware`
:   O pino foi aberto com `PinMode.PWM`, mas não tem PWM por hardware. Ative o `pwm-pio` para ele ou use `PinMode.DIGITAL_OUT`.

A mensagem mostra `(software)` mesmo com o overlay
:   O PWM por hardware precisa estar ativo nos **dois** pinos do motor. Confira as quatro linhas do `config.txt`, se a placa é uma Raspberry Pi 5 e se ela foi reiniciada.

Os motores deixaram de funcionar depois de ativar o overlay
:   Provavelmente o módulo de GPIO é antigo e não reconhece o overlay. Repita o passo 1.

## Para saber mais

- [GPIO (plugin pin)](api/pin.md) e [Movimento](api/movimento.md), na referência da API.
- [Locomoção diferencial](aprender/aula1-locomocao.md): por que o mesmo PWM gera velocidades diferentes em cada roda.
