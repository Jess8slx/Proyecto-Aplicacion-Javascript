const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middlewares/errorHandler.middleware');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.use('/api/reservas', require('./routes/reserva.routes'));
app.get('/', (req, res) => res.json({ ok: true, mensaje: 'API Coworking funcionando' }));
app.use('/api/facilidades', require('./routes/facilidad.routes'));
app.use('/api/usuarios', require('./routes/usuario.routes'));
app.use('/api/espacios', require('./routes/espacio.routes'));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/horario', require('./routes/horario.routes'));
app.use('/api/reportes', require('./routes/reporte.routes'));
app.use(errorHandler);

module.exports = app;