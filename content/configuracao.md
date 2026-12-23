# Configuração (`config.yaml`)

O `config.yaml` descreve o hardware do Rover. `Rover.from_config("config.yaml")` cria **apenas os componentes cujas seções estão presentes**:

| Seção | Componente | Acesso |
|---|---|---|
| `motors:` | motores (ponte-H L298N) | `rover.move` |
| `camera:` | Picamera2 ou webcam | `rover.camera` |
| `lidar:` | Lidar TF-Luna | `rover.lidar` |
| `pan_tilt:` | servos da câmera (PAN 360°, TILT 180°) | `rover.pan_tilt` |
| `imu:` | giroscópio MPU6050 | `rover.imu` |

Uma seção vazia (por exemplo, só `camera:`) usa os valores padrão.

## Exemplo completo

```yaml
motors:
  right: [17, 26]
  left: [25, 16]
  calibration:
    right: 1
    left: 1
  pwm_frequency: 1000
  simulate: auto

camera:
  width: 640
  height: 480
  fps: 30
  index: 0
  webcam: auto
  vertical_flip: false
  horizontal_flip: false
  format: bgr
  brightness: 0.0
  contrast: 1.0
  saturation: 1.0
  focus: continuous

lidar:
  port: /dev/ttyAMA0
  baudrate: 115200
  simulate: auto
  simulated_distance: 200

pan_tilt:
  address: 0x40
  simulate: auto
  pan:
    channel: 0
    trim: 0
    invert: true
    min: -50
    max: 50
    degrees_per_second: [125, 100]
    calibration_speed: 20
  tilt:
    channel: 1
    min: 45
    max: 135
    center: 90
    invert: false

imu:
  address: 0x68
  bus: 1
  gyro_range: 500
  axis: z
  invert: false
  simulate: auto
```

## `motors`

| Opção | Padrão | Descrição |
|---|---|---|
| `right` | `[17, 26]` | Pinos GPIO (numeração BCM) ligados às entradas IN3 e IN4 da ponte-H (motor direito) |
| `left` | `[25, 16]` | Pinos GPIO ligados às entradas IN1 e IN2 (motor esquerdo) |
| `calibration.right` / `calibration.left` | `1` | Multiplicam a velocidade de cada lado em todos os comandos de movimento (inclusive os giros). Se o Rover puxa para a esquerda em `forward()`, o motor direito está mais rápido: reduza `calibration.right` (ex.: `0.95`) |
| `pwm_frequency` | `1000` | Frequência do PWM, em Hz. O sinal é gerado por software ou, na Raspberry Pi 5 com o overlay `pwm-pio`, pelo hardware ([como ativar](pwm-motores.md)) |
| `command_timeout` | — | Segurança: tempo, em segundos, sem um novo comando para o Rover parar sozinho (ex.: `0.5`). Use em programas que repetem o comando a cada ciclo; quem chama `forward()` uma única vez vai parar após esse tempo. Movimentos com `duration` não são interrompidos. Sem a opção, o movimento continua até o próximo comando |
| `min_power` | `0` | Zona morta: menor PWM, em %, que faz as rodas girarem. As velocidades acima de 0 passam a ocupar a faixa de `min_power` a 100, então valores baixos também movem o Rover |
| `max_speed` | — | Velocidade de uma roda com potência 100, em m/s. Necessária para `rover.move.set_velocity()` |
| `track_width` | — | Distância entre as rodas esquerda e direita, em metros. Necessária para `rover.move.set_velocity()` |
| `simulate` | `auto` | `auto`: simula quando não há GPIO (PC). `true`: sempre simula. `false`: exige o hardware e gera erro se a GPIO não estiver disponível |

A variável de ambiente `ROVER_SIMULATE=1` força a simulação sem alterar o arquivo, mas só nas seções com `simulate: auto` (o padrão). Um `simulate: true` ou `false` no arquivo tem prioridade sobre a variável. Ela vale para os motores, o Lidar, o pan-tilt e o giroscópio; a câmera continua real.

### Medindo o Rover

Com `max_speed` e `track_width`, o programa pode pedir velocidades em unidades físicas:

```python
rover.move.set_velocity(0.2)               # 0,2 m/s para a frente
rover.move.set_velocity(0.2, 0.5)          # em curva: 0,5 rad/s para a esquerda
rover.move.set_velocity(0, -0.5, duration=2)   # gira para a direita por 2 s
```

Meça nesta ordem, com a bateria carregada e no piso em que o Rover vai andar:

