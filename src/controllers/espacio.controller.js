const espacioService = require('../services/espacio.service');
const fs = require('fs/promises');
const path = require('path');


const aBooleano = (valor) => valor === true || valor === 'true';

class EspacioController {
    async listar(req, res) {
        const { data, meta } = await espacioService.listar(req.query.page, req.query.limit, req.query);
        res.json({ success: true, data, meta });
    }
    async listarTodos(req, res) {
        res.json({ success: true, data: await espacioService.listarTodos() });
    }

    async obtenerPorId(req, res) {
        const espacio = await espacioService.obtenerPorId(req.params.id);
        res.json({ success: true, data: espacio });
    }

    async crear(req, res) {
        const body = req.body;

        const datosEspacio = {
            nombre: body.nombre,
            tipo: body.tipo,
            descripcion: body.descripcion,
            capacidad: Number(body.capacidad),
            permite_hora: aBooleano(body.permite_hora),
            permite_dia: aBooleano(body.permite_dia),
            precio_hora: body.precio_hora ? Number(body.precio_hora) : undefined,
            precio_dia: body.precio_dia ? Number(body.precio_dia) : undefined,
            estado: body.estado ? Number(body.estado) : undefined
        };

        // Con multipart, un campo repetido llega como lista y uno solo como texto
        const facilidades = [].concat(body.facilidades ?? []).filter(Boolean);
        const urlsImagenes = (req.files || []).map((archivo) => `/uploads/${archivo.filename}`);

        try {
            const espacio = await espacioService.crear(datosEspacio, urlsImagenes, facilidades);
            res.status(201).json({ success: true, data: espacio });
        } catch (error) {
            // Si falló la validación, borrar los archivos que multer ya guardó
            await Promise.all((req.files || []).map((archivo) => fs.unlink(archivo.path).catch(() => { })));
            throw error;
        }
    }

    async actualizar(req, res) {
        const datosEspacio = req.body;
        const espacio = await espacioService.actualizar(req.params.id, datosEspacio);
        res.json({ success: true, data: espacio });
    }

    async asignarFacilidades(req, res) {
        const espacio = await espacioService.asignarFacilidades(req.params.id, req.body?.facilidades);
        res.json({ success: true, data: espacio });
    }
    async estadisticas(req, res) {
        const datos = await reservaService.estadisticas(req.query.desde, req.query.hasta);
        res.json({ success: true, data: datos });
    }

    async agregarImagenes(req, res) {
        const archivos = req.files || [];
        try {
            const urls = archivos.map((archivo) => `/uploads/${archivo.filename}`);
            const espacio = await espacioService.agregarImagenes(req.params.id, urls);
            res.status(201).json({ success: true, data: espacio });
        } catch (error) {
            // Si falló la validación, borrar lo que multer ya guardó
            await Promise.all(archivos.map((a) => fs.unlink(a.path).catch(() => { })));
            throw error;
        }
    }

    async eliminarImagen(req, res) {
        const url = await espacioService.eliminarImagen(req.params.id, req.params.idImagen);
        const archivo = path.join(__dirname, '..', '..', 'uploads', path.basename(url));
        await fs.unlink(archivo).catch(() => { });
        res.status(204).end();
    }


}

module.exports = new EspacioController();
