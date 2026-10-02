const espacioRepository = require('../repositories/espacio.repository');

class EspacioService {

    async listar() {
        return await espacioRepository.findAll();
    }

    async obtenerPorId(id) {
        const espacio = await espacioRepository.findById(id);
        if (!espacio) {
            const error = new Error('Espacio no encontrado');
            error.statusCode = 404;
            throw error;
        }
        return espacio;
    }

    async crear(datos) {
        const existente = await espacioRepository.findByNombre(datos.nombre);
        if (existente) {
            const error = new Error('Nombre  ya registrado');
            error.statusCode = 409;
            throw error;
        }

        if (datos.capacidad <= 0) {
            const error = new Error('La capacidad debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }

        if (datos.precio_hora <= 0) {
            const error = new Error('El precio debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }

        if (datos.precio_dia <= 0) {
            const error = new Error('El precio debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }


        const nuevoEspacio = {
            nombre: datos.nombre,
            tipo: datos.tipo,
            descripcion: datos.descripcion,
            capacidad: datos.capacidad,
            precio_hora: datos.precio_hora,
            precio_dia: datos.precio_dia,
            estado: datos.estado,

        }

        return await espacioRepository.create(nuevoEspacio);


    }

    async actualizar(id, datos) {
        await this.obtenerPorId(id);

        const camposPermitidos = {
            nombre: datos.nombre,
            tipo: datos.tipo,
            descripcion: datos.descripcion,
            capacidad: datos.capacidad,
            precio_hora: datos.precio_hora,
            precio_dia: datos.precio_dia,
            estado: datos.estado,
        }

        return await espacioRepository.update(id, camposPermitidos);
    }


}

module.exports = new EspacioService();