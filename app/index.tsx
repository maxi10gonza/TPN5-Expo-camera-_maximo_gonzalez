import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';


export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleClassicLogin = () => {
    // Aquí irá tu lógica de login clásico
    if (username && password) {
      // Si las credenciales son correctas, navegar al panel
      router.push('/welcome'); // SIN la barra inicial
    } else {
      Alert.alert('Error', 'Por favor ingresa usuario y contraseña');
    }
  };

  const handleFaceLogin = () => {
    // Navegar a la pantalla de login con rostro
    router.push('/LoginFace');
  };

  const handleRegister = () => {
    // Navegar a la pantalla de registro
    router.push('/RegisterFace');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Iniciar Sesión</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Usuario"
        value={username}
        onChangeText={setUsername}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      {/* Botón de login clásico */}
      <View style={styles.buttonContainer}>
        <Button title="Iniciar Sesión" onPress={handleClassicLogin} />
      </View>
      
      {/* Botón de login con rostro */}
      <View style={styles.buttonContainer}>
        <Button 
          title="Ingresar con rostro" 
          onPress={handleFaceLogin}
          color="#2196F3"
        />
      </View>
      
      {/* Botón de registro con rostro */}
      <View style={styles.buttonContainer}>
        <Button 
          title="Registrar rostro" 
          onPress={handleRegister}
          color="#4CAF50"
        />
      </View>
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 12,
    padding: 10,
    borderRadius: 5,
  },
  buttonContainer: {
    marginBottom: 10,
  },
});