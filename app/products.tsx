import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

type Product = {
  id: string;          // código escaneado (QR / barras)
  name: string;
  description?: string;
  createdAt: number;
};

type Draft = {
  id: string;
  name: string;
  description?: string;
  isNew: boolean;
};

export default function ProductsScreen() {
  // Permisos de cámara
  const [permission, requestPermission] = useCameraPermissions();

  // Estado de UI
  const [scannerOpen, setScannerOpen] = useState<boolean>(false);
  const [scannedOnce, setScannedOnce] = useState<boolean>(false); // para evitar múltiples lecturas
  const [saving, setSaving] = useState<boolean>(false);
  const [formOpen, setFormOpen] = useState<boolean>(false);

  // Datos
  const [products, setProducts] = useState<Product[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);

  // === Handlers ===

  const openScanner = () => {
    setScannedOnce(false);
    setScannerOpen(true);
  };

  const closeScanner = () => {
    setScannerOpen(false);
  };

  // Resultado del escaneo (estructura simple y segura para TS)
  const onBarcodeScanned = (result: { data?: string; type?: string }) => {
    if (scannedOnce) return;
    setScannedOnce(true);

    try {
      const code = String(result?.data ?? '').trim();
      if (!code) {
        Alert.alert('Error', 'No se pudo leer el código.');
        setScannedOnce(false);
        return;
      }

      // ¿Ya existe?
      const existing = products.find(p => p.id === code);

      if (existing) {
        // Editar existente
        setDraft({
          id: existing.id,
          name: existing.name,
          description: existing.description,
          isNew: false,
        });
      } else {
        // Crear nuevo
        setDraft({
          id: code,
          name: '',
          description: '',
          isNew: true,
        });
      }

      setFormOpen(true);
      setScannerOpen(false);
    } catch (e) {
      Alert.alert('Error', 'Ocurrió un problema al procesar el escaneo.');
      setScannedOnce(false);
    }
  };

  const saveDraft = async () => {
    if (!draft) return;
    if (!draft.name.trim()) {
      Alert.alert('Atención', 'El nombre es obligatorio.');
      return;
    }

    try {
      setSaving(true);

      // Simulamos un pequeño tiempo de procesamiento para que se vea el loader
      await new Promise(res => setTimeout(res, 450));

      setProducts(prev => {
        const idx = prev.findIndex(p => p.id === draft.id);
        const base: Product = {
          id: draft.id,
          name: draft.name.trim(),
          description: draft.description?.trim(),
          createdAt: Date.now(),
        };

        if (idx >= 0) {
          const updated = [...prev];
          // Conservamos createdAt original si existía
          updated[idx] = { ...base, createdAt: prev[idx].createdAt };
          return updated;
        } else {
          return [base, ...prev];
        }
      });

      setFormOpen(false);
      setDraft(null);
      Alert.alert('Éxito', draft.isNew ? 'Producto agregado.' : 'Producto modificado.');
    } catch (e  ) {
      Alert.alert('Error', 'No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  const editFromList = (p: Product) => {
    setDraft({
      id: p.id,
      name: p.name,
      description: p.description,
      isNew: false,
    });
    setFormOpen(true);
  };

  const deleteProduct = (p: Product) => {
    Alert.alert(
      'Eliminar',
      `¿Seguro que querés eliminar "${p.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            try {
              setProducts(prev => prev.filter(x => x.id !== p.id));
              Alert.alert('Éxito', 'Producto eliminado.');
            } catch {
              Alert.alert('Error', 'No se pudo eliminar el producto.');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  // === Render ===

  if (!permission) {
    // Aún cargando estado de permisos
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator />
        <Text style={styles.muted}>Cargando permisos…</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    // Pedir permiso
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.title}>Permiso de cámara</Text>
        <Text style={styles.muted}>
          Necesitamos acceder a la cámara para escanear códigos.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={requestPermission}>
          <Text style={styles.primaryBtnText}>Conceder permiso</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Gestión de Productos</Text>

        <Pressable style={styles.primaryBtn} onPress={openScanner}>
          <Text style={styles.primaryBtnText}>Escanear código</Text>
        </Pressable>
      </View>

      {/* Lista */}
      {products.length === 0 ? (
        <View style={[styles.center, { flex: 1 }]}>
          <Text style={styles.muted}>Aún no hay productos. Escaneá un código para agregar.</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 8 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSubtitle}>Código: {item.id}</Text>
              {!!item.description && (
                <Text style={styles.cardBody}>{item.description}</Text>
              )}

              <View style={styles.row}>
                <Pressable style={styles.outlineBtn} onPress={() => editFromList(item)}>
                  <Text style={styles.outlineBtnText}>Editar</Text>
                </Pressable>
                <View style={{ width: 12 }} />
                <Pressable style={styles.dangerBtn} onPress={() => deleteProduct(item)}>
                  <Text style={styles.dangerBtnText}>Eliminar</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}

      {/* Scanner full-screen */}
      <Modal visible={scannerOpen} animationType="slide" onRequestClose={closeScanner}>
        <SafeAreaView style={styles.scannerContainer}>
          <View style={styles.scannerHeader}>
            <Text style={styles.scannerTitle}>Apuntá al código</Text>
            <Pressable style={styles.outlineBtn} onPress={closeScanner}>
              <Text style={styles.outlineBtnText}>Cerrar</Text>
            </Pressable>
          </View>

          <CameraView
            style={styles.camera}
            facing="back"
            // Filtramos tipos más comunes: QR y varios de barras
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e'],
            } as any}
            onBarcodeScanned={scannedOnce ? undefined : onBarcodeScanned}
          />

          <View style={styles.scannerFooter}>
            <Text style={styles.muted}>Se desactiva la lectura después de un escaneo.</Text>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => setScannedOnce(false)}
            >
              <Text style={styles.secondaryBtnText}>Permitir otro intento</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Formulario agregar/editar */}
      <Modal visible={formOpen} animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <SafeAreaView style={styles.formContainer}>
          <Text style={styles.formTitle}>
            {draft?.isNew ? 'Nuevo producto' : 'Editar producto'}
          </Text>

          <Text style={styles.label}>Código (sólo lectura)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: '#eee' }]}
            value={draft?.id ?? ''}
            editable={false}
          />

          <Text style={styles.label}>Nombre *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Yerba Orgánica 500g"
            value={draft?.name ?? ''}
            onChangeText={(t) => setDraft((d) => (d ? { ...d, name: t } : d))}
          />

          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={[styles.input, { height: 90 }]}
            placeholder="Notas, presentación, etc."
            multiline
            value={draft?.description ?? ''}
            onChangeText={(t) => setDraft((d) => (d ? { ...d, description: t } : d))}
          />

          <View style={styles.row}>
            <Pressable
              style={[styles.secondaryBtn, { flex: 1 }]}
              onPress={() => {
                setFormOpen(false);
                setDraft(null);
              }}
              disabled={saving}
            >
              <Text style={styles.secondaryBtnText}>Cancelar</Text>
            </Pressable>

            <View style={{ width: 12 }} />

            <Pressable
              style={[styles.primaryBtn, { flex: 1, opacity: saving ? 0.7 : 1 }]}
              onPress={saveDraft}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator />
              ) : (
                <Text style={styles.primaryBtnText}>
                  {draft?.isNew ? 'Guardar' : 'Actualizar'}
                </Text>
              )}
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// === Styles ===

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { color: '#666', fontSize: 14 },
  title: { fontSize: 22, fontWeight: '700' },

  header: {
    paddingVertical: 16,
    gap: 12,
  },

  primaryBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#2563eb',
  },
  primaryBtnText: { color: 'white', fontWeight: '600' },

  secondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
  },
  secondaryBtnText: { color: '#111827', fontWeight: '600' },

  outlineBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#9ca3af',
    backgroundColor: 'white',
  },
  outlineBtnText: { color: '#111827', fontWeight: '600' },

  dangerBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#ef4444',
  },
  dangerBtnText: { color: 'white', fontWeight: '700' },

  row: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },

  card: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    elevation: 1,
  },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSubtitle: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  cardBody: { fontSize: 14, marginTop: 8, color: '#111827' },

  // Scanner
  scannerContainer: { flex: 1, backgroundColor: 'black' },
  scannerHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scannerTitle: { fontSize: 18, fontWeight: '700' },
  camera: { flex: 1 },
  scannerFooter: {
    padding: 16,
    backgroundColor: 'white',
    gap: 8,
  },

  // Form
  formContainer: { flex: 1, padding: 16, backgroundColor: 'white', gap: 8 },
  formTitle: { fontSize: 20, fontWeight: '800', marginBottom: 8 },
  label: { fontSize: 13, color: '#374151' },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'white',
  },
});
