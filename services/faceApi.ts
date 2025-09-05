// URL base corregida según los endpoints proporcionados
export const API_BASE = "https://ixk9cqrvwl5t.share.zrok.io";

export const registerFace = async (cuil: string, photoUri: string) => {
  try {
    const formData = new FormData();
    formData.append("cuil", cuil);
    formData.append("image", {
      uri: photoUri,
      type: "image/jpeg",
      name: "photo.jpg",
    } as any);

    console.log("Enviando registro a:", `${API_BASE}/register`);

    const response = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { 
        "skip_zrok_interstitial": "true",
        "Content-Type": "multipart/form-data"
      },
      body: formData,
    });

    console.log("Status de respuesta:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Error del servidor:", errorText);
      throw new Error(`Error del servidor: ${response.status}`);
    }

    const result = await response.json();
    console.log("Respuesta del registro:", result);
    return result;
  } catch (error) {
    console.error("Error en registerFace:", error);
    throw error;
  }
};

export const recognizeFace = async (photoUri: string) => {
  try {
    const formData = new FormData();
    formData.append("image", {
      uri: photoUri,
      type: "image/jpeg",
      name: "photo.jpg",
    } as any);

    console.log("Enviando reconocimiento a:", `${API_BASE}/recognize`);

    const response = await fetch(`${API_BASE}/recognize`, {
      method: "POST",
      headers: { 
        "skip_zrok_interstitial": "true",
        "Content-Type": "multipart/form-data"
      },
      body: formData,
    });

    console.log("Status de respuesta:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Error del servidor:", errorText);
      throw new Error(`Error del servidor: ${response.status}`);
    }

    const result = await response.json();
    console.log("Respuesta del reconocimiento:", result);
    return result;
  } catch (error) {
    console.error("Error en recognizeFace:", error);
    throw error;
  }
};