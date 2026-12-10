import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.logo}><Text style={styles.logoText}>T</Text></View>
        <Text style={styles.brand}>TrackServe</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.kicker}>MOBILE WORKSPACE</Text>
        <Text style={styles.title}>Service operations, wherever work happens.</Text>
        <Text style={styles.description}>Your mobile workspace is ready for the next development milestone: secure sign-in, barcode scanning and service-ticket updates.</Text>
        <View style={styles.panel}><Text style={styles.panelTitle}>Coming first</Text><Text style={styles.panelText}>01  Secure employee sign-in</Text><Text style={styles.panelText}>02  Camera barcode scanning</Text><Text style={styles.panelText}>03  Service status updates</Text></View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#111318', padding: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 },
  logo: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#536dfe', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontSize: 19, fontWeight: '800' },
  brand: { color: '#f8fafc', fontSize: 19, fontWeight: '800' },
  content: { marginTop: 76 },
  kicker: { color: '#91a1ff', fontSize: 10, letterSpacing: 2, fontWeight: '700' },
  title: { color: '#f8fafc', fontSize: 31, lineHeight: 39, fontWeight: '800', marginTop: 14 },
  description: { color: '#9ca7b8', fontSize: 14, lineHeight: 22, marginTop: 14 },
  panel: { marginTop: 34, padding: 20, borderRadius: 14, backgroundColor: '#1b2029', borderWidth: 1, borderColor: '#303744', gap: 14 },
  panelTitle: { color: '#f8fafc', fontSize: 15, fontWeight: '700', marginBottom: 3 },
  panelText: { color: '#b8c1cf', fontSize: 13 },
});
