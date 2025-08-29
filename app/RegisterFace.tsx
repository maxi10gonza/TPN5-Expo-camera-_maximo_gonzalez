import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { registerFace } from "../services/faceApi";

export default function RegisterFace() {
  const [cuil, setCuil] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleTakePhoto = async () => {
    if (!cuil.trim()) {
      Alert.alert("Error", "Por favor ingresa tu CUIL");
      return;
    }

    try {
      // Solicitar permisos de cámara
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Error", "Se necesitan permisos de cámara");
        return;
      }

      // Abrir la cámara
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images, // ⚠ Usamos MediaTypeOptions por compatibilidad
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setIsLoading(true);

        // Enviar la foto al API
        const response = await registerFace(cuil, result.assets[0].uri);

        if (
          response.success ||
          response.message === "Usuario registrado exitosamente"
        ) {
          Alert.alert("Éxito", "Rostro registrado correctamente", [
            { text: "OK", onPress: () => router.back() },
          ]);
        } else {
          Alert.alert(
            "Error",
            response.message || "Error al registrar el rostro"
          );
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
      <Text style={styles.title}>Registro con Rostro</Text>
      <Text style={styles.subtitle}>
        Ingresa tu CUIL y toma una foto para registrarte
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Ingresa tu CUIL"
        value={cuil}
        onChangeText={setCuil}
        keyboardType="numeric"
      />

      <View style={styles.buttonContainer}>
        <Button
          title={isLoading ? "Registrando..." : "Tomar Foto y Registrar"}
          onPress={handleTakePhoto}
          color="#4CAF50"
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
  input: {
    width: "80%",
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    marginBottom: 20,
    padding: 10,
    borderRadius: 5,
  },
  buttonContainer: {
    marginBottom: 15,
    width: "80%",
  },
});
