import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
const depensesDepart = [
  { id: 1, nom: 'Cahier', prix: 35, type: 'Cours', valide: true },
  { id: 2, nom: 'Transport', prix: 20, type: 'Transport', valide: false },
  { id: 3, nom: 'Livre', prix: 120, type: 'Cours', valide: true },
  { id: 4, nom: 'Café', prix: 15, type: 'Vie', valide: false },
];

export default function Index() {
  const [depenses, setDepenses] = useState(depensesDepart);
  const [nom, setNom] = useState('');
  const [prix, setPrix] = useState('');
  const [type, setType] = useState('Cours');
  const [messageErreur, setMessageErreur] = useState('');
  const [idModif, setIdModif] = useState(0);
  const [voirSeulementAttente, setVoirSeulementAttente] = useState(false);

  let total = 0;
  let totalValide = 0;
  for (let d of depenses) {
    total = total + d.prix;
    if (d.valide) {
      totalValide = totalValide + d.prix;
    }
  }
  let totalAttente = total - totalValide;
  let reste = 200 - total;

  let listeAffichee = depenses;
  if (voirSeulementAttente) {
    listeAffichee = depenses.filter((d) => d.valide === false);
  }

  function ajouterOuModifier() {
    if (nom.trim() === '') {
      setMessageErreur('3afak kteb smiya dyal dépense');
      return;
    }
    let prixNombre = Number(prix.replace(',', '.'));
    if (prix === '' || isNaN(prixNombre) || prixNombre <= 0) {
      setMessageErreur('3afak kteb prix s7i7 kber men 0');
      return;
    }
    let parties = prix.split(',');
    if (parties.length === 2 && parties[1].length > 2) {
      setMessageErreur('Max 2 chiffres après la virgule');
      return;
    }

    setMessageErreur('');

    if (idModif !== 0) {
      let nouvelleListe = depenses.map((d) => {
        if (d.id === idModif) {
          return { id: d.id, nom: nom, prix: prixNombre, type: type, valide: d.valide };
        } else {
          return d;
        }
      });
      setDepenses(nouvelleListe);
      setIdModif(0);
    } else {
      let nouvelId = depenses.length + 1;
      for (let d of depenses) {
        if (d.id >= nouvelId) nouvelId = d.id + 1;
      }
      let nouvelleDepense = { id: nouvelId, nom: nom, prix: prixNombre, type: type, valide: false };
      setDepenses([...depenses, nouvelleDepense]);
    }

    setNom('');
    setPrix('');
    setType('Cours');
  }

  function modifier(d) {
    setIdModif(d.id);
    setNom(d.nom);
    setPrix(String(d.prix));
    setType(d.type);
  }

  function supprimer(id) {
    setDepenses(depenses.filter((d) => d.id !== id));
    if (idModif === id) {
      setIdModif(0);
      setNom('');
      setPrix('');
    }
  }

  function valider(id) {
    setDepenses(depenses.map((d) => {
      if (d.id === id) {
        return { ...d, valide: !d.valide };
      } else {
        return d;
      }
    }));
  }

  return (
    <View style={styles.page}>
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={{ textAlign: 'center' }}>Mes dépenses étudiantes</Text>

      <View style={styles.boite}>
        <Text>Total : {total} MAD</Text>
        <Text>Validées : {totalValide} MAD | En attente : {totalAttente} MAD</Text>
        <Text>Budget restant : {reste} MAD</Text>
        <Text>Nombre : {depenses.length} dépenses</Text>
      </View>

      <TextInput style={styles.input} placeholder="Libellé" value={nom} onChangeText={setNom} />
      <TextInput style={styles.input} placeholder="Montant" value={prix} onChangeText={setPrix} keyboardType="decimal-pad" />

      <View style={styles.ligne}>
        <TouchableOpacity style={[styles.btnType, type === 'Cours' && styles.btnTypeActif]} onPress={() => setType('Cours')}><Text>Cours</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.btnType, type === 'Transport' && styles.btnTypeActif]} onPress={() => setType('Transport')}><Text>Transport</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.btnType, type === 'Vie' && styles.btnTypeActif]} onPress={() => setType('Vie')}><Text>Vie</Text></TouchableOpacity>
      </View>

      {messageErreur !== '' && <Text style={{ color: 'red' }}>{messageErreur}</Text>}

      <TouchableOpacity style={styles.btnAjouter} onPress={ajouterOuModifier}>
        <Text style={{ color: 'white', fontWeight: 'bold' }}>{idModif !== 0 ? 'Enregistrer' : 'Ajouter'}</Text>
      </TouchableOpacity>

      <View style={styles.ligne}>
        <TouchableOpacity style={[styles.btnFiltre, !voirSeulementAttente && styles.btnTypeActif]} onPress={() => setVoirSeulementAttente(false)}><Text>Toutes</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.btnFiltre, voirSeulementAttente && styles.btnTypeActif]} onPress={() => setVoirSeulementAttente(true)}><Text>En attente</Text></TouchableOpacity>
      </View>

      {listeAffichee.length === 0 ? <Text style={{ textAlign: 'center', marginTop: 20 }}>Aucune dépense à afficher.</Text> : null}

      <FlatList
        data={listeAffichee}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={{ fontWeight: 'bold' }}>{item.nom} : {item.prix} MAD</Text>
            <Text>{item.type} | {item.valide ? 'Validée' : 'En attente'}</Text>
            <View style={styles.ligne}>
              <TouchableOpacity style={styles.petitBtn} onPress={() => valider(item.id)}><Text>{item.valide ? 'Remettre en attente' : 'Valider'}</Text></TouchableOpacity>
              <TouchableOpacity style={styles.petitBtn} onPress={() => modifier(item)}><Text>Modifier</Text></TouchableOpacity>
              <TouchableOpacity style={styles.petitBtn} onPress={() => supprimer(item.id)}><Text>Supprimer</Text></TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 15, paddingTop: 40, backgroundColor: '#eef2ff' },
  titre: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', backgroundColor: '#2b4fa0', color: 'white', padding: 10, borderRadius: 8 },
  boite: { backgroundColor: '#dbe4ff', padding: 10, borderRadius: 8, marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#999', backgroundColor: 'white', padding: 10, borderRadius: 8, marginTop: 10 },
  ligne: { flexDirection: 'row', gap: 8, marginTop: 10 },
  btnType: { borderWidth: 1, padding: 8, borderRadius: 8, backgroundColor: 'white' },
  btnTypeActif: { backgroundColor: '#aabfff' },
  btnAjouter: { backgroundColor: '#2b4fa0', padding: 12, borderRadius: 8, marginTop: 10, alignItems: 'center' },
  btnFiltre: { flex: 1, borderWidth: 1, padding: 8, borderRadius: 8, alignItems: 'center', backgroundColor: 'white' },
  carte: { backgroundColor: 'white', padding: 10, borderRadius: 8, marginTop: 10 },
  petitBtn: { borderWidth: 1, padding: 5, borderRadius: 5 },
});