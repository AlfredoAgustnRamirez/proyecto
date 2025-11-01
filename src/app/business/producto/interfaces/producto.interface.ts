export interface IProducto{
    id_producto?: string
    cod_producto: string
    categoria?: string
    id_categoria?: string
    descripcion: string
    talle?: string
    precio?: string | number
    cantidad?: number
    activo?: string
    imagen?: string
}