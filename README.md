# Olvera Store

En el mostrador hay artículos con precio de etiqueta y otros cuyo importe se decide al venderlos. Olvera Store explora cómo registrar ambos en el mismo ticket desde un teléfono.

Este prototipo de **React Native y Expo** tiene tres pantallas principales. El [navegador de pestañas](components/BottomTabNavigator.jsx) las reúne y abre primero la caja.

## Del producto al cierre del día

1. En [Productos](screens/CrudProducts.js) se administra el catálogo con fotografías y existencias.
2. En [Vender](screens/Sales.js) se busca por nombre. Al elegir de nuevo un artículo de precio fijo aumenta la cantidad. Si es de precio libre, la pantalla pide el importe y lo valida antes de guardar.
3. En [Ventas](screens/DashboardSales.js) se puede elegir una fecha y consultar el total del día, la semana, el mes o el año.

Por ejemplo, dos artículos de $35 y un concepto de precio libre por $20 suman $90. Es un caso útil para seguir cómo la pantalla calcula el importe, registra la venta y sus partidas en Supabase y actualiza las existencias.

## Ejecutar el proyecto

La entrada actual de [Expo Router](app/) conserva pantallas de la plantilla. Para revisar el punto de venta, empieza por [BottomTabNavigator.jsx](components/BottomTabNavigator.jsx). Para abrirlo desde la aplicación hay que conectarlo a una ruta de Expo.

Copia [.env.example](.env.example) a `.env` y configura un proyecto de Supabase con las tablas `productos`, `ventas` y `ventas_productos`. La carga de fotografías usa el nombre de cuenta y el ajuste de subida de Cloudinary. Usa solo valores aptos para un cliente móvil en las variables `EXPO_PUBLIC_`.

```sh
npm ci
npm start
```

<details>
<summary>English overview</summary>

A mobile checkout prototype with fixed-price and open-price items, product management and sales totals by period. Start with the [tab navigator](components/BottomTabNavigator.jsx) to review the retail screens. The default Expo Router entry still opens the starter routes.

</details>
