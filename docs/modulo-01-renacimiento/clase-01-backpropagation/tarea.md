# Tarea de Profundización — Clase 1

> **Filosofía Aetheris:** No hay calificaciones tradicionales. Esta tarea está diseñada para que pongamos a prueba nuestra intuición matemática y comprobemos con lápiz y papel por qué el Deep Learning estuvo estancado durante años antes de ReLU.

---

## Enunciado

!!! question "Pregunta de Investigación"
    Calcula la derivada exacta de la función **Sigmoide** $\sigma(x) = \frac{1}{1 + e^{-x}}$.  
    Explica matemáticamente por qué el valor máximo de esta derivada ($0.25$) **destruye el aprendizaje en redes de más de 5 capas**, y compara este comportamiento con la derivada de **ReLU**.

---

## Pistas antes de abrir la solución

1. Reescribamos la sigmoide como $(1 + e^{-x})^{-1}$ y apliquemos la regla de la cadena.
2. Para encontrar el máximo de $\sigma'(x)$, definamos $p = \sigma(x) \in (0, 1)$ y maximicemos la parábola $f(p) = p(1 - p)$.
3. Volvamos al **Paso 4 (Backward Pass)** de la [Sesión 1A](sesion-1a-teoria.md) y evaluemos qué sucede cuando multiplicamos $L = 5$ o $L = 10$ factores menores o iguales a $0.25$. Si usted quiere repasar las derivadas de Sigmoide y ReLU, revise el [Apéndice C · Funciones de Activación](apendices/funciones-de-activacion.md).

---

## Solución de Referencia

??? success "Desplegar solución matemática completa"

    ### A. Derivada exacta de la Sigmoide

    Partimos de $\sigma(x) = \frac{1}{1 + e^{-x}} = (1 + e^{-x})^{-1}$:

    $$
    \begin{aligned}
    \sigma'(x)
    &= -(1 + e^{-x})^{-2}\bigl(-e^{-x}\bigr) \\
    &= \frac{e^{-x}}{(1 + e^{-x})^2} \\
    &= \frac{1}{1 + e^{-x}} \cdot \frac{(1 + e^{-x}) - 1}{1 + e^{-x}} \\
    &= \sigma(x)\bigl(1 - \sigma(x)\bigr)
    \end{aligned}
    $$

    ---

    ### B. El colapso en redes profundas (Desvanecimiento del Gradiente)

    Sea $p = \sigma(x) \in (0, 1)$. La función $f(p) = p(1 - p)$ alcanza su máximo global en $p = 0.5$ (es decir, en $x = 0$), donde:

    $$
    \max_{x \in \mathbb{R}} \sigma'(x) = \sigma'(0) = 0.5 \cdot (1 - 0.5) = \mathbf{0.25}
    $$

    En una red de $L$ capas, el gradiente que llega a la primera matriz de pesos $\textcolor{SeaGreen}{W_1}$ multiplica las derivadas locales de todas las capas posteriores:

    $$
    \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial W_1}} \propto \prod_{l=1}^{L} \sigma'(\textcolor{CornflowerBlue}{z_l}) \, \textcolor{SeaGreen}{W_l}
    $$

    Incluso en el **mejor escenario posible** ($\sigma'(z_l) = 0.25$ en todas las capas y pesos unitarios):

    | Profundidad ($L$) | Factor máximo $(0.25)^L$ | Efecto sobre la señal de error |
    | :---: | :---: | :--- |
    | 1 capa | $0.25$ | Atenuación leve |
    | 3 capas | $0.0156$ | Menos del 2% del gradiente original |
    | **5 capas** | **$0.000976$** | **Menos del 0.1% — las primeras capas casi no aprenden** |
    | 10 capas | $9.5 \times 10^{-7}$ | Gradiente prácticamente nulo (*Vanishing Gradient*) |

    Si además alguna neurona cae en zona saturada ($|z_l|$ grande), su derivada $\sigma'(z_l) \approx 0$ apaga el gradiente de inmediato.

    ---

    ### C. Comparación con ReLU

    $$
    \operatorname{ReLU}(x) = \max(0, x) \implies \operatorname{ReLU}'(x) =
    \begin{cases}
    1 & \text{si } x > 0 \\
    0 & \text{si } x < 0
    \end{cases}
    $$

    - **Ventaja decisiva:** Para neuronas activas ($x > 0$), multiplicar por **$1$** a través de decenas de capas preserva la magnitud del gradiente sin atenuación exponencial ($1^L = 1$).
    - **Contrapartida (*Dying ReLU*):** Si una actualización demasiado grande empuja los pesos de una neurona a producir siempre $z < 0$, su derivada será $0$ permanentemente y la neurona dejará de actualizarse. Variantes como *Leaky ReLU*, *ELU* o *GELU* mitigan este efecto.
