const transactionsInitiales = [
  { id: 't1', libelle: 'Bourse', montantCentimes: 80000, type: 'revenu', categorie: 'Bourse', date: '2026-12-01' },
  { id: 't2', libelle: 'Transport', montantCentimes: 10000, type: 'depense', categorie: 'Transport', date: '2026-12-03' },
  { id: 't3', libelle: 'Courses', montantCentimes: 15000, type: 'depense', categorie: 'Alimentation', date: '2026-12-05' },
  { id: 't4', libelle: 'Cinema', montantCentimes: 6000, type: 'depense', categorie: 'Loisirs', date: '2026-12-06' },
  { id: 't5', libelle: 'Recharge telephone', montantCentimes: 4000, type: 'depense', categorie: 'Telephone', date: '2026-12-07' },
  { id: 't6', libelle: 'Travail etudiant', montantCentimes: 30000, type: 'revenu', categorie: 'Travail', date: '2026-11-10' },
  { id: 't7', libelle: 'Livres', montantCentimes: 8000, type: 'depense', categorie: 'Etudes', date: '2026-11-15' },
  { id: 't8', libelle: 'Courses', montantCentimes: 12000, type: 'depense', categorie: 'Alimentation', date: '2026-11-20' },
];

const budgetInitial = 50000; 

module.exports = { transactionsInitiales, budgetInitial };