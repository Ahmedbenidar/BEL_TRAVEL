import json, urllib.request

ALL = {
    13: [  # Tanzanie 10j
        (1, 'Arrivée à Arusha', 'Accueil à l\'aéroport du Kilimandjaro. Transfert à l\'hôtel. Briefing safari.', 'Kilimandjaro', 'Arusha'),
        (2, 'Parc National du Tarangire', 'Safari dans le parc aux baobabs géants et éléphants. Pique-nique dans la savane.', 'Arusha', 'Tarangire'),
        (3, 'Cratère du Ngorongoro', 'Descente dans le plus grand cratère intact du monde. Lions, rhinocéros, hippopotames.', 'Tarangire', 'Ngorongoro'),
        (4, 'Route vers le Serengeti', 'Traversée des plaines infinies. Arrêt au site archéologique d\'Olduvai.', 'Ngorongoro', 'Serengeti'),
        (5, 'Safari au Serengeti Central', 'Journée complète de safari. Observation des Big Five et de la grande migration.', 'Serengeti', 'Serengeti'),
        (6, 'Serengeti Nord et Rivière Mara', 'Observation des traversées de rivières par les gnous et zèbres.', 'Serengeti', 'Serengeti'),
        (7, 'Vol vers Zanzibar', 'Vol intérieur vers l\'île aux épices. Installation à l\'hôtel en bord de plage.', 'Serengeti', 'Zanzibar'),
        (8, 'Stone Town et Épices', 'Visite guidée de la vieille ville classée UNESCO. Tour des plantations d\'épices.', 'Zanzibar', 'Zanzibar'),
        (9, 'Plage et Snorkeling', 'Journée détente sur les plages de Nungwi. Snorkeling dans le lagon turquoise.', 'Zanzibar', 'Zanzibar'),
        (10, 'Jour de départ', 'Matinée libre. Transfert à l\'aéroport pour le vol retour.', 'Zanzibar', 'Départ'),
    ],
    14: [  # Le Cap 9j
        (1, 'Arrivée au Cap', 'Accueil à l\'aéroport. Transfert à l\'hôtel avec vue sur Table Mountain.', 'Aéroport', 'Le Cap'),
        (2, 'Table Mountain et Waterfront', 'Téléphérique au sommet de Table Mountain. Balade au V&A Waterfront.', 'Le Cap', 'Le Cap'),
        (3, 'Péninsule du Cap', 'Route panoramique au Cap de Bonne-Espérance. Colonie de manchots à Boulders Beach.', 'Le Cap', 'Péninsule'),
        (4, 'Route des Vins', 'Dégustation dans les vignobles de Stellenbosch et Franschhoek.', 'Le Cap', 'Stellenbosch'),
        (5, 'Vol vers le Parc Kruger', 'Vol intérieur. Transfert au lodge de safari. Safari d\'après-midi.', 'Le Cap', 'Parc Kruger'),
        (6, 'Safari au Parc Kruger', 'Journée complète de safari. Big Five dans leur habitat naturel.', 'Parc Kruger', 'Parc Kruger'),
        (7, 'Panorama Route', 'Blyde River Canyon, Gods Window, Bourkes Luck Potholes.', 'Parc Kruger', 'Panorama Route'),
        (8, 'Retour au Cap', 'Vol retour. Dernière soirée au restaurant sur le front de mer.', 'Panorama Route', 'Le Cap'),
        (9, 'Départ', 'Transfert à l\'aéroport. Vol retour.', 'Le Cap', 'Départ'),
    ],
    15: [  # Bali 10j
        (1, 'Arrivée à Bali', 'Accueil à l\'aéroport de Denpasar. Transfert à l\'hôtel à Ubud.', 'Denpasar', 'Ubud'),
        (2, 'Temples et Rizières', 'Visite du temple Tirta Empul et des rizières en terrasses de Tegallalang.', 'Ubud', 'Ubud'),
        (3, 'Mont Batur', 'Randonnée au lever du soleil sur le volcan Batur. Sources chaudes naturelles.', 'Ubud', 'Kintamani'),
        (4, 'Vol vers Kuala Lumpur', 'Transfert à l\'aéroport. Vol vers Kuala Lumpur. Tour nocturne des Petronas Towers.', 'Bali', 'Kuala Lumpur'),
        (5, 'Kuala Lumpur City Tour', 'Petronas Towers, Batu Caves, Merdeka Square, marché central.', 'Kuala Lumpur', 'Kuala Lumpur'),
        (6, 'Shopping et Gastronomie', 'Bukit Bintang, Pavillon KL. Street food à Jalan Alor.', 'Kuala Lumpur', 'Kuala Lumpur'),
        (7, 'Retour à Bali - Seminyak', 'Vol retour vers Bali. Installation à l\'hôtel à Seminyak.', 'Kuala Lumpur', 'Seminyak'),
        (8, 'Plages et Temples', 'Temple Uluwatu au coucher du soleil. Danse Kecak. Plage de Padang Padang.', 'Seminyak', 'Uluwatu'),
        (9, 'Snorkeling et Détente', 'Excursion snorkeling à Nusa Penida. Raies manta et coraux.', 'Seminyak', 'Nusa Penida'),
        (10, 'Jour de départ', 'Matinée libre. Transfert à l\'aéroport.', 'Seminyak', 'Départ'),
    ],
    16: [  # Tokyo 12j
        (1, 'Arrivée à Tokyo', 'Accueil à Narita. Transfert à l\'hôtel à Shinjuku. Balade nocturne.', 'Tokyo', 'Tokyo'),
        (2, 'Tokyo Moderne', 'Shibuya Crossing, Harajuku, Meiji Jingu. Vue depuis le Tokyo Metropolitan Building.', 'Tokyo', 'Tokyo'),
        (3, 'Tokyo Traditionnel', 'Temple Senso-ji à Asakusa, jardin Hamarikyu, croisière sur la Sumida.', 'Tokyo', 'Tokyo'),
        (4, 'Akihabara et Odaiba', 'Quartier électronique, arcades, teamLab Borderless, Rainbow Bridge.', 'Tokyo', 'Tokyo'),
        (5, 'Excursion au Mont Fuji', 'Train vers Kawaguchiko. Vue sur le Mont Fuji, lac, téléphérique.', 'Tokyo', 'Kawaguchiko'),
        (6, 'Shinkansen vers Kyoto', 'Train à grande vitesse. Temple Kinkaku-ji, quartier de Gion.', 'Tokyo', 'Kyoto'),
        (7, 'Kyoto - Fushimi Inari', 'Les 10 000 torii vermillon. Temple Sanjusangendo, musée du manga.', 'Kyoto', 'Kyoto'),
        (8, 'Arashiyama', 'Forêt de bambous, temple Tenryu-ji, pont Togetsukyo, singes d\'Iwatayama.', 'Kyoto', 'Kyoto'),
        (9, 'Nara Day Trip', 'Parc aux daims, temple Todai-ji (Grand Bouddha), Kasuga Taisha.', 'Kyoto', 'Nara'),
        (10, 'Osaka', 'Château d\'Osaka, Dotonbori, street food (takoyaki, okonomiyaki).', 'Kyoto', 'Osaka'),
        (11, 'Retour à Tokyo', 'Shinkansen retour. Shopping à Ginza, dîner d\'adieu dans un izakaya.', 'Osaka', 'Tokyo'),
        (12, 'Jour de départ', 'Transfert à Narita. Vol retour.', 'Tokyo', 'Départ'),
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
