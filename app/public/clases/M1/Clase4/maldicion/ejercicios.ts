/* Práctica en Python: laboratorio de parámetros y ejercicios por bloques, con su revisor. */

export const LABORATORIO = `# Cambia estos valores y vuelve a ejecutar
NIVELES_DE_RUIDO = [0, 10, 100, 500, 1000, 2000]
INTENSIDAD = 0.5
K = 7
COMPONENTES = 5

rng = np.random.default_rng(0)


def ciudad(n):
    aire, trafico = rng.normal(size=n), rng.normal(size=n)
    X = np.column_stack([aire, aire, aire, trafico, trafico, trafico, aire, trafico])
    X = X + 0.4 * rng.normal(size=X.shape)
    y = np.digitize(aire + trafico, [-0.5, 1.0])  # 0 Verde, 1 Amarillo, 2 Rojo
    return X, y


def knn(Xtr, ytr, Xte, k):
    d = (Xte ** 2).sum(1)[:, None] + (Xtr ** 2).sum(1) - 2 * Xte @ Xtr.T
    cercanos = np.argsort(d, axis=1)[:, :k]
    return np.array([np.bincount(ytr[f], minlength=3).argmax() for f in cercanos])


def pca(Xtr, Xte, n):
    media = Xtr.mean(0)
    _, _, Vt = np.linalg.svd(Xtr - media, full_matrices=False)
    return (Xtr - media) @ Vt[:n].T, (Xte - media) @ Vt[:n].T


Xtr, ytr = ciudad(150)
Xte, yte = ciudad(100)
sin_pca, con_pca = [], []
for d in NIVELES_DE_RUIDO:
    A = np.hstack([Xtr, INTENSIDAD * rng.normal(size=(150, d))])
    B = np.hstack([Xte, INTENSIDAD * rng.normal(size=(100, d))])
    sin_pca.append(float((knn(A, ytr, B, K) == yte).mean()))
    P, Q = pca(A, B, COMPONENTES)
    con_pca.append(float((knn(P, ytr, Q, K) == yte).mean()))
    print(f"{d:>5} columnas basura | sin PCA: {sin_pca[-1]:.0%} | con PCA: {con_pca[-1]:.0%}")

grafica = {"tipo": "lineas", "etiquetas": [str(d) for d in NIVELES_DE_RUIDO],
           "series": [["Sin PCA", sin_pca], ["Con PCA", con_pca]]}
`

export type Bloque = { id: string; titulo: string; idea: string; plantilla: string; pistas: string[] }

export const BLOQUES: Bloque[] = [
  {
    id: "ruido",
    titulo: "Inyecta las columnas basura",
    idea: "Pega a la derecha de X una tabla de números aleatorios con n columnas. La gráfica muestra tu tabla: azul y rojo son valores positivos y negativos.",
    plantilla: `def inyectar_ruido(X, n, intensidad):
    # X tiene forma (filas, columnas). Devuelve una tabla con n columnas más,
    # normales con media 0 y desviación "intensidad"
    rng = np.random.default_rng(1)
    pass
`,
    pistas: ["Necesitas tantas filas de ruido como filas tiene X.", "rng.normal(media, desviación, (filas, columnas)) crea la tabla.", "np.hstack une dos tablas lado a lado."],
  },
  {
    id: "distancias",
    titulo: "Mide la distancia a todos",
    idea: "Devuelve un arreglo con la distancia Euclidiana desde el punto q a cada fila de X, sin usar for.",
    plantilla: `def distancias(q, X):
    pass
`,
    pistas: ["X - q resta q a todas las filas a la vez.", "Eleva al cuadrado y suma por filas con axis=1.", "Falta la raíz: np.sqrt (o usa np.linalg.norm con axis=1)."],
  },
  {
    id: "brecha",
    titulo: "Calcula la brecha",
    idea: "Dado el arreglo de distancias d, devuelve (máxima − mínima) / mínima. La gráfica usa tu función con cada vez más ruido.",
    plantilla: `def brecha(d):
    pass
`,
    pistas: ["Los arreglos tienen d.max() y d.min().", "Cuida los paréntesis: primero la resta, luego la división."],
  },
  {
    id: "pca",
    titulo: "Aplica PCA",
    idea: "Centra los datos con la media del entrenamiento y proyecta ambos conjuntos sobre las n primeras componentes. La gráfica dibuja tus dos primeras.",
    plantilla: `def aplicar_pca(X_train, X_test, n):
    media = X_train.mean(axis=0)
    U, S, Vt = np.linalg.svd(X_train - media, full_matrices=False)
    # cada fila de Vt es una componente principal
    # devuelve (train_reducido, test_reducido)
    pass
`,
    pistas: ["Solo necesitas las n primeras filas de Vt.", "Proyectar es multiplicar con @: datos centrados @ componentes transpuestas.", "El conjunto de prueba se centra con la MISMA media del entrenamiento."],
  },
]

