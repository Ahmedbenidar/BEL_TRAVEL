import json, urllib.request

ALL = {
    22: [  # Barcelone 5j
        (1, 'Arrivée à Barcelone', 'Accueil à El Prat. Transfert à l\'hôtel. Balade sur les Ramblas.', 'Barcelone', 'Barcelone'),
        (2, 'Gaudi et Modernisme', 'Sagrada Familia, Parc Güell, Casa Batlló. Dîner de tapas dans le Born.', 'Barcelone', 'Barcelone'),
        (3, 'Costa Brava', 'Excursion aux criques de la Costa Brava. Tossa de Mar, plage, baignade.', 'Barcelone', 'Costa Brava'),
        (4, 'Vieux Barcelone', 'Quartier Gothique, cathédrale, marché de la Boqueria. Plage de Barceloneta.', 'Barcelone', 'Barcelone'),
        (5, 'Jour de départ', 'Dernière matinée libre. Transfert à l\'aéroport.', 'Barcelone', 'Départ'),
    ],
    23: [  # Londres 4j
        (1, 'Arrivée à Londres', 'Accueil à Heathrow. Transfert à l\'hôtel. Balade le long de la Tamise.', 'Londres', 'Londres'),
        (2, 'Londres Royal', 'Buckingham Palace (relève de la garde), Big Ben, Westminster Abbey, London Eye.', 'Londres', 'Londres'),
        (3, 'Culture et Shopping', 'British Museum, Covent Garden, Oxford Street, Piccadilly Circus.', 'Londres', 'Londres'),
        (4, 'Départ', 'Tower Bridge, Tower of London. Transfert à l\'aéroport.', 'Londres', 'Départ'),
    ],
    24: [  # New York 6j
        (1, 'Arrivée à New York', 'Accueil à JFK. Transfert à l\'hôtel à Manhattan. Times Square by night.', 'New York', 'New York'),
        (2, 'Lower Manhattan', 'Statue de la Liberté, Ellis Island, Wall Street, One World Trade Center.', 'New York', 'New York'),
        (3, 'Central Park et Musées', 'Central Park, Metropolitan Museum of Art, 5th Avenue, Rockefeller Center.', 'New York', 'New York'),
        (4, 'Brooklyn et Soho', 'Pont de Brooklyn, DUMBO, Soho, Greenwich Village, Washington Square.', 'New York', 'New York'),
        (5, 'Broadway et High Line', 'High Line, Chelsea Market, spectacle de Broadway le soir.', 'New York', 'New York'),
        (6, 'Jour de départ', 'Dernière matinée. Transfert à l\'aéroport JFK.', 'New York', 'Départ'),
    ],
    25: [  # Rio 10j
        (1, 'Arrivée à Rio', 'Accueil à Galeão. Transfert à l\'hôtel à Copacabana.', 'Rio de Janeiro', 'Rio'),
        (2, 'Christ et Pain de Sucre', 'Corcovado (Christ Rédempteur), Tijuca, Pain de Sucre au coucher du soleil.', 'Rio', 'Rio'),
        (3, 'Copacabana et Ipanema', 'Plages, Fort de Copacabana, coucher de soleil à Arpoador, caipirinha.', 'Rio', 'Rio'),
        (4, 'Santa Teresa', 'Quartier bohème, Escalier Selarón, street art, samba à Lapa.', 'Rio', 'Rio'),
        (5, 'Vol vers Manaus', 'Vol vers l\'Amazonie. Installation au lodge de selva.', 'Rio', 'Manaus'),
        (6, 'Amazonie - Jour 1', 'Randonnée dans la forêt amazonienne. Observation de la faune et flore.', 'Manaus', 'Amazonie'),
        (7, 'Rencontre des Eaux', 'Phénomène de la rencontre du Rio Negro et Solimões. Pêche aux piranhas.', 'Amazonie', 'Amazonie'),
        (8, 'Communauté indigène', 'Visite d\'une communauté riveraine. Nuit dans la jungle.', 'Amazonie', 'Amazonie'),
        (9, 'Retour à Rio', 'Vol retour vers Rio. Dîner dans une churrascaria.', 'Manaus', 'Rio'),
        (10, 'Jour de départ', 'Transfert à l\'aéroport. Vol retour.', 'Rio', 'Départ'),
    ],
    26: [  # Cancun 8j
        (1, 'Arrivée à Cancún', 'Accueil à l\'aéroport. Transfert à l\'hôtel resort sur la plage.', 'Cancún', 'Cancún'),
        (2, 'Plages et Détente', 'Plage de Cancún, lagon Nichupté, jet ski ou plongée.', 'Cancún', 'Cancún'),
        (3, 'Chichén Itzá', 'Excursion à la pyramide maya de Chichén Itzá. Cénote sacré de Ik Kil.', 'Cancún', 'Chichén Itzá'),
        (4, 'Isla Mujeres', 'Excursion en catamaran à Isla Mujeres. Snorkeling, plage paradisiaque.', 'Cancún', 'Isla Mujeres'),
        (5, 'Tulum et Cénotes', 'Ruines mayas de Tulum face à la mer. Baignade dans les cénotes sacrés.', 'Cancún', 'Tulum'),
        (6, 'Xcaret Eco-Park', 'Journée au parc Xcaret. Rivière souterraine, faune, spectacle maya.', 'Cancún', 'Xcaret'),
        (7, 'Coba et Plage', 'Pyramide de Coba, jungle, lagon. Dernière soirée à Playa del Carmen.', 'Cancún', 'Coba'),
        (8, 'Jour de départ', 'Transfert à l\'aéroport. Vol retour.', 'Cancún', 'Départ'),
    ],
    27: [  # Dubai 5j
        (1, 'Arrivée à Dubaï', 'Accueil à DXB. Transfert à l\'hôtel 5 étoiles. Dubai Marina by night.', 'Dubaï', 'Dubaï'),
        (2, 'Burj Khalifa et Mall', 'Burj Khalifa (124e étage), Dubai Mall, fontaine de Dubaï, Souk Al Bahar.', 'Dubaï', 'Dubaï'),
        (3, 'Safari dans le Désert', 'Dunes en 4x4, sandboard, coucher de soleil, dîner sous les étoiles.', 'Dubaï', 'Désert'),
        (4, 'Vieux Dubaï et Marina', 'Dubai Creek, souks de l\'or et épices, croisière en boutre, Marina Walk.', 'Dubaï', 'Dubaï'),
        (5, 'Jour de départ', 'Matinée à la plage de JBR. Transfert à l\'aéroport.', 'Dubaï', 'Départ'),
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
