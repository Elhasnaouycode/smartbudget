const express = require('express');
const cors = require('cors');
const { randomUUID } = require('node:crypto');
const { createInitialState } = require('./data');
const {
  estMoisValide,
  validerTransaction,
  validerBudget,
  calculerResumeMensuel
} = require('./calculations');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let state = createInitialState();

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'SmartBudget API' });
});

app.get('/api/transactions', (req, res) => {
  const { mois, type, categorie, q } = req.query;

  if (mois !== undefined && !estMoisValide(String(mois))) {
    return res.status(400).json({
      erreur: 'Paramètre "mois" invalide. Format attendu : AAAA-MM.'
    });
  }

  let resultat = state.transactions;

  if (mois) {
    resultat = resultat.filter((t) => typeof t.date === 'string' && t.date.startsWith(String(mois)));
  }
  if (type && type !== 'toutes') {
    resultat = resultat.filter((t) => t.type === String(type));
  }
  if (categorie && categorie !== 'toutes') {
    resultat = resultat.filter(
      (t) => typeof t.categorie === 'string' && t.categorie.toLowerCase() === String(categorie).toLowerCase()
    );
  }
  if (q && String(q).trim() !== '') {
    const recherche = String(q).trim().toLowerCase();
    resultat = resultat.filter(
      (t) => typeof t.libelle === 'string' && t.libelle.toLowerCase().includes(recherche)
    );
  }

  res.json(resultat);
});

app.post('/api/transactions', (req, res) => {
  const validation = validerTransaction(req.body);
  if (!validation.valide) {
    return res.status(400).json({
      erreur: 'Données de transaction invalides.',
      details: validation.erreurs
    });
  }

  const nouvelleTransaction = {
    id: `t_${randomUUID().slice(0, 8)}`,
    ...validation.valeur
  };

  state.transactions.push(nouvelleTransaction);
  res.status(201).json(nouvelleTransaction);
});

app.put('/api/transactions/:id', (req, res) => {
  const index = state.transactions.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ erreur: 'Transaction introuvable.' });
  }

  const validation = validerTransaction(req.body);
  if (!validation.valide) {
    return res.status(400).json({
      erreur: 'Données de transaction invalides.',
      details: validation.erreurs
    });
  }

  const miseAJour = {
    id: state.transactions[index].id,
    ...validation.valeur
  };

  state.transactions[index] = miseAJour;
  res.json(miseAJour);
});

app.delete('/api/transactions/:id', (req, res) => {
  const index = state.transactions.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ erreur: 'Transaction introuvable.' });
  }

  const [supprimee] = state.transactions.splice(index, 1);
  res.json({ message: 'Transaction supprimée.', transaction: supprimee });
});

app.get('/api/budget', (_req, res) => {
  res.json({ budgetMensuelCentimes: state.budgetMensuelCentimes });
});

app.put('/api/budget', (req, res) => {
  const validation = validerBudget(req.body);
  if (!validation.valide) {
    return res.status(400).json({
      erreur: 'Budget mensuel invalide.',
      details: validation.erreurs
    });
  }

  state.budgetMensuelCentimes = validation.valeur.montantMensuelCentimes;
  res.json({ budgetMensuelCentimes: state.budgetMensuelCentimes });
});

app.get('/api/summary', (req, res) => {
  const mois = req.query.mois ? String(req.query.mois) : undefined;
  if (mois !== undefined && !estMoisValide(mois)) {
    return res.status(400).json({
      erreur: 'Paramètre "mois" invalide. Format attendu : AAAA-MM.'
    });
  }

  const resume = calculerResumeMensuel(
    state.transactions,
    state.budgetMensuelCentimes,
    mois
  );
  res.json(resume);
});

app.post('/api/reset', (_req, res) => {
  state = createInitialState();
  res.json({
    message: 'Données réinitialisées.',
    budgetMensuelCentimes: state.budgetMensuelCentimes,
    nombreTransactions: state.transactions.length
  });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ erreur: 'JSON mal formé dans la requête.' });
  }
  console.error(err);
  res.status(500).json({ erreur: 'Erreur interne du serveur.' });
});

app.use((_req, res) => {
  res.status(404).json({ erreur: 'Route introuvable.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SmartBudget API sur http://localhost:${PORT}`);
});
