// Jeu de données démo (mode #demo / aperçu) — réduit, entièrement fictif, dates relatives à la semaine en cours
/* ═══════════════════════════════════════
   DEMO — JEU DE DONNÉES FICTIF
   Remplace le chargement de data/*.json et l'ancien seed() en mode démo.
   - 9 sites / 6 clients, 14 agents actifs (accueil, chantier, logistique, factotum, multisite, resp. opé), 2 tournées
   - Toutes les dates sont calculées à partir du lundi de la semaine en cours : la démo montre toujours
     une absence à couvrir, un remplacement, une fermeture, un créneau ajusté, etc.
   - Aucune donnée réelle (noms, téléphones, e-mails, clients inventés).
═══════════════════════════════════════ */
function demoLoad(){
  const mon=getMonday(new Date());
  // d(semaine, jour) → 'YYYY-MM-DD' ; jour 0 = lundi … 4 = vendredi
  const d=(w,j)=>_ymd(_addDays(mon,w*7+j));
  const T5=['Lun','Mar','Mer','Jeu','Ven'];
  const key=(jour,debut,fin)=>jour+'|'+debut+'-'+fin; // clé covIgnore (cf. couverture.js)

  /* ── Sites ── */
  const site=(id,nom,client,adresse,email,creneaux,extra)=>Object.assign({id,nom,adresse,groupe:'',client,contact:'',tel:'',email:email||'',notes:'',creneaux},extra||{});
  const sites=[
    site('s01','HORIZON ASSURANCES — SIÈGE','HORIZON ASSURANCES','12 quai des Armateurs, 33000 Bordeaux','accueil.horizon@exemple.fr',[{jours:T5,debut:'08:30',fin:'12:30'},{jours:T5,debut:'13:30',fin:'17:30'}]),
    site('s02','HORIZON ASSURANCES — ANNEXE','HORIZON ASSURANCES','4 rue des Tonneliers, 33000 Bordeaux','',[{jours:['Lun','Mer','Ven'],debut:'09:00',fin:'09:45'}],{notes:'Passage courrier',covIgnore:['Lun','Mer','Ven'].map(j=>key(j,'09:00','09:45'))}),
    site('s03','CAMPUS SAINT-LOUIS','CAMPUS SAINT-LOUIS','2 allée des Érables, 33800 Bordeaux','accueil.campus@exemple.fr',[{jours:T5,debut:'08:30',fin:'13:30'},{jours:T5,debut:'13:30',fin:'17:30'}],{notes:'Shifts matin 08h30-13h30 / après-midi 13h30-17h30'}),
    site('s04','DOMAINE DES CÈDRES','DOMAINE DES CÈDRES','Route des Vignes, 33250 Pauillac','chantier.cedres@exemple.fr',[{jours:T5,debut:'07:00',fin:'12:00'},{jours:T5,debut:'12:00',fin:'15:00'}],{notes:'Poste chantier (accueil non requis lun.–jeu.)',covIgnore:['Lun','Mar','Mer','Jeu'].flatMap(j=>[key(j,'07:00','12:00'),key(j,'12:00','15:00')])}),
    site('s05','AÉRO-PARC TERMINAL','AÉRO-PARC','Zone aéroportuaire, 33700 Mérignac','aeroparc@exemple.fr',[{jours:['Lun'],debut:'11:00',fin:'12:00'},{jours:['Mar'],debut:'11:00',fin:'13:00'},{jours:['Jeu'],debut:'14:00',fin:'16:00'}],{notes:'Lun cafétéria / Mar+Jeu servitude'}),
    site('s06','STUDIO LUMIÈRE','STUDIO LUMIÈRE','15 avenue des Quinconces, 33100 Bordeaux','studio@exemple.fr',[{jours:T5,debut:'08:30',fin:'15:30'}]),
    site('s07','MÉTROPOLE — HÔTEL DE VILLE','MÉTROPOLE DU LITTORAL','Place de la Mairie, Bordeaux','',[{jours:['Lun'],debut:'11:30',fin:'12:30'},{jours:['Jeu'],debut:'15:30',fin:'16:30'}],{covIgnore:[key('Lun','11:30','12:30'),key('Jeu','15:30','16:30')]}),
    site('s08','MÉTROPOLE — PÔLE TECHNIQUE','MÉTROPOLE DU LITTORAL','85 boulevard du Port, Bordeaux','',[{jours:['Mar'],debut:'10:00',fin:'11:00'},{jours:['Ven'],debut:'11:30',fin:'12:30'}],{covIgnore:[key('Mar','10:00','11:00'),key('Ven','11:30','12:30')]}),
    site('s09','MÉTROPOLE — MÉDIATHÈQUE','MÉTROPOLE DU LITTORAL','Rue des Archives, Bordeaux','',[{jours:['Mer'],debut:'12:00',fin:'13:00'},{jours:['Jeu'],debut:'09:15',fin:'10:15'}],{covIgnore:[key('Mer','12:00','13:00'),key('Jeu','09:15','10:15')]}),
  ];

  /* ── Agents (noms fictifs) ── */
  const ag=(n,nomFamille,prenom,types,o)=>{ const id='a'+String(n).padStart(2,'0'), mail=(prenom+'.'+nomFamille).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z.]/g,'')+'@exemple.fr';
    return Object.assign({id,nom:nomFamille+' '+prenom,nomFamille,prenom,tel:'06 00 00 00 '+String(n).padStart(2,'0'),telPro:'06 00 00 00 '+String(n).padStart(2,'0'),telPerso:'',email:mail,emailPro:mail,emailPerso:'',notes:'',type:types[0],types,remplacant:types.includes('multisite'),respOpe:false,inactif:false,competences:[]},o||{}); };
  const agents=[
    ag(1,'MARCHAND','Inès',['concierge'],{respOpe:true,notes:'Responsable opé — secteur centre',competences:['s01','s03','s06']}),
    ag(2,'LEFÈVRE','Sacha',['concierge'],{respOpe:true,notes:'Responsable opé — secteur littoral',competences:['s04','s05']}),
    ag(3,'BERNARD','Camille',['accueil'],{notes:'Accueil Horizon — matin',contratHebdo:20}),
    ag(4,'PETIT','Lucas',['accueil'],{notes:'Accueil Horizon — après-midi',contratHebdo:20}),
    ag(5,'ROUX','Manon',['accueil'],{notes:'Campus Saint-Louis — matin (semaines impaires)',contratHebdo:25}),
    ag(6,'FOURNIER','Hugo',['accueil'],{notes:'Campus Saint-Louis — matin (semaines paires)',contratHebdo:25}),
    ag(7,'GIRARD','Lina',['accueil'],{notes:'Campus Saint-Louis — après-midi',contratHebdo:20}),
    ag(8,'MOREAU','Nathan',['accueil'],{notes:'Studio Lumière',contratHebdo:30}),
    ag(9,'LAMBERT','Pierre',['chantier'],{notes:'Chantier Domaine des Cèdres',contratHebdo:35}),
    ag(10,'GARCIA','Léa',['logistique'],{notes:'Tournée Métropole',contratHebdo:20}),
    ag(11,'ROBIN','Malik',['logistique'],{notes:'Tournée Horizon · Aéro-Parc',contratHebdo:18}),
    ag(12,'CLÉMENT','Yasmine',['multisite'],{notes:'Remplaçante multi-sites',competences:['s01','s03','s06','s05']}),
    ag(13,'FAURE','Adrien',['multisite'],{notes:'Remplaçant multi-sites',competences:['s03','s04','s06']}),
    ag(14,'MERCIER','Julien',['factotum'],{notes:'Factotum — interventions polyvalentes',contratFin:d(3,4),contratHebdo:7}),
    ag(15,'DURAND','Alix',['accueil'],{notes:'Ancien agent (archivé)',inactif:true}),
  ];

  /* ── Affectations récurrentes ── */
  const af=(id,agentId,siteId,jours,debut,fin,o)=>Object.assign({id,agentId,siteId,jours,debut,fin,semaine:'toutes',notes:''},o||{});
  const affec=[
    af('af01','a03','s01',T5,'08:30','12:30'),
    af('af02','a04','s01',T5,'13:30','17:30'),
    af('af03','a05','s03',T5,'08:30','13:30',{semaine:'A',notes:'Semaine impaire'}),
    af('af04','a06','s03',T5,'08:30','13:30',{semaine:'B',notes:'Semaine paire'}),
    af('af05','a07','s03',T5,'13:30','17:30'),
    af('af06','a08','s06',T5,'08:30','15:30',{pause:60}),
    af('af07','a14','s04',['Ven'],'07:00','12:00',{notes:'Intervention polyvalente (hors accueil)'}),
    af('af08','a09','s04',['Lun','Mar','Mer','Jeu'],'07:00','15:00',{pause:30}),
    // Tournée Métropole (passages — ne comptent pas comme accueil)
    af('af09','a10','s07',['Lun'],'11:30','12:30',{nature:'passage'}),
    af('af10','a10','s08',['Mar'],'10:00','11:00',{nature:'passage'}),
    af('af11','a10','s09',['Mer'],'12:00','13:00',{nature:'passage'}),
    af('af12','a10','s09',['Jeu'],'09:15','10:15',{nature:'passage'}),
    af('af13','a10','s07',['Jeu'],'15:30','16:30',{nature:'passage'}),
    af('af14','a10','s08',['Ven'],'11:30','12:30',{nature:'passage'}),
    // Tournée Horizon · Aéro-Parc : passages annexe + permanences volantes à l'aéroparc (comptent dans la couverture)
    af('af15','a11','s02',['Lun','Mer','Ven'],'09:00','09:45',{nature:'passage'}),
    af('af16','a11','s05',['Lun'],'11:00','12:00',{nature:'permanence'}),
    af('af17','a11','s05',['Mar'],'11:00','13:00',{nature:'permanence'}),
    af('af18','a11','s05',['Jeu'],'14:00','16:00',{nature:'permanence'}),
  ];

  /* ── Absences / remplacements ──
     Clés de bloc : afId@date  (cf. _blockKey) */
  const bk=(afId,w,j)=>afId+'@'+d(w,j);
  const ab=(id,agentId,debut,fin,motif,needs,o)=>Object.assign({id,agentId,dateDebut:debut,dateFin:fin,motif,needsReplacement:needs,remplacantId:null,remplacants:{},notes:''},o||{});
  const absences=[
    // Semaine en cours : Camille absente mer.–jeu., deux remplaçants différents (par jour)
    ab('ab01','a03',d(0,2),d(0,3),'absence',true,{remplacants:{[bk('af01',0,2)]:'a12',[bk('af01',0,3)]:'a13'}}),
    // Lucas absent jeudi, SANS remplaçant → bandeau « absent sans remplaçant »
    ab('ab02','a04',d(0,3),d(0,3),'absence',true),
    // Nathan en formation mercredi, remplacé par Adrien
    ab('ab03','a08',d(0,2),d(0,2),'formation',true,{remplacants:{[bk('af06',0,2)]:'a13'}}),
    // Semaine prochaine : Lina absente mar.–jeu., mercredi déclaré sans remplacement, mar. et jeu. couverts
    ab('ab04','a07',d(1,1),d(1,3),'absence',true,{joursSansRemplacement:[d(1,2)],remplacants:{[bk('af05',1,1)]:'a12',[bk('af05',1,3)]:'a12'}}),
    // Semaine dernière : Pierre absent lun.–mar., couvert par Adrien (historique)
    ab('ab05','a09',d(-1,0),d(-1,1),'absence',true,{remplacants:{[bk('af08',-1,0)]:'a13',[bk('af08',-1,1)]:'a13'}}),
  ];
  const rp=(id,absent,rempl,siteId,afId,w,j)=>({id,agentAbsentId:absent,remplacantId:rempl,siteId,afId:bk(afId,w,j),date:d(w,j),notes:'',statut:'confirme',createdAt:d(w,j)+'T08:00:00.000Z'});
  const rempl=[
    rp('rp01','a03','a12','s01','af01',0,2), rp('rp02','a03','a13','s01','af01',0,3),
    rp('rp07','a08','a13','s06','af06',0,2), rp('rp03','a07','a12','s03','af05',1,1), rp('rp04','a07','a12','s03','af05',1,3),
    rp('rp05','a09','a13','s04','af08',-1,0), rp('rp06','a09','a13','s04','af08',-1,1),
  ];

  /* ── Exceptions ponctuelles / fermeture / événements / pointage / tournées ── */
  const except=[
    {id:'ex01',agentId:'a11',dateStr:d(0,2),type:'mod',affecId:'af15',siteId:'s02',debut:'09:30',fin:'10:15',notes:'Décalé à la demande du client',createdAt:d(0,0)+'T09:00:00.000Z'},
    {id:'ex02',agentId:'a12',dateStr:d(0,1),type:'add',siteId:'s06',debut:'09:00',fin:'12:00',notes:'Renfort inventaire',createdAt:d(0,0)+'T09:05:00.000Z'},
  ];
  const fermetures=[{id:'fe01',siteId:'s09',dateDebut:d(0,3),dateFin:d(0,3),motif:'Fermeture exceptionnelle',notes:'Travaux de peinture'}];
  const evenements=[
    {id:'ev01',titre:'Révision véhicule de tournée',date:d(0,4),debut:'14:00',fin:'16:00',agentId:'a10',lieu:'Garage du Port',notes:'',categorie:'vehicule'},
    {id:'ev02',titre:"Réunion d'équipe",date:d(0,3),debut:'17:30',fin:'18:30',agentId:'',lieu:'Agence centre',notes:'Point hebdo responsables et agents',categorie:'reunion'},
    {id:'ev03',titre:'Visite médicale',date:d(1,2),debut:'10:00',fin:'11:00',agentId:'a09',lieu:'',notes:'',categorie:'medical'},
    {id:'ev04',titre:'Formation accueil client',date:d(0,2),debut:'',fin:'',agentId:'a08',lieu:'Salle de formation',notes:'',categorie:'formation'},
  ];
  const pointage=[
    {id:'pt01',type:'retard',agentId:'a04',siteId:'s01',date:d(-1,1),duree:15,notes:'Transports en commun',createdAt:d(-1,1)+'T09:00:00.000Z'},
    {id:'pt02',type:'hsup',agentId:'a09',siteId:'s04',date:d(-1,3),duree:90,notes:'Livraison tardive',createdAt:d(-1,3)+'T17:00:00.000Z'},
    {id:'pt03',type:'retard',agentId:'a07',siteId:'s03',date:d(0,0),duree:20,notes:'',createdAt:d(0,0)+'T14:00:00.000Z'},
    {id:'pt04',type:'hsup',agentId:'a14',siteId:'s06',date:d(-2,4),duree:60,notes:'Montage de mobilier',createdAt:d(-2,4)+'T16:30:00.000Z'},
  ];
  const tournees=[
    {id:'t01',nom:'Tournée Métropole',agentId:'a10',siteIds:['s07','s08','s09'],notes:'Courrier et fournitures'},
    {id:'t02',nom:'Tournée Horizon · Aéro-Parc',agentId:'a11',siteIds:['s02','s05'],notes:''},
  ];

  Object.assign(_cache,{sites,agents,affec,absences,rempl,pointage,tournees,except,fermetures,evenements,permut:[]});
}
