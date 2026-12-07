/* Plantilla, revisor en Python y tips graduales (nunca incluyen el código resuelto). */

/** Parte ya escrita: datos y conversión a una escala comparable. */
export const PREFIJO = `from math import sqrt

# Datos simulados: (lat, lon, pm25, incidentes_al_mes, alerta)
datos = [
    (6.248, -75.569, 47, 37, "Rojo"),       # La Candelaria
    (6.214, -75.585, 43, 29, "Rojo"),       # Guayabal
    (6.290, -75.571, 35, 25, "Amarillo"),   # Castilla
    (6.245, -75.592, 28, 20, "Amarillo"),   # Laureles
    (6.206, -75.564, 27, 22, "Amarillo"),   # El Poblado
    (6.281, -75.556, 29, 18, "Amarillo"),   # Aranjuez
    (6.255, -75.615, 16, 6, "Verde"),       # San Javier
    (6.304, -75.580, 20, 9, "Verde"),       # Doce de Octubre
    (6.299, -75.545, 22, 8, "Verde"),       # Popular
    (6.257, -75.545, 23, 11, "Verde"),      # Villa Hermosa
]


def a_vector(lat, lon, pm25, incidentes):
    # ya está listo: pone todo en una escala comparable (km y decenas)
    return [(lat - 6.185) * 110.6, (lon + 75.63) * 110.6, pm25 / 10, incidentes / 10]


`

/** Una plantilla por función, en el orden de las pruebas del revisor. */
export const SEGMENTOS = [
  `def distancia_euclidiana(a, b):
    # TODO 1: a y b son listas de números del mismo tamaño
    pass
`,
  `def distancia_manhattan(a, b):
    # TODO 2
    pass
`,
  `def vecinos_cercanos(nuevo, k, distancia):
    # TODO 3: devuelve una lista con las k parejas (distancia, alerta)
    # más cercanas, de la menor a la mayor distancia
    pass
`,
  `def votar(vecinos):
    # TODO 4: devuelve la alerta con más votos.
    # En empate gana la del vecino más cercano.
    pass
`,
]

/** Parte ya escrita: usa las cuatro funciones. */
export const SUFIJO = `def predecir(nuevo, k, distancia):
    return votar(vecinos_cercanos(nuevo, k, distancia))


# Consultas: (lat, lon, pm25, incidentes)
consultas = [(6.250, -75.575, 40, 30), (6.270, -75.600, 20, 10), (6.234, -75.557, 25, 15)]
for c in consultas:
    q = a_vector(*c)
    print(f"{c} -> Euclidiana: {predecir(q, 3, distancia_euclidiana)} | Manhattan: {predecir(q, 3, distancia_manhattan)}")
`

