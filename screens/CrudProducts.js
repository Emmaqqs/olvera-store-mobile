import * as ImagePicker from 'expo-image-picker';

import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import tw from 'tailwind-react-native-classnames';

const { width } = Dimensions.get('window');
const numColumns = 3;
const CARD_WIDTH = width / numColumns - 24;

const SUPABASE_URL = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/productos`;
const API_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY; // Oculta la clave si es pública
const HEADERS = {
  apikey: API_KEY,
  Authorization: `Bearer ${API_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};
const uploadToCloudinary = async (imageUri) => {
  const data = new FormData();
  data.append('file', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'upload.jpg',
  });
  data.append('upload_preset', process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: data,
    });

    const result = await response.json();
    return result.secure_url; // URL de la imagen subida
  } catch (error) {
    console.error('Error al subir imagen a Cloudinary:', error);
    return null;
  }
};
const getResizedImage = (url) => {
  return url.replace('/upload/', '/upload/w_300,h_300,c_fill/');
};

export default function ProductListScreen() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', precio: '', stock: '', imagen: '', tipo_precio: 'fijo' });

  const pickAndUploadImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permiso denegado', 'Se necesita acceso a la galería');
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!pickerResult.cancelled) {
      const uri = pickerResult.assets[0].uri; // 
      const imageUrl = await uploadToCloudinary(uri);
      if (imageUrl) {
        setFormData({ ...formData, imagen: imageUrl });
      } else {
        Alert.alert('Error', 'No se pudo subir la imagen');
      }
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(SUPABASE_URL, { headers: HEADERS });
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      } else {
        console.error('Error al obtener productos:', response.statusText);
      }
    } catch (error) {
      console.error('Error de red:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openForm = (product = null) => {
    setSelectedProduct(product);
    if (product) {
      setFormData({
        nombre: product.nombre,
    precio: product.precio.toString(),
    stock: product.stock.toString(),
    imagen: product.imagen,
    tipo_precio: product.tipo_precio || 'fijo'
      });
    } else {
      setFormData({ nombre: '', precio: '', stock: '', imagen: '', tipo_precio: 'fijo' });
    }
    setModalVisible(true);
  };

  const saveProduct = async () => {
    const method = selectedProduct ? 'PATCH' : 'POST';
    const url = selectedProduct
      ? `${SUPABASE_URL}?id=eq.${selectedProduct.id}`
      : SUPABASE_URL;

    const response = await fetch(url, {
      method,
      headers: HEADERS,
      body: JSON.stringify({
        nombre: formData.nombre,
        precio: parseFloat(formData.precio),
        stock: parseFloat(formData.stock),
        imagen: formData.imagen || 'https://i.etsystatic.com/18460845/r/il/8241c7/3139387828/il_570xN.3139387828_dxoe.jpg',
        tipo_precio: formData.tipo,
      }),
    });

    if (response.ok) {
      await response.json();
      setModalVisible(false);
      fetchProducts();
    }
  };

  const deleteProduct = async (product) => {
    const response = await fetch(`${SUPABASE_URL}?id=eq.${product.id}`, {
      method: 'DELETE',
      headers: HEADERS,
    });
    if (response.ok) {
      fetchProducts();
    }
  };

  const filtered = products.filter(product =>
    product.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() =>
        Alert.alert('Opciones', '¿Qué deseas hacer?', [
          { text: 'Editar', onPress: () => openForm(item) },
          { text: 'Eliminar', onPress: () => deleteProduct(item), style: 'destructive' },
          { text: 'Cancelar', style: 'cancel' },
        ])
      }
      style={[tw`bg-white rounded-xl shadow-md p-3 m-2`, { width: CARD_WIDTH }]}
    >
      <Image
        source={{ uri: getResizedImage(item.imagen) }}
        style={tw`w-full h-24 rounded-md`}
        resizeMode="contain"
      />
      <Text style={tw`mt-2 font-semibold`}>{item.nombre}</Text>
      <Text>${item.precio}</Text>
      <Text style={tw`text-sm text-gray-600`}>Stock: {item.stock}</Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
  style={tw`flex-1`}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
  <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
  <View style={tw`flex-1 bg-black p-4`}>
  <Text style={tw`text-white text-2xl font-bold mt-2 mb-2`}>Producstos</Text>
  
  <TextInput
    value={search}
    onChangeText={setSearch}
    placeholder="Buscar producto..."
    placeholderTextColor="gray"
    style={tw`text-white px-4 py-2 border border-gray-400 rounded-lg mt-2 mb-2`} 
  />

      <TouchableOpacity onPress={() => openForm()} style={tw`self-end mb-2`}>
        <Text style={tw`text-lg text-white font-semibold`}>+ Añadir producto</Text>
      </TouchableOpacity>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        numColumns={numColumns}
        contentContainerStyle={{ paddingBottom: 80 }}
      />

<Modal visible={modalVisible} animationType="slide" transparent>
  <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    style={tw`flex-1`}>
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={tw`flex-1 justify-center items-center bg-black bg-opacity-50 px-4`}>
        <View style={tw`bg-white w-full rounded-2xl p-6 shadow-lg`}>
          <Text style={tw`text-lg font-bold mb-4`}>Formulario</Text>

          {['nombre', 'precio', 'stock'].map((field, index) => (
            <View key={index} style={tw`mb-3`}>
              <Text style={tw`mb-1 capitalize`}>{field}:</Text>
              <TextInput
                keyboardType={field === 'precio' || field === 'stock' ? 'numeric' : 'default'}
                value={formData[field]}
                onChangeText={(v) => setFormData({ ...formData, [field]: v })}
                style={tw`border border-gray-300 rounded-lg px-4 py-2`}
              />
            </View>
          ))}
          <View style={tw`mb-3`}>
  <Text style={tw`mb-1`}>Tipo de venta: (KG=libre/Unitario=fijo)</Text>
  <View style={tw`flex-row`}>
  {['libre', 'fijo'].map((value) => (
  <TouchableOpacity
    key={value}
    onPress={() => setFormData({ ...formData, tipo_precio: value })}
    style={[
      tw`px-4 py-2 mr-2 rounded-full border`,
      formData.tipo_precio === value ? tw`bg-blue-500 border-blue-500` : tw`border-gray-300`
    ]}
  >
    <Text style={tw`text-black`}>{value}</Text>
  </TouchableOpacity>
))}

  </View>
</View>


          <View style={tw`mb-3`}>
            <Text style={tw`mb-1`}>Imagen:</Text>
            {formData.imagen ? (
              <Image
                source={{ uri: formData.imagen }}
                style={tw`w-full h-40 rounded-lg mb-2`}
                resizeMode="cover"
              />
            ) : null}
            <TouchableOpacity onPress={pickAndUploadImage} style={tw`bg-blue-500 px-4 py-2 rounded-lg`}>
              <Text style={tw`text-white text-center`}>Seleccionar imagen</Text>
            </TouchableOpacity>
          </View>

          <View style={tw`flex-row justify-between mt-6`}>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={tw`px-4 py-2 bg-red-500 rounded-lg`}>
              <Text style={tw`text-white font-semibold`}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={saveProduct} style={tw`px-4 py-2 bg-green-600 rounded-lg`}>
              <Text style={tw`text-white font-semibold`}>Guardar</Text>
            </TouchableOpacity>
          </View> 
        </View>
      </View>
    </TouchableWithoutFeedback>
  </KeyboardAvoidingView>
</Modal>
    </View>
  </TouchableWithoutFeedback>
</KeyboardAvoidingView>
  );
}
