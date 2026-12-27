import json, urllib.request

ALL = {
    17: [  # Bangkok - Thailande 9j
        (1, 'Arrivée à Bangkok', 'Accueil à Suvarnabhumi. Transfert à l\'hôtel. Balade nocturne à Khao San Road.', 'Bangkok', 'Bangkok'),
        (2, 'Temples de Bangkok', 'Wat Pho (Bouddha couché), Grand Palais, Wat Arun au coucher du soleil.', 'Bangkok', 'Bangkok'),
        (3, 'Marchés flottants', 'Marché flottant de Damnoen Saduak. Marché du train de Mae Klong.', 'Bangkok', 'Bangkok'),
        (4, 'Vol vers Phuket', 'Vol intérieur. Transfert à l\'hôtel. Détente sur la plage de Kata.', 'Bangkok', 'Phuket'),
        (5, 'Phi Phi Islands', 'Excursion en bateau aux îles Phi Phi. Snorkeling à Maya Bay. Déjeuner buffet.', 'Phuket', 'Phi Phi'),
        (6, 'Plages et Détente', 'Plage de Patong, massage thaïlandais, coucher de soleil à Promthep Cape.', 'Phuket', 'Phuket'),
        (7, 'James Bond Island', 'Excursion dans la baie de Phang Nga. Île de James Bond, village flottant.', 'Phuket', 'Phang Nga'),
        (8, 'Journée libre à Phuket', 'Shopping, plage, ou excursion optionnelle au Big Buddha.', 'Phuket', 'Phuket'),
        (9, 'Jour de départ', 'Transfert à l\'aéroport de Phuket. Vol retour.', 'Phuket', 'Départ'),
    ],
    18: [  # Vietnam 12j
        (1, 'Arrivée à Hanoï', 'Accueil à l\'aéroport. Transfert à l\'hôtel dans le vieux quartier.', 'Hanoï', 'Hanoï'),
        (2, 'Hanoï - Ville et Culture', 'Mausolée d\'Ho Chi Minh, temple de la Littérature, lac Hoan Kiem.', 'Hanoï', 'Hanoï'),
        (3, 'Baie d\'Halong', 'Départ pour la baie d\'Halong. Croisière, kayak, baignade. Nuit sur la jonque.', 'Hanoï', 'Baie d\'Halong'),
        (4, 'Baie d\'Halong - Retour', 'Lever de soleil sur la baie. Brunch. Retour à Hanoï. Vol vers Hué.', 'Baie d\'Halong', 'Hué'),
        (5, 'Hué Impériale', 'Cité impériale, tombeaux royaux, pagode Thien Mu. Croisière sur la rivière des Parfums.', 'Hué', 'Hué'),
        (6, 'Route vers Hoi An', 'Col des Nuages en bus privé. Arrivée à Hoi An. Balade dans la vieille ville aux lanternes.', 'Hué', 'Hoi An'),
        (7, 'Hoi An - Ateliers', 'Cours de cuisine vietnamienne. Balade à vélo dans les rizières. Plage de An Bang.', 'Hoi An', 'Hoi An'),
        (8, 'Vol vers Saïgon', 'Vol intérieur. Visite du marché Ben Thanh, rue Bui Vien.', 'Hoi An', 'Saïgon'),
        (9, 'Tunnels de Cu Chi', 'Excursion aux tunnels de Cu Chi. Musée de la guerre. Quartier chinois de Cho Lon.', 'Saïgon', 'Saïgon'),
        (10, 'Delta du Mékong', 'Excursion à My Tho. Balade en barque dans les canaux. Dégustation de fruits tropicaux.', 'Saïgon', 'Delta du Mékong'),
        (11, 'Dernier jour à Saïgon', 'Visite de la poste centrale, cathédrale Notre-Dame. Shopping.', 'Saïgon', 'Saïgon'),
        (12, 'Jour de départ', 'Transfert à l\'aéroport Tan Son Nhat. Vol retour.', 'Saïgon', 'Départ'),
    ],
    19: [  # Istanbul 8j
        (1, 'Arrivée à Istanbul', 'Accueil à l\'aéroport. Transfert à l\'hôtel à Sultanahmet.', 'Istanbul', 'Istanbul'),
        (2, 'Istanbul Byzantine', 'Sainte-Sophie, Mosquée Bleue, Hippodrome, Citerne Basilique.', 'Istanbul', 'Istanbul'),
        (3, 'Istanbul Ottomane', 'Palais de Topkapi, quartier de Balat, marché aux épices égyptien.', 'Istanbul', 'Istanbul'),
        (4, 'Bosphore et Asie', 'Croisière sur le Bosphore. Quartier de Kadiköy côté asiatique. Tour de Galata.', 'Istanbul', 'Istanbul'),
        (5, 'Vol vers la Cappadoce', 'Vol intérieur. Visite de la vallée de Göreme. Musée en plein air.', 'Istanbul', 'Cappadoce'),
        (6, 'Montgolfières et Vallées', 'Vol en montgolfière au lever du soleil. Vallée de l\'Amour, Uçhisar.', 'Cappadoce', 'Cappadoce'),
        (7, 'Cappadoce Souterraine', 'Cité souterraine de Derinkuyu. Vallée d\'Ihlara. Poterie à Avanos.', 'Cappadoce', 'Cappadoce'),
        (8, 'Jour de départ', 'Vol retour vers Istanbul. Correspondance internationale.', 'Cappadoce', 'Départ'),
    ],
    21: [  # Rome 7j
        (1, 'Arrivée à Rome', 'Accueil à Fiumicino. Transfert à l\'hôtel. Balade nocturne Piazza Navona.', 'Rome', 'Rome'),
        (2, 'Rome Antique', 'Colisée, Forum Romain, Palatin. Déjeuner dans le Trastevere.', 'Rome', 'Rome'),
        (3, 'Vatican', 'Musées du Vatican, Chapelle Sixtine, Basilique Saint-Pierre. Place Saint-Pierre.', 'Rome', 'Vatican'),
        (4, 'Côte Amalfitaine', 'Départ pour la côte amalfitaine. Positano, Amalfi. Vue sur la Méditerranée.', 'Rome', 'Positano'),
        (5, 'Pompéi', 'Visite guidée des ruines de Pompéi. Montée au Vésuve (optionnel). Retour à Sorrente.', 'Positano', 'Pompéi'),
        (6, 'Capri', 'Excursion en bateau à Capri. Grotte Bleue, jardin d\'Auguste, funiculaire.', 'Sorrente', 'Capri'),
        (7, 'Jour de départ', 'Retour à Rome. Transfert à l\'aéroport.', 'Rome', 'Départ'),
    ],
}

for sejour_id, items in ALL.items():
    data = [{'jour': j, 'titre': t, 'description': d, 'lieuDepart': ld, 'lieuArrivee': la} for j, t, d, ld, la in items]
    body = json.dumps(data).encode()
    req = urllib.request.Request(
        f'http://localhost:8081/api/itineraires/batch/{sejour_id}',
        data=body, headers={'Content-Type': 'application/json'}, method='POST'
    )
    resp = urllib.request.urlopen(req)
    print(f'OK: voyage {sejour_id} ({len(items)} jours)')
print('Done!')
