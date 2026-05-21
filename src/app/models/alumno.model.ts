export interface Alumno {
    matricula: number;
    nombre: string;
    apellidos: string;
    tel: string;
    correo: string;
    isActivo: boolean;
    fecRegistro: string;
}

export interface CrearAlumnoDTO {
    nombre: string;
    apellidos: string;
    tel: string;
    correo: string;
}

export interface ActualizarAlumnoDTO {
    nombre: string;
    apellidos: string;
    tel: string;
    correo: string;
    isActivo: boolean;
}
