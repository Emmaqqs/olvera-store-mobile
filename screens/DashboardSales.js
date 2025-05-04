import React, { useEffect, useState } from "react";
import { Alert, FlatList, Text, TouchableOpacity, View } from "react-native";
import { Calendar } from "react-native-calendars";
import tw from "tailwind-react-native-classnames";

// Tu API
const API_URL = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/ventas`;
const API_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY; // Acortado por privacidad

const HEADERS = {
  apikey: API_KEY,
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

export default function SalesHistoryScreen() {
  const [selectedDate, setSelectedDate] = useState("");
  const [salesData, setSalesData] = useState([]);
  const [totalSales, setTotalSales] = useState(0); // Total de ventas para el período seleccionado
  const [timeFilter, setTimeFilter] = useState("day");
  const [selectedSale, setSelectedSale] = useState(null); // Para mostrar los productos de la venta

  useEffect(() => {
    if (selectedDate) {
      fetchSalesData(selectedDate);
    }
  }, [selectedDate, timeFilter]);

  const handleDaySelection = (day) => {
    setSelectedDate(day.dateString);
  };

  const fetchSalesData = async (date) => {
    try {
      let query = "";
      const selected = new Date(date);
      const selectedDateWithoutTime = selected.toISOString().split("T")[0];

      let start = "";
      let end = "";

      // Generar el query según el filtro de tiempo seleccionado
      if (timeFilter === "day") {
        start = `${selectedDateWithoutTime}T00:00:00`;
        const nextDay = new Date(selected);
        nextDay.setDate(nextDay.getDate() + 1);
        end = `${nextDay.toISOString().split("T")[0]}T00:00:00`;
        query = `?fecha_hora=gte.${start}&fecha_hora=lt.${end}`;
      } 
      else if (timeFilter === "week") {
        const startOfWeekDate = startOfWeek(selected);
        const endOfWeekDate = endOfWeek(selected);
        start = startOfWeekDate.toISOString().split("T")[0] + "T00:00:00";
        end = endOfWeekDate.toISOString().split("T")[0] + "T23:59:59";
        query = `?fecha_hora=gte.${start}&fecha_hora=lte.${end}`;
      } 
      else if (timeFilter === "month") {
        const year = selected.getFullYear();
        const month = (selected.getMonth() + 1).toString().padStart(2, "0");
        start = `${year}-${month}-01T00:00:00`;
        end = `${year}-${month}-31T23:59:59`;
        query = `?fecha_hora=gte.${start}&fecha_hora=lte.${end}`;
      } 
      else if (timeFilter === "year") {
        const year = selected.getFullYear();
        start = `${year}-01-01T00:00:00`;
        end = `${year}-12-31T23:59:59`;
        query = `?fecha_hora=gte.${start}&fecha_hora=lte.${end}`;
      }

      const response = await fetch(`${API_URL}${query}`, { headers: HEADERS });
      const data = await response.json();
      
      // Sumar el total de ventas
      const total = data.reduce((acc, sale) => acc + sale.total, 0);
      setTotalSales(total);

      setSalesData(data);
    } catch (error) {
      console.error("Error al obtener las ventas", error);
      Alert.alert("Error", "Hubo un problema al cargar las ventas");
    }
  };

  const handleSalePress = async (saleId) => {
    try {
      // Consulta a la tabla intermedia "ventas_productos" para obtener los productos de la venta seleccionada
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/ventas_productos?venta_id=eq.${saleId}`,
        { headers: HEADERS }
      );
      const products = await response.json();
      setSelectedSale(products); // Guardamos los productos de la venta seleccionada
    } catch (error) {
      console.error("Error al obtener los productos", error);
      Alert.alert("Error", "Hubo un problema al cargar los productos de la venta");
    }
  };

  const renderSaleItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => handleSalePress(item.id)} // Llamamos a la función al presionar el ítem
      style={tw`bg-gray-800 p-4 mb-2 rounded`}
    >
      <Text style={tw`text-white`}>Fecha: {item.fecha_hora}</Text>
      <Text style={tw`text-white`}>Total: ${item.total}</Text>
    </TouchableOpacity>
  );

  const renderProductItem = ({ item }) => (
    <View style={tw`bg-gray-700 p-4 mb-2 rounded`}>
      <Text style={tw`text-white`}>Nombre: {item.nombre_producto}</Text>
      <Text style={tw`text-white`}>Cantidad: {item.cantidad}</Text>
      <Text style={tw`text-white`}>Subtotal: ${item.subtotal}</Text>
    </View>
  );

  return (
    <View style={tw`flex-1 bg-black p-4`}>
      <Text style={tw`text-white text-2xl font-bold mb-4`}>Historial de Ventas</Text>

      <View style={tw`flex-row justify-between mb-4`}>
        {["day", "week", "month", "year"].map((type) => (
          <TouchableOpacity
            key={type}
            onPress={() => setTimeFilter(type)}
            style={tw`bg-gray-700 py-2 px-4 rounded-full`}
          >
            <Text style={tw`text-white capitalize`}>{type}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Calendar
        onDayPress={handleDaySelection}
        markedDates={{
          [selectedDate]: {
            selected: true,
            selectedColor: "orange",
            selectedTextColor: "black",
          },
        }}
        theme={{
          todayTextColor: "green",
          arrowColor: "black",
          monthTextColor: "black",
          textSectionTitleColor: "white",
          dayTextColor: "black",
          selectedDayBackgroundColor: "green",
          selectedDayTextColor: "black",
          todayBackgroundColor: "green",
          todayTextColor: "black",
          backgroundColor: "black",
        }}
      />

      <Text style={tw`text-white text-xl mt-4`}>Total de ventas: ${totalSales}</Text>

      {salesData.length > 0 ? (
        <FlatList
          data={salesData}
          renderItem={renderSaleItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={tw`mt-4`}
        />
      ) : (
        <Text style={tw`text-white mt-4 text-center`}>
          No hay ventas para esta fecha.
        </Text>
      )}

      {selectedSale && selectedSale.length > 0 && (
        <View style={tw`mt-6`}>
          <Text style={tw`text-white text-xl font-bold`}>Productos vendidos:</Text>
          <FlatList
            data={selectedSale}
            renderItem={renderProductItem}
            keyExtractor={(item) => item.producto_id.toString()}
            contentContainerStyle={tw`mt-4`}
          />
        </View>
      )}
    </View>
  );
}
