import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../environments/environment";
import { ApiResponse } from "../models/api-response.model";
import {
    Departamento,
    CrearDepartamentoDTO,
    ActualizarDepartamentoDTO,
} from "../models/departamento.model";

@Injectable({
    providedIn: 'root',
})
export class DepartamentoService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.endpoint}Departamento`;

    obtenerTodos(): Observable<ApiResponse<Departamento[]>> {
        return this.http.get<ApiResponse<Departamento[]>>(`${this.baseUrl}/ObtenerTodos`);
    }

    obtenerPorId(IdDepartamento: number): Observable<ApiResponse<Departamento>> {
        return this.http.get<ApiResponse<Departamento>>(
            `${this.baseUrl}/ObtenerPorId/${IdDepartamento}`,
        );
    }

    crear(dto: CrearDepartamentoDTO): Observable<ApiResponse<Departamento>> {
        return this.http.post<ApiResponse<Departamento>>(`${this.baseUrl}/Crear`, dto);
    }

    actualizar(
        IdDepartamento: number,
        dto: ActualizarDepartamentoDTO,
    ): Observable<ApiResponse<Departamento>> {
        return this.http.put<ApiResponse<Departamento>>(
            `${this.baseUrl}/Actualizar/${IdDepartamento}`,
            dto,
        );
    }

    eliminar(IdDepartamento: number): Observable<ApiResponse<Departamento>> {
        return this.http.delete<ApiResponse<Departamento>>(
            `${this.baseUrl}/Eliminar/${IdDepartamento}`,
        );
    }
}
