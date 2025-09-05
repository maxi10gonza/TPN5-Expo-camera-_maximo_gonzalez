import { Stack } from 'expo-router';
import React from 'react';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Inicio de Sesión' }} />
      <Stack.Screen name="LoginFace" options={{ title: 'Ingreso con Rostro' }} />
      <Stack.Screen name="RegisterFace" options={{ title: 'Registro con Rostro' }} />
      <Stack.Screen name="facial-recognition" options={{ title: 'Reconocimiento Facial' }} />
      <Stack.Screen name="welcome" options={{ title: 'Bienvenido' }} />
      <Stack.Screen name="products" options={{ title: 'Productos' }} />
    </Stack>
  );
}