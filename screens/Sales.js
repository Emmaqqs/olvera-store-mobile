import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import tw from "tailwind-react-native-classnames";

const { width } = Dimensions.get("window");
const numColumns = 3;
const CARD_WIDTH = width / numColumns - 24;

const SUPABASE_URL = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/productos`;
const API_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY; // Oculta la clave si es pública
const HEADERS = {
  apikey: API_KEY,
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

// Función para obtener los productos
const fetchProducts = async () => {
  try {
    const response = await fetch(SUPABASE_URL, { headers: HEADERS });
    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      console.error("Error al obtener productos:", response.statusText);
    }
  } catch (error) {
    console.error("Error de red:", error);
  }
};

export default function SalesScreen() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1); // Cantidad por defecto
  const [manualPrices, setManualPrices] = useState({});

  // Cargar productos al inicio
  useEffect(() => {
    const loadProducts = async () => {
      const data = await fetchProducts();
      setProducts(data);
    };

    loadProducts();
  }, []);

  const filteredProducts = products.filter((product) =>
    product.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const handleProductSelection = (product) => {
    const index = selectedProducts.findIndex((p) => p.id === product.id);

    if (product.tipo_precio === "libre") {
      if (index === -1) {
        setSelectedProducts([...selectedProducts, { ...product, quantity: 1 }]);
      }
    } else {
      if (index !== -1) {
        const updated = [...selectedProducts];
        updated[index].quantity += 1;
        setSelectedProducts(updated);
      } else {
        setSelectedProducts([...selectedProducts, { ...product, quantity: 1 }]);
      }
    }
  };
  let saleDetails = "";
  let total = 0;
  selectedProducts.forEach((product) => {
    const isLibre = product.tipo_precio === "libre";
    const quantity = isLibre ? 1 : product.quantity;
    const subtotal = isLibre
      ? manualPrices[product.id]
      : product.precio * quantity;

    total += subtotal;
    saleDetails += `${product.nombre} - ${
      isLibre ? `$${subtotal}` : `${quantity} unidad(es)`
    }\n`;
  });

  const handleSale = async () => {
    if (selectedProducts.length === 0) {
      Alert.alert("Error", "Por favor, selecciona productos para la venta");
      return;
    }
    for (const product of selectedProducts) {
      if (product.tipo_precio === "libre") {
        const price = manualPrices[product.id];
        if (!price || isNaN(price) || price <= 0) {
          Alert.alert(
            "Error",
            `Debes ingresar un precio válido para ${product.nombre}`
          );
          return;
        }
      }
    }

    try {
      // Calcular total de la venta
      const total = selectedProducts.reduce((sum, product) => {
        if (product.tipo_precio === "libre") {
          const price = manualPrices[product.id] || 0;
          return sum + price;
        } else {
          return sum + product.precio * product.quantity;
        }
      }, 0);

      const currentDate = new Date();
      const formattedDate = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}-${currentDate.getDate().toString().padStart(2, '0')} ${currentDate.getHours().toString().padStart(2, '0')}:${currentDate.getMinutes().toString().padStart(2, '0')}:${currentDate.getSeconds().toString().padStart(2, '0')}`;


      const ventaResponse = await fetch(
        `${SUPABASE_URL.replace("/productos", "/ventas")}`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify({
            total,
            fecha_hora: formattedDate,
          }),
        }
      );
      console.log(formattedDate);

      if (!ventaResponse.ok) throw new Error("Error al registrar la venta");

      const [venta] = await ventaResponse.json();

      const ventasProductosPayload = selectedProducts.map((product) => ({
        venta_id: venta.id,
        producto_id: product.id,
        cantidad: product.quantity,
        nombre_producto: product.nombre,
        subtotal:
          product.tipo_precio === "libre"
            ? manualPrices[product.id] || 0
            : product.precio * product.quantity,
      }));

      const ventasProdResponse = await fetch(
        `${SUPABASE_URL.replace("/productos", "/ventas_productos")}`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify(ventasProductosPayload),
        }
      );

      if (!ventasProdResponse.ok)
        throw new Error("Error al registrar los productos de la venta");

      for (const product of selectedProducts) {
        let quantitySold = product.quantity;

        if (product.tipo_precio === "libre") {
          const librePrice = manualPrices[product.id];
          if (product.precio > 0) {
            quantitySold = librePrice / product.precio;
          } else {
            quantitySold = 0; 
          }
        }

        const newStock = product.stock - quantitySold;

        const updateResponse = await fetch(
          `${SUPABASE_URL}?id=eq.${product.id}`,
          {
            method: "PATCH",
            headers: HEADERS,
            body: JSON.stringify({ stock: newStock }),
          }
        );

        if (!updateResponse.ok) {
          throw new Error(
            `Error al actualizar el stock del producto ${product.nombre}`
          );
        }
      }

      let saleDetails = selectedProducts
        .map((product) => `${product.nombre} - ${product.quantity} unidad(es)`)
        .join("\n");

      Alert.alert("Venta registrada", `Has vendido:\n${saleDetails}`);

      setSelectedProducts([]);
      setQuantity(1);

      const updatedProducts = await fetchProducts();
      setProducts(updatedProducts);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", error.message);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => handleProductSelection(item)} // Doble toque para agregar producto
      style={[tw`bg-white rounded-xl shadow-md p-3 m-2`, { width: CARD_WIDTH }]}
    >
      <Image
        source={{ uri: item.imagen }}
        style={tw`w-full h-24 rounded-md`}
        resizeMode="contain"
      />
      <Text style={tw`mt-2 font-semibold`}>{item.nombre}</Text>
      <Text style={tw`text-sm text-gray-600`}>${item.precio}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={tw`flex-1 bg-black p-4`}>
  <Text style={tw`text-white text-2xl font-bold mt-2 mb-2`}>Vender</Text>
  
  <TextInput
    value={search}
    onChangeText={setSearch}
    placeholder="Buscar producto..."
    placeholderTextColor="gray"
    style={tw`text-white px-4 py-2 border border-gray-400 rounded-lg mt-2 mb-4`} 
  />

      {/* Lista de productos filtrados */}
      <FlatList
        data={filteredProducts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={numColumns}
        contentContainerStyle={{ paddingBottom: 80 }}
      />

      {/* Detalles de la venta */}
      {selectedProducts.length > 0 && (
        <View style={tw`bg-white rounded-xl p-4 mt-4`}>
          <Text style={tw`text-xl font-bold`}>Productos seleccionados:</Text>

          {/* Mostrar los productos seleccionados */}
          {selectedProducts.map((product, index) => (
            <View key={index} style={tw`mt-2`}>
              <Text style={tw`font-semibold`}>{product.nombre}</Text>
              <View style={tw`flex-row items-center justify-between`}>
                <Text style={tw`text-sm text-gray-600`}>
                  Cantidad: {product.quantity}
                </Text>
                {product.tipo_precio === "libre" && (
                  <TextInput
                    style={tw`border border-gray-400 rounded px-2 py-1 w-24 text-black ml-2`}
                    placeholder="Precio"
                    placeholderTextColor="gray"
                    keyboardType="numeric"
                    value={manualPrices[product.id]?.toString() || ""}
                    onChangeText={(text) => {
                      const parsed = parseFloat(text);
                      if (!isNaN(parsed)) {
                        setManualPrices((prev) => ({
                          ...prev,
                          [product.id]: parsed,
                        }));
                      }
                    }}
                  />
                )}
              </View>
            </View>
          ))}

          <TouchableOpacity
            onPress={handleSale}
            style={tw`bg-green-600 py-2 rounded-lg mt-4`}
          >
            <Text style={tw`text-white text-center text-lg`}>
              Registrar Venta
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
