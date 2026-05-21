export interface Departamento {
    idDepartamento: number;
    descrip: string;
    responsable: string;
}

export interface CrearDepartamentoDTO {
    descrip: string;
    responsable: string;
}

export interface ActualizarDepartamentoDTO {
    descrip: string;
    responsable: string;
}
