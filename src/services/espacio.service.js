const espacioRepository = require('../repositories/espacio.repository');

class EspacioService {

    async listar(pagina, limite) {
        const page = Math.max(parseInt(pagina) || 1, 1);
        const limit = Math.min(Math.max(parseInt(limite) || 6, 1), 50);
        const skip = (page - 1) * limit;

        const { datos, total } = await espacioRepository.findAll({ skip, take: limit });

        return {
            data: datos,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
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

    validarModalidades(espacio) {
        if (!(espacio.capacidad > 0)) {
            const error = new Error('La capacidad debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }

        if (!espacio.permite_hora && !espacio.permite_dia) {
            const error = new Error('El espacio debe permitir al menos una modalidad (por hora o day pass)');
            error.statusCode = 400;
            throw error;
        }

        if (espacio.permite_hora && !(espacio.precio_hora > 0)) {
            const error = new Error('Si permite reserva por hora, el precio por hora debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }

        if (espacio.permite_dia && !(espacio.precio_dia > 0)) {
            const error = new Error('Si permite day pass, el precio por día debe ser mayor a 0');
            error.statusCode = 400;
            throw error;
        }
    }

    async crear(datos, urlsImagenes = []) {
        const existente = await espacioRepository.findByNombre(datos.nombre);
        if (existente) {
            const error = new Error('Nombre ya registrado');
            error.statusCode = 409;
            throw error;
        }

        this.validarModalidades(datos);

        const nuevoEspacio = {
            nombre: datos.nombre,
            tipo: datos.tipo,
            descripcion: datos.descripcion,
            capacidad: datos.capacidad,
            permite_hora: datos.permite_hora,
            permite_dia: datos.permite_dia,
            precio_hora: datos.permite_hora ? datos.precio_hora : null,
            precio_dia: datos.permite_dia ? datos.precio_dia : null,
            estado: datos.estado,
            imagenes: {
                create: urlsImagenes.map((url, indice) => ({ url, orden: indice }))
            }
        };

        return await espacioRepository.create(nuevoEspacio);
    }

    async actualizar(id, datos) {
        const espacioActual = await this.obtenerPorId(id);

        // Solo estos campos se pueden modificar
        const camposRecibidos = {
            nombre: datos.nombre,
            tipo: datos.tipo,
            descripcion: datos.descripcion,
            capacidad: datos.capacidad,
            permite_hora: datos.permite_hora,
            permite_dia: datos.permite_dia,
            precio_hora: datos.precio_hora,
            precio_dia: datos.precio_dia,
            estado: datos.estado
        };

        // Descartar los que no llegaron (undefined), para que no reemplazen los valores existentes
        const camposNuevos = Object.fromEntries(
            Object.entries(camposRecibidos).filter(([, valor]) => valor !== undefined)
        );


        const estadoFinal = { ...espacioActual, ...camposNuevos };

        this.validarModalidades(estadoFinal);

        // Nombre: solo verificar duplicado si cambió
        if (camposNuevos.nombre !== undefined && camposNuevos.nombre !== espacioActual.nombre) {
            const otroConEseNombre = await espacioRepository.findByNombre(camposNuevos.nombre);
            if (otroConEseNombre && otroConEseNombre.id_espacio !== id) {
                const error = new Error('Ya existe otro espacio con ese nombre');
                error.statusCode = 409;
                throw error;
            }
        }

        const camposActualizados = {
            ...camposNuevos,
            precio_hora: estadoFinal.permite_hora ? estadoFinal.precio_hora : null,
            precio_dia: estadoFinal.permite_dia ? estadoFinal.precio_dia : null
        };

        return await espacioRepository.update(id, camposActualizados);
    }
}

module.exports = new EspacioService();