1. **`calibration`**: ajuste até o Rover andar reto.
2. **`min_power`**: com `min_power: 0`, aumente a velocidade de `forward()` aos poucos (10, 15, 20...). O primeiro valor em que as duas rodas giram com o Rover no chão é o `min_power`.
3. **`max_speed`**: faça o Rover andar com `forward(100)`, cronometre a passagem entre duas marcas no chão e divida a distância pelo tempo. Deixe um espaço antes da primeira marca, para ele já passar na velocidade final.
4. **`track_width`**: meça com uma trena, do centro de uma roda ao centro da outra. Se os giros saírem curtos, aumente o valor; se passarem do ponto, diminua.

!!! warning "É uma estimativa"
    O Rover atual não tem encoders para medir a velocidade das rodas. O resultado muda com a bateria, o piso e o peso. O `min_power` também muda a velocidade real de todos os comandos: se alterá-lo, meça de novo o `time_to_turn` usado em `turn_degrees()`.

O sentido do giro segue a convenção da robótica: em `set_velocity()`, positivo é para a **esquerda**. Em `turn_degrees()`, positivo é para a direita.

## `camera`

| Opção | Padrão | Descrição |
|---|---|---|
| `width`, `height` | `640`, `480` | Tamanho dos frames, em pixels |
| `fps` | `30` | Quadros por segundo |
| `index` | `0` | Qual câmera usar, se houver mais de uma |
| `webcam` | `auto` | `auto`: Picamera2 na Raspberry Pi, webcam no PC. `true`: sempre webcam. `false`: exige a Picamera2 |
| `vertical_flip`, `horizontal_flip` | `false` | Espelham a imagem. Com a câmera de cabeça para baixo, use os dois como `true` (apenas Picamera2; ignorados na webcam) |
| `format` | `bgr` | Formato de cor dos frames: `bgr` (padrão do OpenCV, use com `cv2.imshow()` e `ProcessingImage`), `rgb` (MediaPipe, PIL, Matplotlib), `gray` (tons de cinza) ou `hsv` |
| `brightness` | — | Brilho, de -1.0 a 1.0. É um ajuste forte: soma cerca de 255 × valor a cada pixel, então ±0.1 já muda bastante (apenas Picamera2) |
| `contrast`, `saturation` | — | Contraste e saturação, de 0 a 32; 1.0 mantém a imagem original (apenas Picamera2) |
| `focus` | `continuous` | Foco, em câmeras com autofoco. `continuous`: ajusta o tempo todo. `manual`: lente parada. Número: posição fixa, em dioptrias (1 / distância em metros; `2` foca a 50 cm, `0` no infinito). Ignorado na webcam e em câmeras de foco fixo. Veja [Câmera e foco](camera.md) |

Se a câmera não puder ser iniciada (por exemplo, PC sem webcam), aparece um aviso e o programa continua; usar `rover.camera` gera um erro explicando a falha.

## `lidar`

| Opção | Padrão | Descrição |
|---|---|---|
| `port` | `/dev/ttyAMA0` | Porta serial onde o TF-Luna está ligado |
| `baudrate` | `115200` | Velocidade da comunicação serial |
| `simulate` | `auto` | `auto`: simula quando o `pyserial` ou a porta não existem (PC). `true`: sempre simula. `false`: exige o sensor |
| `simulated_distance` | `200` | Distância, em cm, informada pelo Lidar simulado. Mude durante o programa com `rover.lidar.set_distance(cm)` |

Assim como a câmera, uma falha ao iniciar o Lidar real vira um aviso, e o restante do Rover continua funcionando.

## `pan_tilt`

Os dois servos que movem a câmera, ligados a um PCA9685 (I²C).

