const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser'); // Para procesar datos de formularios

const app = express();
const port = 3000; // El puerto en el que correrá tu servidor Node.js

// Configurar el middleware para procesar cuerpos de solicitudes JSON y URL-encoded (datos de formulario)
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Servir archivos estáticos (tu HTML, CSS, JS del frontend)
app.use(express.static('public')); // Suponiendo que tu index.html y otros archivos están en una carpeta 'public'

// Configuración de la conexión a MySQL (¡usa tus propias credenciales!)
let conexion = mysql.createConnection({
    host: "localhost",
    database: "transito", // Asegúrate que sea el nombre correcto de tu DB
    user: "root",
    password: "UnaContrasenaMuySegura!" // <--- Usa la contraseña que te dio "conexion exitosa"
});

conexion.connect(function(err){
    if (err){
        console.error("Error al conectar a la base de datos:", err.code, err.sqlMessage);
        // En un entorno real, no lanzarías un throw err aquí, manejarías el error de forma más elegante
    }else{
        console.log("Conexión a la base de datos MySQL exitosa.");
    }
});

// *************** RUTA PARA CONSULTAR INFRACCIONES ***************
app.post('/consultar-infraccion', (req, res) => {
    // Obtener los datos enviados desde el formulario (frontend)
    const { matricula, padron } = req.body; // req.body.matricula, req.body.padron

    // *** OJO: Validar y Sanitizar la entrada del usuario antes de usarla en una consulta SQL ***
    // Esto es CRÍTICO para evitar inyección SQL. Para un ejemplo simple, lo haremos directo,
    // pero en producción usarías consultas preparadas (prepared statements).
    if (!matricula && !padron) {
        return res.status(400).send('Por favor, ingrese al menos la matrícula o el padrón.');
    }

    let sql = `SELECT * FROM infracciones WHERE 1=1`; // 1=1 es una cláusula verdadera para facilitar añadir ANDs

    const params = [];

    if (matricula) {
        sql += ` AND matricula_vehiculo = ?`; // Asumo que tienes una columna 'matricula_vehiculo' en 'infracciones'
        params.push(matricula);
    }
    if (padron) {
        sql += ` AND padron_vehiculo = ?`; // Asumo que tienes una columna 'padron_vehiculo' en 'infracciones'
        params.push(padron);
    }

    // Si tu tabla 'infracciones' aún no tiene matricula_vehiculo y padron_vehiculo:
    // Podrías necesitar hacer JOINs con la tabla 'vehiculos' si la matrícula/padrón están allí.
    // Ejemplo si la matrícula está en la tabla `vehiculos` y tienes `id_vehiculo` en `infracciones`:
    /*
    sql = `
        SELECT i.* FROM infracciones i
        JOIN vehiculos v ON i.id_vehiculo = v.id_vehiculo
        WHERE 1=1
    `;
    if (matricula) {
        sql += ` AND v.patente = ?`; // Asumo que 'patente' es la columna de matrícula en 'vehiculos'
        params.push(matricula);
    }
    if (padron) {
        sql += ` AND v.padron = ?`; // Asumo que 'padron' es la columna de padrón en 'vehiculos'
        params.push(padron);
    }
    */


    // Ejecutar la consulta
    conexion.query(sql, params, (err, results) => {
        if (err) {
            console.error("Error al ejecutar la consulta:", err);
            return res.status(500).send('Error interno del servidor al consultar.');
        }

        // Enviar los resultados al cliente (frontend)
        if (results.length > 0) {
            // Aquí podrías formatear los resultados si es necesario
            res.json(results); // Envía los resultados como JSON
        } else {
            res.status(404).send('No se encontraron infracciones con los datos proporcionados.');
        }
    });
});

// Iniciar el servidor
app.listen(port, () => {
    console.log(`Servidor Node.js escuchando en http://localhost:${port}`);
    console.log(`Abre http://localhost:${port}/index.html en tu navegador`);
});