/**
 * Générateur de rapports PDF
 */
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { formatDate, formatNumber, formatWithUnit } from './formatters';

/**
 * Génère un rapport PDF hebdomadaire
 */
export function genererRapportPDF(semaine, rations, config) {
  const doc = new jsPDF();

  // Configuration des marges
  const marginLeft = 14;
  const marginTop = 20;
  let currentY = marginTop;

  // =====================
  // EN-TÊTE
  // =====================
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(34, 197, 94); // Vert primary
  doc.text('METHA-SMART', marginLeft, currentY);

  currentY += 8;
  doc.setFontSize(16);
  doc.setTextColor(60, 60, 60);
  doc.text('Rapport de suivi hebdomadaire', marginLeft, currentY);

  currentY += 10;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Semaine ${semaine.numero} - Du ${formatDate(semaine.debut)} au ${formatDate(semaine.fin)}`, marginLeft, currentY);

  // Installation
  if (config?.nom_installation) {
    currentY += 6;
    doc.text(`Installation : ${config.nom_installation}`, marginLeft, currentY);
  }

  // Ligne de séparation
  currentY += 8;
  doc.setDrawColor(200, 200, 200);
  doc.line(marginLeft, currentY, 196, currentY);

  // =====================
  // INDICATEURS MOYENS
  // =====================
  currentY += 12;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(60, 60, 60);
  doc.text('Indicateurs moyens de la semaine', marginLeft, currentY);

  // Calcul des moyennes
  const rationsValides = rations.filter(r => r.cov_calculee > 0);
  const covMoy = rationsValides.length > 0
    ? rationsValides.reduce((acc, r) => acc + r.cov_calculee, 0) / rationsValides.length
    : 0;
  const prodMoy = rationsValides.length > 0
    ? rationsValides.reduce((acc, r) => acc + r.production_estimee_nm3_j, 0) / rationsValides.length
    : 0;
  const tshMoy = rationsValides.length > 0
    ? rationsValides.reduce((acc, r) => acc + r.tsh_calcule, 0) / rationsValides.length
    : 0;

  currentY += 10;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');

  // Tableau des indicateurs
  const indicateurs = [
    ['COV moyenne', formatWithUnit(covMoy, 'kg/m³/j', 2), getCOVStatus(covMoy)],
    ['TSH moyen', formatWithUnit(tshMoy, 'jours', 1), getTSHStatus(tshMoy)],
    ['Production moyenne', formatWithUnit(prodMoy, 'Nm³/j', 0), '-'],
    ['Production totale semaine', formatWithUnit(prodMoy * 7, 'Nm³', 0), '-']
  ];

  doc.autoTable({
    startY: currentY,
    head: [['Indicateur', 'Valeur', 'Statut']],
    body: indicateurs,
    theme: 'grid',
    headStyles: {
      fillColor: [34, 197, 94],
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 10,
      cellPadding: 4
    },
    columnStyles: {
      0: { fontStyle: 'bold' },
      2: { halign: 'center' }
    },
    margin: { left: marginLeft }
  });

  currentY = doc.lastAutoTable.finalY + 15;

  // =====================
  // TABLEAU DES RATIONS
  // =====================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(60, 60, 60);
  doc.text('Détail des rations journalières', marginLeft, currentY);

  currentY += 10;

  const tableData = rations.map(r => {
    const intrantsResume = r.ration_data && r.ration_data.length > 0
      ? r.ration_data.slice(0, 3).map(i => `${i.intrant_nom || 'N/A'} (${formatNumber(i.tonnage_brut, 1)}t)`).join(', ')
      + (r.ration_data.length > 3 ? ` +${r.ration_data.length - 3}` : '')
      : 'Aucun intrant';

    return [
      formatDate(r.date_ration),
      intrantsResume,
      formatNumber(r.cov_calculee, 2),
      formatNumber(r.tsh_calcule, 1),
      formatNumber(r.production_estimee_nm3_j, 0)
    ];
  });

  doc.autoTable({
    startY: currentY,
    head: [['Date', 'Intrants', 'COV', 'TSH', 'Production']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [34, 197, 94],
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3
    },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 80 },
      2: { cellWidth: 20, halign: 'right' },
      3: { cellWidth: 20, halign: 'right' },
      4: { cellWidth: 25, halign: 'right' }
    },
    margin: { left: marginLeft }
  });

  currentY = doc.lastAutoTable.finalY + 15;

  // =====================
  // ALERTES ET REMARQUES
  // =====================
  if (currentY < 220) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(60, 60, 60);
    doc.text('Alertes et recommandations', marginLeft, currentY);

    currentY += 10;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const alertes = [];

    if (covMoy > 4.5) {
      alertes.push('⚠️ COV moyenne élevée : Surveiller le pH et réduire la charge si nécessaire.');
    }
    if (covMoy < 1.5 && covMoy > 0) {
      alertes.push('💡 COV moyenne faible : Le digesteur peut recevoir plus de matière.');
    }
    if (tshMoy < 25 && tshMoy > 0) {
      alertes.push('⏱️ TSH court : Risque de lessivage des bactéries.');
    }

    if (alertes.length === 0) {
      alertes.push('✅ Aucune alerte - Fonctionnement optimal cette semaine.');
    }

    alertes.forEach((alerte, index) => {
      doc.text(alerte, marginLeft, currentY + (index * 6));
    });
  }

  // =====================
  // PIED DE PAGE
  // =====================
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Généré par Metha-Smart le ${formatDate(new Date(), 'long')} - Page ${i}/${pageCount}`,
      marginLeft,
      285
    );
  }

  // Sauvegarde
  const fileName = `rapport_semaine_${semaine.numero}_${new Date().getFullYear()}.pdf`;
  doc.save(fileName);

  return fileName;
}

