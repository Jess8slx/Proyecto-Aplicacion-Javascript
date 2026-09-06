const facilidadRepository = require('../repositories/facilidad.repository');

class FacilidadService {
    async listar() {
        return await facilidadRepository.findAll();
    }

    async crear(nombre) {
        const existente = await facilidadRepository.findByNombre(nombre);
        if (existente) {
            const error = new Error('Ya existe una facilidad con ese nombre');
            error.statusCode = 409;
            throw error;
        }
        return await facilidadRepository.create(nombre);
    }

    async actualizar(id, nombre) {
        const facilidad = await facilidadRepository.findById(id);
        if (!facilidad) {
            const error = new Error('Facilidad no encontrada');
            error.statusCode = 404;
            throw error;
        }
        const existente = await facilidadRepository.findByNombre(nombre);
        if (existente && existente.id_facilidad !== id) {   // Si encuentra una facilidad con el mismo nombre y no tienen el mismo ID
            const error = new Error('Ya existe otra facilidad con ese nombre');
            error.statusCode = 409;
            throw error;
        }

        return await facilidadRepository.update(id, nombre);
    }


    async eliminar(id) {
        const facilidad = await facilidadRepository.findById(id);
        if (!facilidad) {
            const error = new Error('Facilidad no encontrada');
            error.statusCode = 404;
            throw error;
        }
        await facilidadRepository.delete(id);
    }

    // Falta agregar 
}

module.exports = new FacilidadService();