export const REVISOR = String.raw`
import io, contextlib, traceback, math

def revisar(codigo):
    consola, espacio, error = io.StringIO(), {"__name__": "__main__"}, None
    try:
        with contextlib.redirect_stdout(consola):
            exec(compile(codigo, "<knn>", "exec"), espacio)
    except Exception as e:
        lineas = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "<knn>"]
        if isinstance(e, SyntaxError):
            lineas = [e.lineno]
        donde = f"Línea {lineas[-1]}: " if lineas else ""
        error = f"{donde}{type(e).__name__}: {e}"

    pruebas = []

    def prueba(nombre, f):
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                tip = f()
        except Exception as e:
            tip = "excepcion:" + type(e).__name__ + ": " + str(e)
        pruebas.append([nombre, tip])

    def igual(x, y):
        return x is not None and math.isclose(float(x), y, abs_tol=1e-9)

    def euclidiana():
        f = espacio["distancia_euclidiana"]
        r = f([0, 0], [3, 4])
        if r is None: return "vacia"
        if igual(r, 25): return "sin_raiz"
        if igual(r, 7): return "es_manhattan"
        if not igual(r, 5): return "euc_otra"
        if not igual(f([1, 1, 1, 1], [2, 2, 2, 2]), 2): return "dos_dimensiones"

    def manhattan():
        f = espacio["distancia_manhattan"]
        r = f([0, 0], [3, -4])
        if r is None: return "vacia"
        if igual(r, 1) or igual(r, -1): return "sin_abs"
        if igual(r, 5): return "es_euclidiana"
        if not (igual(r, 7) and igual(f([5, 5], [1, 2]), 7)): return "man_otra"
        if not igual(f([1, 1, 1, 1], [2, 0, 2, 0]), 4): return "dos_dimensiones"

    def con_datos(filas, f):
        antes = espacio["datos"], espacio["a_vector"]
        espacio["datos"] = filas
        espacio["a_vector"] = lambda a, b, c, d: [a, b, c, d]
        try:
            return f()
        finally:
            espacio["datos"], espacio["a_vector"] = antes

    def vecinos():
        filas = [(9, 0, 0, 0, "Rojo"), (1, 0, 0, 0, "Verde"), (5, 0, 0, 0, "Amarillo"), (2, 0, 0, 0, "Verde"), (7, 0, 0, 0, "Rojo")]
        dist = lambda a, b: sum(abs(x - y) for x, y in zip(a, b))
        r = con_datos(filas, lambda: espacio["vecinos_cercanos"]([0, 0, 0, 0], 3, dist))
        if r is None: return "vacia"
        r = list(r)
        if len(r) != 3: return "cuantos_k"
        if not all(isinstance(p, (tuple, list)) and len(p) == 2 and isinstance(p[1], str) for p in r): return "sin_etiqueta"
        d = [float(p[0]) for p in r]
        if sorted(d) == [5, 7, 9]: return "los_lejanos"
        if d != sorted(d): return "sin_ordenar"
        if d != [1, 2, 5]: return "no_son_cercanos"
        if [p[1] for p in r] != ["Verde", "Verde", "Amarillo"]: return "etiqueta_cruzada"

    def votacion():
        f = espacio["votar"]
        r = f([(1, "Rojo"), (2, "Verde"), (3, "Verde")])
        if r is None: return "vacia"
        if r == "Rojo": return "solo_el_cercano"
        if r != "Verde": return "voto_otro"
        if f([(1, "Amarillo"), (2, "Rojo"), (3, "Rojo"), (4, "Amarillo")]) != "Amarillo": return "empate"
        if f([(1, "Verde"), (2, "Rojo")]) != "Verde" or f([(1, "Rojo"), (2, "Verde")]) != "Rojo": return "empate"

    def completo():
        filas = [(1, 1, 0, 0, "Verde"), (3, 3, 0, 0, "Rojo"), (0, 5, 0, 0, "Verde"), (-3, -3, 0, 0, "Rojo"), (6, 0, 0, 0, "Rojo")]
        def f():
            p = espacio["predecir"]
            return (p([0, 0, 0, 0], 3, espacio["distancia_euclidiana"]), p([0, 0, 0, 0], 3, espacio["distancia_manhattan"]))
        if con_datos(filas, f) != ("Rojo", "Verde"): return "completo"

    if error is None:
        prueba("Distancia Euclidiana", euclidiana)
        prueba("Distancia Manhattan", manhattan)
        prueba("Selección de los K vecinos", vecinos)
        prueba("Votación y empates", votacion)
        prueba("Comparación de ambas métricas", completo)
    return {"salida": consola.getvalue()[-5000:], "error": error, "pruebas": pruebas}
`

