import React from 'react';
import { View } from 'react-native';
import Nav from '../../components/BottomTabNavigator'; // Asegúrate de que esté bien importado
import '../../global.css'; // Si estás usando Tailwind o algún CSS global

export default function HomeScreen() {
  return (
    <View style={{ flex: 1}}>
      <Nav /> 
    </View>
  );
}
