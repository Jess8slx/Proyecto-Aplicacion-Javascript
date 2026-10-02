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
            const error = new Error('Nombre ya registrado');
            error.statusCode = 409;
            throw error;
        }

        if (!(datos.capacidad > 0)) {
            const error = new Error('La capacidad debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }

        if (!datos.permite_hora && !datos.permite_dia) {
            const error = new Error('El espacio debe permitir al menos una modalidad (por hora o day pass)');
            error.statusCode = 400;
            throw error;
        }

        if (datos.permite_hora && !(datos.precio_hora > 0)) {
            const error = new Error('Si permite reserva por hora, el precio por hora debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }

        if (datos.permite_dia && !(datos.precio_dia > 0)) {
            const error = new Error('Si permite day pass, el precio por día debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }


        const nuevoEspacio = {
            nombre: datos.nombre,
            tipo: datos.tipo,
            descripcion: datos.descripcion,
            capacidad: datos.capacidad,
            permite_hora: datos.permite_hora,
            permite_dia: datos.permite_dia,
            precio_hora: datos.permite_hora ? datos.precio_hora : null,
            precio_dia: datos.permite_dia ? datos.precio_dia : null,
            estado: datos.estado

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