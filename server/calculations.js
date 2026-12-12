function estMoisValide(mois) {
  return typeof mois === 'string' && /^\d{4}-\d{2}$/.test(mois);
}

function estDateValide(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function validerTransaction(payload) {
  const erreurs = [];
  if (!payload || typeof payload !== 'object') {
    return { valide: false, erreurs: ['Corps de requête invalide.'] };
  }

  const libelle = typeof payload.libelle === 'string' ? payload.libelle.trim() : '';
  if (!libelle) {
    erreurs.push('Le libellé est obligatoire.');
  }

  const categorie = typeof payload.categorie === 'string' ? payload.categorie.trim() : '';
  if (!categorie) {
    erreurs.push('La catégorie est obligatoire.');
  }

  const type = payload.type === 'revenu' || payload.type === 'depense' ? payload.type : null;
  if (!type) {
    erreurs.push('Le type doit être "revenu" ou "depense".');
  }

  const date = typeof payload.date === 'string' ? payload.date.trim() : '';
  if (!estDateValide(date)) {
    erreurs.push('La date est invalide (format attendu : AAAA-MM-JJ).');
  }

  let montantCentimes = null;
  if (typeof payload.montantCentimes === 'number') {
    if (!Number.isInteger(payload.montantCentimes) || payload.montantCentimes <= 0) {
      erreurs.push('Le montant en centimes doit être un entier strictement positif.');
    } else {
      montantCentimes = payload.montantCentimes;
    }
  } else if (typeof payload.montant === 'number' && Number.isFinite(payload.montant)) {
    if (payload.montant <= 0) {
      erreurs.push('Le montant doit être strictement positif.');
    } else {
      const scaled = Number((payload.montant * 100).toFixed(6));
      if (!Number.isInteger(scaled)) {
        erreurs.push('Le montant est limité à deux décimales.');
      } else {
        montantCentimes = scaled;
      }
    }
  } else {
    erreurs.push('Le montant doit être un nombre valide strictement positif.');
  }

  if (erreurs.length > 0) {
    return { valide: false, erreurs };
  }

  return {
    valide: true,
    valeur: {
      libelle,
      categorie,
      type,
      date,
      montantCentimes
    }
  };
}

function validerBudget(payload) {
  const erreurs = [];
  if (!payload || typeof payload !== 'object') {
    return { valide: false, erreurs: ['Corps de requête invalide.'] };
  }

  let montantMensuelCentimes = null;
  if (typeof payload.budgetMensuelCentimes === 'number') {
    if (!Number.isInteger(payload.budgetMensuelCentimes) || payload.budgetMensuelCentimes <= 0) {
      erreurs.push('Le budget mensuel en centimes doit être un entier strictement positif.');
    } else {
      montantMensuelCentimes = payload.budgetMensuelCentimes;
    }
  } else if (typeof payload.montantMensuel === 'number' && Number.isFinite(payload.montantMensuel)) {
    if (payload.montantMensuel <= 0) {
      erreurs.push('Le budget mensuel doit être strictement positif.');
    } else {
      const scaled = Number((payload.montantMensuel * 100).toFixed(6));
      if (!Number.isInteger(scaled)) {
        erreurs.push('Le budget mensuel est limité à deux décimales.');
      } else {
        montantMensuelCentimes = scaled;
      }
    }
  } else {
    erreurs.push('Le budget mensuel doit être un nombre valide strictement positif.');
  }

  if (erreurs.length > 0) {
    return { valide: false, erreurs };
  }

  return {
    valide: true,
    valeur: { montantMensuelCentimes }
  };
}

function calculerResumeMensuel(transactions, budgetMensuelCentimes, mois) {
  const liste = mois
    ? transactions.filter((t) => typeof t.date === 'string' && t.date.startsWith(mois))
    : transactions;

  let revenusCentimes = 0;
  let depensesCentimes = 0;
  const parCategorieCentimes = {};

  for (const t of liste) {
    if (t.type === 'revenu') {
      revenusCentimes += t.montantCentimes;
    } else if (t.type === 'depense') {
      depensesCentimes += t.montantCentimes;
      const cat = t.categorie || 'Autre';
      parCategorieCentimes[cat] = (parCategorieCentimes[cat] || 0) + t.montantCentimes;
    }
  }

  const soldeCentimes = revenusCentimes - depensesCentimes;
  const budgetRestantCentimes = budgetMensuelCentimes - depensesCentimes;
  const depassement = budgetRestantCentimes < 0;

  return {
    mois: mois || null,
    revenusCentimes,
    depensesCentimes,
    soldeCentimes,
    budgetMensuelCentimes,
    budgetRestantCentimes,
    depassement,
    parCategorieCentimes
  };
}

module.exports = {
  estMoisValide,
  estDateValide,
  validerTransaction,
  validerBudget,
  calculerResumeMensuel
};
