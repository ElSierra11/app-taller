import io
from datetime import datetime

import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer

from .models import Producto


def _cop_format(value):
    """Formatea un número como moneda COP."""
    return f"$ {float(value):,.0f}".replace(",", ".")


def generate_excel(queryset):
    """
    Genera un archivo Excel con el inventario de productos.
    Incluye columnas de stock, precio total en stock y proveedor.
    Retorna un objeto Workbook de openpyxl.
    """
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Inventario Repuestos"

    # --- Estilos ---
    header_font = Font(bold=True, color="FFFFFF", size=11)
    header_fill = PatternFill(start_color="3730A3", end_color="3730A3", fill_type="solid")
    header_alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

    data_alignment = Alignment(horizontal="left", vertical="center")
    number_alignment = Alignment(horizontal="right", vertical="center")
    center_alignment = Alignment(horizontal="center", vertical="center")

    alt_fill = PatternFill(start_color="EEF2FF", end_color="EEF2FF", fill_type="solid")
    stock_zero_fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")

    thin_border = Border(
        left=Side(style="thin", color="D1D5DB"),
        right=Side(style="thin", color="D1D5DB"),
        top=Side(style="thin", color="D1D5DB"),
        bottom=Side(style="thin", color="D1D5DB"),
    )

    # --- Título ---
    num_cols = 14
    ws.merge_cells(f"A1:{get_column_letter(num_cols)}1")
    title_cell = ws["A1"]
    title_cell.value = f"Inventario de Repuestos — Generado: {datetime.now().strftime('%d/%m/%Y %H:%M')}"
    title_cell.font = Font(bold=True, size=13, color="1E1B4B")
    title_cell.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 28

    # --- Cabeceras ---
    headers = [
        "Código Interno",
        "Código Proveedor",
        "Cód. Barras",
        "Nombre",
        "Categoría",
        "Proveedor",
        "Precio sin IVA",
        "IVA (%)",
        "Precio Unitario",
        "Stock",
        "Stock Mínimo",
        "Precio Total en Stock",
        "Notas",
        "Última Actualización",
    ]
    ws.append(headers)
    for col_num, cell in enumerate(ws[2], start=1):
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = header_alignment
        cell.border = thin_border
    ws.row_dimensions[2].height = 22

    # --- Datos ---
    for row_idx, producto in enumerate(queryset, start=3):
        precio_total = float(producto.precio_almacen) * producto.stock
        row_data = [
            producto.codigo,
            producto.codigo_proveedor or "",
            producto.codigo_barras or "",
            producto.nombre,
            producto.categoria,
            producto.proveedor or "",
            float(producto.precio_fabrica),
            float(producto.iva),
            float(producto.precio_almacen),
            producto.stock,
            producto.stock_minimo,
            precio_total,
            producto.notas or "",
            producto.fecha_actualizacion.strftime("%d/%m/%Y %H:%M"),
        ]
        ws.append(row_data)

        is_alt = row_idx % 2 == 0
        bajo_stock = producto.stock < producto.stock_minimo

        for col_num, cell in enumerate(ws[row_idx], start=1):
            cell.border = thin_border
            cell.alignment = data_alignment

            if bajo_stock and col_num == 10:
                cell.fill = stock_zero_fill
            elif is_alt:
                cell.fill = alt_fill

            # Formato numérico para precios
            if col_num in (7, 9, 12):
                cell.number_format = '$ #,##0'
                cell.alignment = number_alignment
            elif col_num == 8:
                cell.number_format = '0.00"%"'
                cell.alignment = center_alignment
            elif col_num in (10, 11):
                cell.number_format = '#,##0'
                cell.alignment = center_alignment

    # --- Anchos de columna ---
    col_widths = [16, 18, 18, 35, 16, 20, 16, 10, 16, 10, 12, 20, 28, 20]
    for col_num, width in enumerate(col_widths, start=1):
        ws.column_dimensions[get_column_letter(col_num)].width = width

    # Congelar fila de cabecera
    ws.freeze_panes = "A3"

    return wb


def generate_pdf(queryset):
    """
    Genera un PDF con el inventario de productos.
    Incluye stock y precio total en stock.
    Retorna un BytesIO con el contenido del PDF.
    """
    buffer = io.BytesIO()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(A4),
        rightMargin=1.2 * cm,
        leftMargin=1.2 * cm,
        topMargin=1.5 * cm,
        bottomMargin=1.5 * cm,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Heading1"],
        fontSize=14,
        textColor=colors.HexColor("#1E1B4B"),
        spaceAfter=6,
    )
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=9,
        textColor=colors.HexColor("#6B7280"),
        spaceAfter=12,
    )

    elements = []

    # Título
    elements.append(Paragraph("Inventario de Repuestos", title_style))
    elements.append(
        Paragraph(
            f"Generado: {datetime.now().strftime('%d/%m/%Y %H:%M')} — Total: {queryset.count()} productos",
            subtitle_style,
        )
    )

    # Datos de tabla
    table_data = [[
        "Cód. Interno", "Cód. Proveedor", "Cód. Barras", "Nombre", "Categoría",
        "Proveedor", "P. sin IVA", "IVA%", "P. Unitario",
        "Stock", "Mínimo", "Total Stock",
    ]]

    for p in queryset:
        precio_total = float(p.precio_almacen) * p.stock
        table_data.append([
            p.codigo,
            p.codigo_proveedor or "—",
            p.codigo_barras or "—",
            p.nombre[:24] + ("…" if len(p.nombre) > 24 else ""),
            p.categoria,
            p.proveedor[:14] + ("…" if len(p.proveedor) > 14 else "") if p.proveedor else "—",
            _cop_format(p.precio_fabrica),
            f"{p.iva}%",
            _cop_format(p.precio_almacen),
            str(p.stock),
            str(p.stock_minimo),
            _cop_format(precio_total),
        ])

    col_widths_pdf = [
        2.3 * cm, 2.3 * cm, 2.7 * cm, 5.2 * cm, 2.2 * cm,
        2.6 * cm, 2.2 * cm, 1.1 * cm, 2.2 * cm,
        1.1 * cm, 1.1 * cm, 2.3 * cm,
    ]

    table = Table(table_data, colWidths=col_widths_pdf, repeatRows=1)
    table.setStyle(TableStyle([
        # Cabecera
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#3730A3")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 7.5),
        ("ALIGN", (0, 0), (-1, 0), "CENTER"),
        ("VALIGN", (0, 0), (-1, 0), "MIDDLE"),
        # Datos
        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -1), 6.5), # Slightly smaller font size to fit columns nicely
        ("ALIGN", (4, 1), (4, -1), "CENTER"),
        ("ALIGN", (6, 1), (6, -1), "RIGHT"),
        ("ALIGN", (7, 1), (7, -1), "CENTER"),
        ("ALIGN", (8, 1), (8, -1), "RIGHT"),
        ("ALIGN", (9, 1), (10, -1), "CENTER"),
        ("ALIGN", (11, 1), (11, -1), "RIGHT"),
        ("VALIGN", (0, 1), (-1, -1), "MIDDLE"),
        # Filas alternas
        ("ROWBACKGROUND", (0, 1), (-1, -1), [colors.white, colors.HexColor("#EEF2FF")]),
        # Bordes
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#D1D5DB")),
        ("LINEBELOW", (0, 0), (-1, 0), 1, colors.HexColor("#1E1B4B")),
        # Padding
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ]))

    elements.append(table)
    elements.append(Spacer(1, 0.5 * cm))

    doc.build(elements)
    buffer.seek(0)
    return buffer
