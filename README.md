# Olvera Store

**Prototipo comercial · React Native y Expo**

Pantallas de administración de productos, captura de ventas y resumen de actividad para una tienda.

[Productos](screens/CrudProducts.js) · [Ventas](screens/Sales.js) · [Indicadores](screens/DashboardSales.js)

## Uso local

Copia `.env.example` como `.env` y completa las variables de las funciones que vas a usar. Configura la URL y la clave pública de Supabase en .env. Las pantallas en screens requieren tablas compatibles y las cargas de imágenes usan Cloudinary. La entrada de Expo Router conserva pantallas de plantilla. Consulta screens para ver el prototipo de ventas.

```sh
npm ci
npm start
```