/**
 * Génère un rapport PDF de ration journalière
 */
export function genererRapportRationPDF(ration, indicateurs, config) {
  const doc = new jsPDF();
  const marginLeft = 14;
  let currentY = 20;

  // En-tête
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(34, 197, 94);
  doc.text('METHA-SMART', marginLeft, currentY);

  currentY += 8;
  doc.setFontSize(14);
  doc.setTextColor(60, 60, 60);
  doc.text('Fiche de ration journalière', marginLeft, currentY);

  currentY += 8;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Date : ${formatDate(new Date(), 'long')}`, marginLeft, currentY);

  if (config?.nom_installation) {
    currentY += 5;
    doc.text(`Installation : ${config.nom_installation}`, marginLeft, currentY);
  }

  // Ligne de séparation
  currentY += 8;
  doc.setDrawColor(200, 200, 200);
  doc.line(marginLeft, currentY, 196, currentY);

  // Indicateurs
  currentY += 12;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Indicateurs de la ration', marginLeft, currentY);

  currentY += 8;

  const indicateursData = [
    ['Charge Organique Volumique (COV)', formatWithUnit(indicateurs.cov, 'kg/m³/j', 2), getCOVStatus(indicateurs.cov)],
    ['Temps de Séjour Hydraulique (TSH)', formatWithUnit(indicateurs.tsh, 'jours', 1), getTSHStatus(indicateurs.tsh)],
    ['Score de sédimentation', `${indicateurs.score_sedimentation}/5`, getSedStatus(indicateurs.score_sedimentation)],
    ['Production CH₄ estimée', formatWithUnit(indicateurs.production_ch4_nm3_j, 'Nm³/j', 0), '-'],
    ['Production biogaz estimée', formatWithUnit(indicateurs.production_biogaz_nm3_h, 'Nm³/h', 1), '-'],
    ['Tonnage total', formatWithUnit(indicateurs.total_tonnage, 't', 1), '-']
  ];

  doc.autoTable({
    startY: currentY,
    head: [['Indicateur', 'Valeur', 'Statut']],
    body: indicateursData,
    theme: 'grid',
    headStyles: {
      fillColor: [34, 197, 94],
      textColor: [255, 255, 255]
    },
    styles: { fontSize: 10 },
    margin: { left: marginLeft }
  });

  currentY = doc.lastAutoTable.finalY + 15;

  // Détail des intrants
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Composition de la ration', marginLeft, currentY);

  currentY += 8;

  const intrantsData = indicateurs.details_intrants.map(d => [
    d.intrant_nom,
    formatNumber(d.tonnage, 1) + ' t',
    formatNumber(d.ms_kg, 0) + ' kg',
    formatNumber(d.mo_kg, 0) + ' kg',
    formatNumber(d.ch4_nm3, 0) + ' Nm³',
    d.contribution_pourcentage + '%'
  ]);

  doc.autoTable({
    startY: currentY,
    head: [['Intrant', 'Tonnage', 'MS', 'MO', 'CH₄', 'Contrib.']],
    body: intrantsData,
    theme: 'striped',
    headStyles: {
      fillColor: [34, 197, 94],
      textColor: [255, 255, 255]
    },
    styles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 50 },
      5: { halign: 'center' }
    },
    margin: { left: marginLeft }
  });

  // Pied de page
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(
    `Généré par Metha-Smart le ${formatDate(new Date(), 'long')}`,
    marginLeft,
    285
  );

  const fileName = `ration_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);

  return fileName;
}

// Fonctions utilitaires pour les statuts
function getCOVStatus(cov) {
  if (cov === 0) return '-';
  if (cov < 1.5) return '⚡ Sous-charge';
  if (cov <= 4.5) return '✅ Optimal';
  return '⚠️ Surcharge';
}

function getTSHStatus(tsh) {
  if (tsh === 0 || tsh === Infinity) return '-';
  if (tsh < 25) return '⏱️ Court';
  if (tsh <= 60) return '✅ Optimal';
  return '📊 Long';
}

function getSedStatus(score) {
  if (score === 0) return '-';
  if (score <= 2) return '✅ Faible';
  if (score === 3) return '⚠️ Modéré';
  return '🚨 Élevé';
}
