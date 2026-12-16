import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.comments import Comment
from datetime import date

salida = sys.argv[1]
POSICIONES = ["Arquero","Defensa central","Lateral derecho","Lateral izquierdo","Volante central","Volante interno","Mediapunta","Extremo","Delantero"]
F = "Arial"
VERDE = "0B3D2E"
titulo = Font(name=F, bold=True, size=14, color=VERDE)
cab = Font(name=F, bold=True, color="FFFFFF")
cab_fill = PatternFill("solid", fgColor="14724F")
entrada = PatternFill("solid", fgColor="FFFDE7")
ej_font = Font(name=F, italic=True, color="7A7A7A")
normal = Font(name=F)
borde = Border(bottom=Side(style="thin", color="D9D9D9"))

wb = Workbook()
ins = wb.active
ins.title = "Instrucciones"
lineas = [
    ("Plantilla para importar el plantel", titulo),
    ("", None),
    ("Cómo completarla", Font(name=F, bold=True, size=11)),
    ("1. Completá las hojas Jugadores, Minutos y Lesiones. Las celdas amarillas son las que se llenan.", normal),
    ("2. Las columnas con lista desplegable (posición, pierna, estado, titular) aceptan solo esas opciones.", normal),
    ("3. Las fechas van como fecha de Excel (dd/mm/aaaa).", normal),
    ("4. El dorsal identifica al jugador: en Minutos y Lesiones se usa el dorsal para saber de quién es cada fila.", normal),
    ("5. La fila gris de cada hoja es un ejemplo (nombre \"Ejemplo\" / dorsal 0) y no se importa. Podés borrarla.", normal),
    ("6. En la app: Plantel → Importar → elegí este archivo. Si importás de nuevo, se actualiza lo que ya estaba (no se duplica).", normal),
    ("", None),
    ("Qué se importa de cada hoja", Font(name=F, bold=True, size=11)),
    ("Jugadores: dorsal, nombre, apellido, posición, pierna hábil, fecha de nacimiento (la edad se calcula sola) y estado.", normal),
    ("Minutos: un renglón por jugador y partido, con torneo, rival, minutos jugados y si fue titular.", normal),
    ("Lesiones (opcional): historial de lesiones. Las nuevas lesiones las puede cargar el DT directo en la app.", normal),
    ("", None),
    ("Obligatorio: dorsal y nombre del jugador; en Minutos, dorsal, fecha, rival y minutos; en Lesiones, dorsal, lesión e inicio.", Font(name=F, bold=True, color="C92A2A")),
]
for i, (t, f) in enumerate(lineas, 1):
    c = ins.cell(row=i, column=1, value=t)
    if f: c.font = f
ins.column_dimensions["A"].width = 115

def hoja(nombre, columnas, ejemplo, anchos):
    ws = wb.create_sheet(nombre)
    for j, (col, nota) in enumerate(columnas, 1):
        c = ws.cell(row=1, column=j, value=col)
        c.font, c.fill = cab, cab_fill
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        if nota: c.comment = Comment(nota, "Plantilla")
        ws.column_dimensions[c.column_letter].width = anchos[j-1]
    for j, v in enumerate(ejemplo, 1):
        c = ws.cell(row=2, column=j, value=v)
        c.font = ej_font
    for r in range(3, 63):
        for j in range(1, len(columnas)+1):
            c = ws.cell(row=r, column=j)
            c.fill, c.font, c.border = entrada, normal, borde
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = "A2"
    return ws

def lista(ws, opciones, rango):
    dv = DataValidation(type="list", formula1='"' + ",".join(opciones) + '"', allow_blank=True,
                        showErrorMessage=True, errorTitle="Valor no válido", error="Elegí una opción de la lista.")
    ws.add_data_validation(dv); dv.add(rango)

def fechas(ws, rango):
    dv = DataValidation(type="date", operator="between", formula1="DATE(1950,1,1)", formula2="DATE(2100,12,31)",
                        allow_blank=True, showErrorMessage=True, error="Poné una fecha válida (dd/mm/aaaa).")
    ws.add_data_validation(dv); dv.add(rango)

def entero(ws, rango, minimo, maximo, msg):
    dv = DataValidation(type="whole", operator="between", formula1=str(minimo), formula2=str(maximo),
                        allow_blank=True, showErrorMessage=True, error=msg)
    ws.add_data_validation(dv); dv.add(rango)

