import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { MaterialCommunityIcons } from 'react-native-vector-icons';

// Importar las pantallas
import Products from '../screens/CrudProducts';
import Ventas from '../screens/DashboardSales';
import Vender from '../screens/Sales';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="Vender"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === 'Vender') {
            iconName = 'cart';
          } else if (route.name === 'Productos') {
            iconName = 'package';
          } else if (route.name === 'Ventas') {
            iconName = 'chart-line';
          }

          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'blue',
        tabBarInactiveTintColor: 'white',
        tabBarStyle: {
          backgroundColor: 'black',
          height: 20,
          borderTopWidth: 0,
          paddingBottom: 5,
        },
      })}
    >
      <Tab.Screen 
        name="Vender" 
        component={Vender} 
        options={{
          headerShown: false, // Elimina el encabezado completamente
        }}
      />
      <Tab.Screen 
        name="Productos" 
        component={Products} 
        options={{
          headerShown: false, // Elimina el encabezado completamente
        }}
      />
      <Tab.Screen 
        name="Ventas" 
        component={Ventas} 
        options={{
          headerShown: false, // Elimina el encabezado completamente
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