/* Cada problema tiene tips de menos a más concretos. */
export const TIPS: Record<string, string[]> = {
  vacia: ["Esta función todavía no devuelve nada. Empieza por ella.", "Necesita un return. Piensa primero cómo lo harías a mano, como en el paso 2.", "Reemplaza el pass: calcula en una variable y devuélvela."],
  sin_raiz: ["¡Casi! El número es demasiado grande.", "Repasa la fórmula: ¿qué envuelve a toda la suma de cuadrados?", "Te falta la raíz cuadrada; sqrt ya está importada."],
  es_manhattan: ["Eso mide cuadras, no el vuelo del dron.", "La Euclidiana eleva cada diferencia antes de sumar.", "Cuadrados de las diferencias, suma y al final raíz."],
  es_euclidiana: ["Eso es el vuelo del dron; aquí se camina por cuadras.", "Manhattan no usa cuadrados ni raíz.", "Suma las diferencias sin signo."],
  euc_otra: ["El resultado no coincide para los puntos (0,0) y (3,4).", "Debe dar 5: revisa el orden restar → elevar → sumar → raíz.", "Recorre las parejas de coordenadas de a y b a la vez."],
  sin_abs: ["Las diferencias se están cancelando entre sí.", "Una cuadra hacia atrás también se camina: ¿cómo quitas el signo?", "Python tiene la función abs(); úsala en cada diferencia, no en el total."],
  man_otra: ["El resultado no coincide con las cuadras recorridas.", "Es la suma de las diferencias sin signo, coordenada por coordenada.", "Recorre a y b a la vez y acumula."],
  dos_dimensiones: ["Funciona con dos coordenadas, pero los datos tienen cuatro.", "No uses a[0] y a[1] fijos: recorre todas las posiciones.", "Investiga zip(a, b) dentro de sum(...)."],
  cuantos_k: ["No estás devolviendo exactamente K vecinos.", "Primero calcula todas las distancias, después recorta.", "Con listas, [:k] toma los primeros k elementos."],
  sin_etiqueta: ["Si solo guardas distancias, luego no sabrás de quién era cada una.", "Cada elemento debe ser una pareja: (distancia, alerta).", "Al recorrer datos, la alerta es el último valor de la fila y los demás van a a_vector."],
  los_lejanos: ["Elegiste los vecinos más lejanos.", "¿En qué dirección estás ordenando?", "El orden debe ir de menor a mayor antes de recortar."],
  sin_ordenar: ["Los vecinos no vienen de menor a mayor.", "Ordena la lista completa antes de quedarte con K.", "sorted() ordena parejas por su primer elemento."],
  no_son_cercanos: ["No son los tres más cercanos.", "¿Recortas antes de ordenar? ¿Usas la función distancia que recibes?", "Convierte cada fila con a_vector, mide con distancia(nuevo, vector), ordena y recorta."],
  etiqueta_cruzada: ["Las distancias están bien, pero las etiquetas no corresponden.", "Probablemente ordenaste distancias y alertas por separado.", "Únelas en parejas antes de ordenar."],
  solo_el_cercano: ["Estás escuchando solo al vecino más cercano (como K = 1).", "Hay que contar cuántos votos tiene cada alerta.", "Un diccionario de conteos o collections.Counter te ayuda."],
  voto_otro: ["La alerta devuelta no es la más votada.", "Devuelve el texto de la alerta, no el conteo ni la distancia.", "Cuenta por alerta y elige la de mayor conteo."],
  empate: ["La mayoría funciona; falta el empate.", "Como los vecinos llegan ordenados, ¿cuál de las empatadas aparece primero?", "Halla el máximo de votos y recorre los vecinos en orden hasta encontrar una alerta con ese máximo."],
  completo: ["Las piezas pasan por separado, pero el resultado conjunto no.", "Revisa que vecinos_cercanos use la función distancia que recibe, no siempre la misma.", "No fijes K ni la métrica dentro de tus funciones."],
  sintaxis: ["Python no pudo leer o ejecutar tu código. Mira el número de línea.", "Revisa dos puntos, paréntesis y que la sangría sea de 4 espacios.", "Comenta lo último que escribiste, ejecuta y vuelve a añadirlo poco a poco."],
}
