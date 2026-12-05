
// Un texto que empieza con = + - @ se neutraliza: Excel lo ejecutaría como fórmula
function escapar(valor) {
    let texto = String(valor ?? '');
    if (typeof valor === 'string' && /^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
    return /[",\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function descargarCsv(nombreArchivo, filas) {
    // El BOM (\uFEFF) hace que Excel lea bien las tildes y la ñ
    const contenido = '\uFEFF' + filas.map((fila) => fila.map(escapar).join(',')).join('\r\n');
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombreArchivo;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();

    URL.revokeObjectURL(url);
}