# Jugadores
j = hoja("Jugadores",
    [("Dorsal", "Número de camiseta (1 a 99). No se puede repetir."), ("Nombre", None), ("Apellido", None),
     ("Posición", "Elegí de la lista."), ("Pierna hábil", "Derecha, Izquierda o Ambas."),
     ("Fecha de nacimiento", "dd/mm/aaaa. La app calcula la edad."), ("Edad", "Se calcula sola, no hace falta tocarla."),
     ("Estado", "Disponible, Dudoso o Baja. Si se deja vacío, queda Disponible.")],
    [0, "Ejemplo", "Pérez", "Volante central", "Derecha", date(1998, 3, 14), None, "Disponible"],
    [9, 18, 18, 20, 14, 20, 8, 14])
for r in range(2, 63):
    j.cell(row=r, column=6).number_format = "dd/mm/yyyy"
    c = j.cell(row=r, column=7, value=f'=IF(F{r}="","",DATEDIF(F{r},TODAY(),"y"))')
    c.fill = PatternFill(fill_type=None); c.font = ej_font if r == 2 else Font(name=F, color="555555")
lista(j, POSICIONES, "D2:D62"); lista(j, ["Derecha","Izquierda","Ambas"], "E2:E62")
lista(j, ["Disponible","Dudoso","Baja"], "H2:H62"); fechas(j, "F2:F62")
entero(j, "A2:A62", 0, 99, "El dorsal va de 1 a 99.")

# Minutos
m = hoja("Minutos",
    [("Dorsal", "Dorsal del jugador (el de la hoja Jugadores)."), ("Jugador", "Se completa solo con el dorsal."),
     ("Fecha", "Fecha del partido, dd/mm/aaaa."), ("Torneo", "Ej: Apertura, Clausura, Copa."), ("Rival", None),
     ("Minutos", "Minutos jugados (0 a 130)."), ("Titular", "Sí o No.")],
    [0, None, date(2026, 11, 29), "Clausura", "Atlético Norte", 90, "Sí"],
    [9, 24, 14, 16, 24, 10, 10])
for r in range(2, 63):
    m.cell(row=r, column=3).number_format = "dd/mm/yyyy"
    c = m.cell(row=r, column=2, value=f'=IF(A{r}="","",IFERROR(INDEX(Jugadores!$B$2:$B$62,MATCH(A{r},Jugadores!$A$2:$A$62,0))&" "&INDEX(Jugadores!$C$2:$C$62,MATCH(A{r},Jugadores!$A$2:$A$62,0)),"¿Dorsal?"))')
    c.fill = PatternFill(fill_type=None); c.font = ej_font if r == 2 else Font(name=F, color="555555")
lista(m, ["Sí","No"], "G2:G62"); fechas(m, "C2:C62"); entero(m, "F2:F62", 0, 130, "Los minutos van de 0 a 130.")

# Lesiones
l = hoja("Lesiones",
    [("Dorsal", "Dorsal del jugador."), ("Jugador", "Se completa solo con el dorsal."), ("Lesión", "Ej: Desgarro isquiotibial grado 1."),
     ("Inicio", "dd/mm/aaaa"), ("Alta estimada", "dd/mm/aaaa (opcional)"), ("Alta real", "dd/mm/aaaa. Vacío = sigue lesionado."), ("Notas", None)],
    [0, None, "Esguince de tobillo", date(2026, 10, 3), date(2026, 10, 20), date(2026, 10, 18), "Volvió antes de lo previsto"],
    [9, 24, 32, 14, 14, 14, 32])
for r in range(2, 63):
    for col in (4, 5, 6): l.cell(row=r, column=col).number_format = "dd/mm/yyyy"
    c = l.cell(row=r, column=2, value=f'=IF(A{r}="","",IFERROR(INDEX(Jugadores!$B$2:$B$62,MATCH(A{r},Jugadores!$A$2:$A$62,0))&" "&INDEX(Jugadores!$C$2:$C$62,MATCH(A{r},Jugadores!$A$2:$A$62,0)),"¿Dorsal?"))')
    c.fill = PatternFill(fill_type=None); c.font = ej_font if r == 2 else Font(name=F, color="555555")
fechas(l, "D2:F62")
wb.save(salida)
