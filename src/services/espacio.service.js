const espacioRepository = require('../repositories/espacio.repository');
const facilidadRepository = require('../repositories/facilidad.repository');
const { crearError, parsearFechaUTC } = require('../utils/validaciones');


const ESPACIO_ACTIVO = 1;
const RESERVA_CONFIRMADA = 1;
const MAX_FACILIDADES_FILTRO = 20;
const MAX_IMAGENES = 5;


function numeroOpcional(valor, nombre) {
    if (valor === undefined || valor === '') return undefined;
    const numero = Number(valor);
    if (!Number.isFinite(numero) || numero < 0) {
        throw crearError(`"${nombre}" debe ser un número válido`, 400);
    }
    return numero;
}

class EspacioService {

    async listar(pagina, limite, filtros) {
        const page = Math.max(parseInt(pagina) || 1, 1);
        const limit = Math.min(Math.max(parseInt(limite) || 6, 1), 50);
        const skip = (page - 1) * limit;

        const where = this.construirFiltro(filtros);
        const { datos, total } = await espacioRepository.findAll({ skip, take: limit, where });

        return {
            data: datos,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) }
        };
    }

    // Convierte los parámetros de la URL en un filtro de Prisma. Todo se combina con "y".
    construirFiltro(filtros = {}) {
        const where = { estado: ESPACIO_ACTIVO };

        const capacidadMin = numeroOpcional(filtros.capacidad_min, 'capacidad_min');
        if (capacidadMin !== undefined) {
            where.capacidad = { gte: Math.ceil(capacidadMin) };
        }

        const precioMin = numeroOpcional(filtros.precio_min, 'precio_min');
        const precioMax = numeroOpcional(filtros.precio_max, 'precio_max');
        if (precioMin !== undefined && precioMax !== undefined && precioMin > precioMax) {
            throw crearError('"precio_min" no puede ser mayor que "precio_max"', 400);
        }

        const rango = {};
        if (precioMin !== undefined) rango.gte = precioMin;
        if (precioMax !== undefined) rango.lte = precioMax;
        const hayPrecio = Object.keys(rango).length > 0;

        const modalidad = filtros.modalidad;
        if (modalidad !== undefined && modalidad !== '' && !['hora', 'dia'].includes(modalidad)) {
            throw crearError('"modalidad" debe ser "hora" o "dia"', 400);
        }

        if (modalidad === 'hora') {
            where.permite_hora = true;
            if (hayPrecio) where.precio_hora = rango;
        } else if (modalidad === 'dia') {
            where.permite_dia = true;
            if (hayPrecio) where.precio_dia = rango;
        } else if (hayPrecio) {
            where.OR = [{ precio_hora: rango }, { precio_dia: rango }];
        }

        // El espacio debe tener TODAS las facilidades pedidas
        const ids = [].concat(filtros.facilidades ?? [])
            .flatMap((valor) => String(valor).split(','))
            .map((id) => id.trim())
            .filter(Boolean)
            .slice(0, MAX_FACILIDADES_FILTRO);
        if (ids.length > 0) {
            where.AND = ids.map((id) => ({ facilidades: { some: { id_facilidad: id } } }));
        }

        // Libre durante todo el rango: ninguna reserva confirmada se le solapa
        const hayDesde = filtros.desde !== undefined && filtros.desde !== '';
        const hayHasta = filtros.hasta !== undefined && filtros.hasta !== '';
        if (hayDesde !== hayHasta) {
            throw crearError('Para filtrar por disponibilidad hacen falta "desde" y "hasta"', 400);
        }
        if (hayDesde) {
            const desde = parsearFechaUTC(filtros.desde, 'desde');
            const hasta = parsearFechaUTC(filtros.hasta, 'hasta');
            if (hasta <= desde) {
                throw crearError('"hasta" debe ser posterior a "desde"', 400);
            }
            where.reservas = {
                none: { estado: RESERVA_CONFIRMADA, inicio: { lt: hasta }, fin: { gt: desde } }
            };
        }

        return where;
    }

    async listarResumen() {
        return await espacioRepository.findResumen();
    }
    async listarTodos() {
        return await espacioRepository.findTodos();
    }

    async obtenerPorId(id) {
        const espacio = await espacioRepository.findById(id);
        if (!espacio) {
            throw crearError('Espacio no encontrado', 404);
        }
        return espacio;
    }

    // Reglas de consistencia del espacio. Se aplican sobre el estado COMPLETO
    validarModalidades(espacio) {
        if (!(espacio.capacidad > 0)) {
            throw crearError('La capacidad debe ser mayor a 0', 400);
        }
        if (!espacio.permite_hora && !espacio.permite_dia) {
            throw crearError('El espacio debe permitir al menos una modalidad (por hora o day pass)', 400);
        }
        if (espacio.permite_hora && !(espacio.precio_hora > 0)) {
            throw crearError('Si permite reserva por hora, el precio por hora debe ser mayor a 0', 400);
        }
        if (espacio.permite_dia && !(espacio.precio_dia > 0)) {
            throw crearError('Si permite day pass, el precio por día debe ser mayor a 0', 400);
        }
    }

    async crear(datos, urlsImagenes = [], facilidades = []) {
        const existente = await espacioRepository.findByNombre(datos.nombre);
        if (existente) {
            throw crearError('Nombre ya registrado', 409);
        }

        this.validarModalidades(datos);
        const idsFacilidades = await this.validarFacilidades(facilidades);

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
            },
            facilidades: {
                create: idsFacilidades.map((id_facilidad) => ({ id_facilidad }))
            }
        };

        return await espacioRepository.create(nuevoEspacio);
    }

    async actualizar(id, datos) {
        const espacioActual = await this.obtenerPorId(id);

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

        // Descartar los que no llegaron, para que no pisen valores existentes
        const camposNuevos = Object.fromEntries(
            Object.entries(camposRecibidos).filter(([, valor]) => valor !== undefined)
        );

        const estadoFinal = { ...espacioActual, ...camposNuevos };
        this.validarModalidades(estadoFinal);

        if (camposNuevos.nombre !== undefined && camposNuevos.nombre !== espacioActual.nombre) {
            const otroConEseNombre = await espacioRepository.findByNombre(camposNuevos.nombre);
            if (otroConEseNombre && otroConEseNombre.id_espacio !== id) {
                throw crearError('Ya existe otro espacio con ese nombre', 409);
            }
        }

        const camposActualizados = {
            ...camposNuevos,
            precio_hora: estadoFinal.permite_hora ? estadoFinal.precio_hora : null,
            precio_dia: estadoFinal.permite_dia ? estadoFinal.precio_dia : null
        };

        return await espacioRepository.update(id, camposActualizados);
    }

    async validarFacilidades(facilidades) {
        if (!Array.isArray(facilidades) || facilidades.some((f) => typeof f !== 'string')) {
            throw crearError('Se esperaba una lista de identificadores de facilidades', 400);
        }

        const ids = [...new Set(facilidades)];
        if (ids.length > 0) {
            const existentes = await facilidadRepository.findByIds(ids);
            if (existentes.length !== ids.length) {
                throw crearError('Alguna de las facilidades indicadas no existe', 400);
            }
        }
        return ids;
    }

    async asignarFacilidades(id, facilidades) {
        await this.obtenerPorId(id);
        const ids = await this.validarFacilidades(facilidades);
        return await espacioRepository.reemplazarFacilidades(id, ids);
    }

    async agregarImagenes(id, urls) {
        await this.obtenerPorId(id);
        const actuales = await espacioRepository.contarImagenes(id);
        if (!urls.length) throw crearError('No se recibió ninguna imagen', 400);
        if (actuales + urls.length > MAX_IMAGENES) {
            throw crearError(`Un espacio puede tener máximo ${MAX_IMAGENES} imágenes (ya tiene ${actuales})`, 400);
        }
        return await espacioRepository.agregarImagenes(id, urls);
    }

    async eliminarImagen(id, idImagen) {
        const imagen = await espacioRepository.findImagen(id, idImagen);
        if (!imagen) throw crearError('Imagen no encontrada', 404);
        await espacioRepository.deleteImagen(idImagen);
        return imagen.url; // el controlador borra el archivo del disco
    }
}

module.exports = new EspacioService();