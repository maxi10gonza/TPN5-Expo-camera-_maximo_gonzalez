import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, View } from "react-native";
import { recognizeFace } from "../services/faceApi"; // ✅ asegúrate de que services esté fuera de app/

export default function LoginFace() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleTakePhoto = async () => {
    try {
      // Solicitar permisos de cámara
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Error", "Se necesitan permisos de cámara");
        return;
      }

      // Abrir la cámara
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images, // ⚠ aún válido en tu versión
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setIsLoading(true);

        const imageUri = result.assets[0].uri;
        console.log("URI de la imagen tomada:", imageUri); // 🔹 debug

        // Enviar la foto al API para reconocimiento
        const response = await recognizeFace(imageUri);

        console.log("Respuesta del API:", response); // 🔹 debug

        // ✅ Validación según tu API real
        if (response.matches && response.matches.length > 0) {
          Alert.alert(
            "Bienvenido",
            `Ingreso exitoso: CUIL ${response.matches[0]}`,
            [{ text: "OK", onPress: () => router.push("/welcome") }]
          );
        } else {
          Alert.alert("Error", "Rostro no reconocido");
        }
      }
    } catch (error) {
      Alert.alert("Error", "Error al procesar la imagen");
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ingreso con Rostro</Text>
      <Text style={styles.subtitle}>
        Posiciona tu rostro frente a la cámara para iniciar sesión
      </Text>

      <View style={styles.buttonContainer}>
        <Button
          title={isLoading ? "Procesando..." : "Tomar Foto"}
          onPress={handleTakePhoto}
          color="#2196F3"
          disabled={isLoading}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Volver" onPress={handleGoBack} color="#666" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 40,
    color: "#666",
  },
  buttonContainer: {
    marginBottom: 15,
    width: "80%",
  },
});
