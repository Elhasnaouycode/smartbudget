const express = require('express');
const cors = require('cors');
const { randomUUID } = require('node:crypto');
const { transactionsInitiales, budgetInitial } = require('./data');

const app = express();
app.use(cors());
app.use(express.json());

let transactions = transactionsInitiales.map((t) => ({ ...t }));
let budget = { montantMensuelCentimes: budgetInitial };

const TYPES = ['revenu', 'depense'];

function dateValide(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function validerTransaction(t) {
  const erreurs = [];
  if (typeof t.libelle !== 'string' || t.libelle.trim() === '')
    erreurs.push('Le libelle est obligatoire.');
  if (typeof t.categorie !== 'string' || t.categorie.trim() === '')
    erreurs.push('La categorie est obligatoire.');
  if (!TYPES.includes(t.type))
    erreurs.push("Le type doit etre 'revenu' ou 'depense'.");
  if (!Number.isInteger(t.montantCentimes) || t.montantCentimes <= 0)
    erreurs.push('Le montant doit etre un entier de centimes strictement positif.');
  if (!dateValide(t.date))
    erreurs.push('La date doit etre valide au format AAAA-MM-JJ.');
  return erreurs;
}

function champs(body) {
  const { libelle, montantCentimes, type, categorie, date } = body || {};
  return { libelle, montantCentimes, type, categorie, date };
}

app.get('/api/transactions', (req, res) => {
  const { mois } = req.query;
  let liste = transactions;
  if (mois) {
    if (!/^\d{4}-\d{2}$/.test(mois))
      return res.status(400).json({ erreurs: ['Le mois doit etre au format AAAA-MM.'] });
    liste = liste.filter((t) => t.date.startsWith(mois));
  }
  res.json([...liste].sort((a, b) => b.date.localeCompare(a.date)));
});

app.get('/api/transactions/:id', (req, res) => {
  const t = transactions.find((x) => x.id === req.params.id);
  if (!t) return res.status(404).json({ erreurs: ['Transaction introuvable.'] });
  res.json(t);
});

app.post('/api/transactions', (req, res) => {
  const donnees = champs(req.body);
  if (typeof donnees.libelle === 'string') donnees.libelle = donnees.libelle.trim();
  const erreurs = validerTransaction(donnees);
  if (erreurs.length) return res.status(400).json({ erreurs });
  const nouvelle = { id: randomUUID(), ...donnees };
  transactions.push(nouvelle);
  res.status(201).json(nouvelle);
});

app.patch('/api/transactions/:id', (req, res) => {
  const index = transactions.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ erreurs: ['Transaction introuvable.'] });
  const recu = champs(req.body);
  const modifs = Object.fromEntries(Object.entries(recu).filter(([, v]) => v !== undefined));
  const fusion = { ...transactions[index], ...modifs };
  if (typeof fusion.libelle === 'string') fusion.libelle = fusion.libelle.trim();
  const erreurs = validerTransaction(fusion);
  if (erreurs.length) return res.status(400).json({ erreurs });
  transactions[index] = fusion;
  res.json(fusion);
});

app.delete('/api/transactions/:id', (req, res) => {
  const index = transactions.findIndex((x) => x.id === req.params.id);
  if (index === -1) return res.status(404).json({ erreurs: ['Transaction introuvable.'] });
  transactions.splice(index, 1);
  res.status(204).end();
});

app.get('/api/budget', (req, res) => res.json(budget));

app.put('/api/budget', (req, res) => {
  const m = req.body && req.body.montantMensuelCentimes;
  if (!Number.isInteger(m) || m <= 0)
    return res.status(400).json({ erreurs: ['Le budget doit etre un entier de centimes strictement positif.'] });
  budget = { montantMensuelCentimes: m };
  res.json(budget);
});

app.use((req, res) => res.status(404).json({ erreurs: ['Route introuvable.'] }));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed')
    return res.status(400).json({ erreurs: ['JSON invalide.'] });
  console.error(err);
  res.status(500).json({ erreurs: ['Erreur interne du serveur.'] });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`SmartBudget API sur http://localhost:${PORT}`);
});