export const REVISOR = String.raw`
import io, contextlib, traceback
import numpy as np

def ciudad(n, semilla):
    rng = np.random.default_rng(semilla)
    a, t = rng.normal(size=n), rng.normal(size=n)
    X = np.column_stack([a, a, a, t, t, t, a, t]) + 0.4 * rng.normal(size=(n, 8))
    return X, np.digitize(a + t, [-0.5, 1.0])

def revisar(entrada):
    modo, codigo = entrada.split("\n", 1)
    consola, espacio, error, pruebas, grafica = io.StringIO(), {"np": np, "__name__": "__main__"}, None, [], None
    try:
        with contextlib.redirect_stdout(consola):
            exec(compile(codigo, "<md>", "exec"), espacio)
    except Exception as e:
        lineas = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "<md>"]
        if isinstance(e, SyntaxError):
            lineas = [e.lineno]
        error = (f"Línea {lineas[-1]}: " if lineas else "") + f"{type(e).__name__}: {e}"

    def comprobar(nombre, ok):
        pruebas.append([nombre, None if ok else "mal"])

    if error is None:
        try:
            X, y = ciudad(60, 3)
            if modo == "lab":
                grafica = espacio.get("grafica")
            elif modo == "ruido":
                R = espacio["inyectar_ruido"](X, 400, 0.5)
                if R is None:
                    raise ValueError("La función todavía no devuelve nada")
                comprobar("Tiene 400 columnas más y las mismas filas", R.shape == (60, 408))
                comprobar("Conserva las columnas originales", np.allclose(R[:, :8], X))
                comprobar("El ruido tiene la intensidad pedida", abs(R[:, 8:].std() - 0.5) < 0.03 and abs(R[:, 8:].mean()) < 0.03)
                grafica = {"tipo": "matriz", "valores": R[:14, :32].tolist()}
            elif modo == "distancias":
                d = espacio["distancias"](X[0], X)
                if d is None:
                    raise ValueError("La función todavía no devuelve nada")
                comprobar("Una distancia por fila", np.shape(d) == (60,))
                comprobar("Los valores son correctos", np.shape(d) == (60,) and np.allclose(d, np.sqrt(((X - X[0]) ** 2).sum(1))))
                grafica = {"tipo": "tira", "valores": np.ravel(d).tolist()}
            elif modo == "brecha":
                f = espacio["brecha"]
                if f(np.array([2.0, 3.0, 5.0])) is None:
                    raise ValueError("La función todavía no devuelve nada")
                comprobar("Con distancias 2, 3 y 5 la brecha es 1.5", np.isclose(f(np.array([2.0, 3.0, 5.0])), 1.5))
                comprobar("Con distancias iguales es 0", np.isclose(f(np.array([7.0, 7.0])), 0))
                rng, niveles, valores = np.random.default_rng(5), [0, 10, 100, 1000, 3000], []
                for n in niveles:
                    R = np.hstack([X, rng.normal(0, 0.5, (60, n))])
                    valores.append(float(f(np.sqrt(((R[1:] - R[0]) ** 2).sum(1)))))
                grafica = {"tipo": "barras", "etiquetas": [f"{n} basura" for n in niveles], "valores": valores}
            elif modo == "pca":
                rng = np.random.default_rng(9)
                A, ya = ciudad(80, 1)
                B, _ = ciudad(30, 2)
                A = np.hstack([A, rng.normal(0, 0.4, (80, 100))])
                B = np.hstack([B, rng.normal(0, 0.4, (30, 100))]) + 0.5
                r = espacio["aplicar_pca"](A, B, 3)
                if r is None:
                    raise ValueError("La función todavía no devuelve nada")
                P, Q = r
                m = A.mean(0)
                V = np.linalg.svd(A - m, full_matrices=False)[2][:3]
                P0, Q0 = (A - m) @ V.T, (B - m) @ V.T
                formas = np.shape(P) == (80, 3) and np.shape(Q) == (30, 3)
                comprobar("Devuelve n columnas para train y test", formas)
                comprobar("El entrenamiento queda bien proyectado", formas and np.allclose(np.abs(P), np.abs(P0)))
                comprobar("La prueba usa la media del entrenamiento", formas and np.allclose(np.abs(Q), np.abs(Q0)))
                if formas:
                    grafica = {"tipo": "nube", "puntos": np.asarray(P)[:, :2].tolist(), "clases": ya.tolist()}
        except Exception as e:
            error = f"{type(e).__name__}: {e}"
    return {"salida": consola.getvalue()[-4000:], "error": error, "pruebas": pruebas, "grafica": grafica}
`
