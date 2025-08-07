let mysql = require("mysql");

let conexion = mysql.createConnection({
    host: "localhost",
    database: "transito",
    user: "root",
    password: "UnaContrasenaMuySegura!"
});

conexion.connect(function(err){
    if (err){
        console.error("Error de conexión:", err.code, err.sqlMessage);
    }else{
        console.log("conexion exitosa");
    }
});