export const API_BASE = "https://52ve8mm1q0ra.share.zrok.io";

export const registerFace = async (cuil: string, photoUri: string) => {
  const formData = new FormData();
  formData.append("cuil", cuil);
  formData.append("image", {
    uri: photoUri,
    type: "image/jpeg",
    name: "photo.jpg",
  } as any);

  const response = await fetch(`${API_BASE}/register`, {
    method: "POST",
    headers: { "skip_zrok_interstitial": "true" },
    body: formData,
  });

  return response.json();
};

export const recognizeFace = async (photoUri: string) => {
  const formData = new FormData();
  formData.append("image", {
    uri: photoUri,
    type: "image/jpeg",
    name: "photo.jpg",
  } as any);

  const response = await fetch(`${API_BASE}/recognize`, {
    method: "POST",
    headers: { "skip_zrok_interstitial": "true" },
    body: formData,
  });

  return response.json();
};