| Opção | Padrão | Descrição |
|---|---|---|
| `address` | `0x40` | Endereço I²C do PCA9685 |
| `simulate` | `auto` | `auto`: simula quando não há I²C (PC). `true`: sempre simula. `false`: exige o hardware |
| `pan.channel` | `0` | Canal do PCA9685 do servo **PAN** (horizontal, **360°**, rotação contínua) |
| `pan.trim` | `0` | Velocidade (-1.0 a 1.0) em que o PAN fica realmente parado. Ajuste se a câmera girar devagar sozinha após `stop_pan()` (ex.: `0.03`) |
| `pan.invert` | `false` | Inverte o sentido, se `pan_right()` girar para a esquerda |
| `pan.min`, `pan.max` | `-50`, `50` | Limites do giro, em graus (0° = câmera de frente; positivo = direita). O PAN para sozinho ao chegar neles. No Rover, protegem o cabo flat da câmera. `null` desliga o limite |
| `pan.degrees_per_second` | `125` | Graus por segundo do PAN na velocidade `calibration_speed`. Um número ou `[direita, esquerda]`, se um sentido for mais rápido. Usado para estimar a posição: meça no seu Rover |
| `pan.calibration_speed` | `20` | Velocidade (0 a 100) usada na medição acima; é também a velocidade padrão de `pan_to()` |
| `pan.pulse` | `[500, 2500]` | Pulsos mínimo e máximo do servo, em µs |
| `tilt.channel` | `1` | Canal do servo **TILT** (vertical, **180°**, posição) |
| `tilt.min`, `tilt.max` | `0`, `180` | Limites de ângulo, para não forçar o suporte da câmera |
| `tilt.center` | `90` | Ângulo com a câmera olhando para frente (usado por `center()`) |
| `tilt.invert` | `false` | Inverte o sentido, se `tilt_up()` abaixar a câmera |
| `tilt.hold` | `true` | Ao encerrar, o TILT continua segurando a câmera no centro (sem sinal, o peso da câmera a faria cair) |
| `tilt.pulse` | `[500, 2500]` | Pulsos mínimo e máximo do servo, em µs |

!!! warning "Posição do PAN ainda em validação"
    Nos testes com o Rover, a posição estimada do servo de 360° se mostrou imprecisa: a velocidade real do servo varia com a tensão, com o esforço do cabo da câmera e com o tempo de partida. Use os giros por tempo (`pan_left()`, `pan_right()` com `duration`) com cuidado e confira visualmente os limites. Está em estudo a troca do PAN por um servo de posição (180°).

!!! note "Como o PAN sabe onde está?"
    O servo de 360° gira continuamente e não informa sua posição: ele é controlado por **velocidade** (como as rodas). O `PanTilt` **estima** o ângulo multiplicando a velocidade pelo tempo de giro, considerando que o programa começa com a câmera de frente (0°). É assim que ele respeita `pan.min`/`pan.max`, e que `pan_to()`, `pan_degrees()` e `center()` funcionam. Ao encerrar, a câmera volta para a frente. Se a estimativa se perder, alinhe a câmera e chame `reset_pan_position()`.

    Para medir `degrees_per_second`, desligue os limites antes (`min: null` e `max: null`): com eles, o PAN para no limite **estimado**, que depende justamente do valor que você está medindo. Gire com velocidade 20 entre duas marcas, cronometre e divida o ângulo entre as marcas pelo tempo. Repita no outro sentido e depois volte os limites. Outra opção é o script `plugins/PCAServos/examples/camera_pantilt.py`, que move os servos diretamente, sem os limites do `PanTilt`. Sem limites, cuidado para não forçar o cabo flat da câmera.

## `imu`

O giroscópio MPU6050, no mesmo barramento I²C dos servos. O Rover precisa estar **parado** quando o programa começa, porque o sensor é calibrado por cerca de 1 s. O uso está em [Giroscópio](giroscopio.md).

| Opção | Padrão | Descrição |
|---|---|---|
| `address` | `0x68` | Endereço I²C: `0x68`, ou `0x69` se o pino AD0 estiver em 3,3 V |
| `bus` | `1` | Barramento I²C. O `1` é o dos pinos GPIO 2 e 3 |
| `invert` | `false` | `true` se a placa estiver de cabeça para baixo |
| `axis` | `z` | Eixo do sensor que fica na vertical. `z` é a placa deitada; use `x` ou `y` se ela estiver em pé |
| `gyro_range` | `500` | Maior giro medido, em graus por segundo: `250`, `500`, `1000` ou `2000`. Valores menores são mais precisos, mas um giro acima do limite é medido errado |
| `simulate` | `auto` | `auto`: simula fora da Raspberry Pi ou sem I²C. `true`: sempre simula. `false`: exige o sensor |

Uma falha ao iniciar o sensor vira um aviso, e o restante do Rover continua funcionando.

## Formato antigo dos exemplos

Os exemplos da pasta `examples/` usam os motores dentro de `gpio: motor:`. `Rover.from_config` também aceita esse formato:

```yaml
gpio:
  motor:
    right: [17, 26]
    left: [25, 16]
    calibration:
      right: 1
      left: 1
```

## Lendo outras configurações

Para guardar parâmetros do seu próprio programa (velocidades, ganhos do PID…) no mesmo arquivo, use `Config`:

```python
from roverlib import Config

config = Config("config.yaml")
pid = config.get("pid")      # ex.: {"kp": 0.4, "ki": 0, "kd": 0.1}
```
