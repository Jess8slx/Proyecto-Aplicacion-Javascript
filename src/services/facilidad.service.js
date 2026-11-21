const facilidadRepository = require('../repositories/facilidad.repository');
const { crearError } = require('../utils/validaciones');

const LARGO_MINIMO = 2;
const LARGO_MAXIMO = 60;

function normalizarNombre(nombre) {
    if (typeof nombre !== 'string') {
        throw crearError('El nombre es obligatorio', 400);
    }
    const limpio = nombre.trim().replace(/\s+/g, ' ');
    if (limpio.length < LARGO_MINIMO || limpio.length > LARGO_MAXIMO) {
        throw crearError(`El nombre debe tener entre ${LARGO_MINIMO} y ${LARGO_MAXIMO} caracteres`, 400);
    }
    return limpio;
}

class FacilidadService {

    async listar() {
        return await facilidadRepository.findAll();
    }

    async crear(nombre) {
        const limpio = normalizarNombre(nombre);

        const existente = await facilidadRepository.findByNombre(limpio);
        if (existente) {
            throw crearError('Ya existe una facilidad con ese nombre', 409);
        }
        return await facilidadRepository.create(limpio);
    }

    async actualizar(id, nombre) {
        const facilidad = await facilidadRepository.findById(id);
        if (!facilidad) {
            throw crearError('Facilidad no encontrada', 404);
        }

        const limpio = normalizarNombre(nombre);

        // Que no choque con OTRA facilidad (cambiar solo mayúsculas del propio nombre sí se permite)
        const existente = await facilidadRepository.findByNombre(limpio);
        if (existente && existente.id_facilidad !== id) {
            throw crearError('Ya existe otra facilidad con ese nombre', 409);
        }
        return await facilidadRepository.update(id, limpio);
    }

    async eliminar(id, forzar = false) {
        const facilidad = await facilidadRepository.findById(id);
        if (!facilidad) {
            throw crearError('Facilidad no encontrada', 404);
        }

        const usos = await facilidadRepository.contarUsos(id);
        if (usos > 0 && !forzar) {
            throw crearError(
                `La facilidad está asignada a ${usos} ${usos === 1 ? 'espacio' : 'espacios'}. Confirmá para quitarla de todos ellos`,
                409
            );
        }
        await facilidadRepository.delete(id);
    }
}

module.exports = new FacilidadService();