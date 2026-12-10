import { StyleSheet, Text, View } from "react-native";


export default function Accueil() {
  const solde = 450;
  const budget = 500;
  const depenses = 350;
  const revenus = 800;
  const restant = budget - depenses;

  return (
   
    <View style={styles.container}>
      <Text style={styles.title}>SmartBudget</Text>
      <Text style={styles.title}>Mon budget</Text>
      <Text style={styles.subtitle}>Mois : décembre 2026</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Solde du mois</Text>
        <Text style={styles.big}>{solde} MAD</Text>
      </View>
     
      <View style={styles.card}>
        <Text style={styles.label}>Budget restant</Text>
        <Text style={[styles.big, { color: restant < 0 ? "red" : "green" }]}>
          {restant} MAD
        </Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.card, styles.half]}>
          <Text style={styles.label}>Revenus</Text>
          <Text style={styles.value}>{revenus} MAD</Text>
        </View>
        <View style={[styles.card, styles.half]}>
          <Text style={styles.label}>Dépenses</Text>
          <Text style={styles.value}>{depenses} MAD</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 60, backgroundColor: "#f1f9f6" },
  title: { fontSize: 12, fontWeight: "bold", backgroundColor: "#006c44" ,color: "#f3e9e9"},
  title: { fontSize: 20, fontWeight: "bold", backgroundColor: "#006c44" ,color: "#f3e9e9"},
  subtitle: { fontSize: 14, color: "#000000", marginBottom: 16 },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  label: { fontSize: 14, color: "#666" },
  big: { fontSize: 30, fontWeight: "bold", color: "#0B7A6E" },
  value: { fontSize: 18, fontWeight: "bold" },
});