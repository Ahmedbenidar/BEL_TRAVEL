import json, urllib.request

data = [
    {"jour": 1, "titre": "Arrivée au Caire", "description": "Accueil à l'aéroport du Caire. Transfert à l'hôtel. Balade sur la corniche du Nil en soirée.", "lieuDepart": "Aéroport du Caire", "lieuArrivee": "Le Caire"},
    {"jour": 2, "titre": "Pyramides de Gizeh et Sphinx", "description": "Visite des pyramides de Gizeh, du Sphinx et du temple de la vallée. Musée de la barque solaire.", "lieuDepart": "Le Caire", "lieuArrivee": "Gizeh"},
    {"jour": 3, "titre": "Musée du Caire et Vieux Caire", "description": "Musée des Antiquités égyptiennes (trésor de Toutankhamon). Quartier copte, église suspendue.", "lieuDepart": "Le Caire", "lieuArrivee": "Le Caire"},
    {"jour": 4, "titre": "Vol vers Louxor - Temple de Karnak", "description": "Vol intérieur vers Louxor. Visite du temple de Karnak, le plus grand complexe religieux d'Égypte.", "lieuDepart": "Le Caire", "lieuArrivee": "Louxor"},
    {"jour": 5, "titre": "Vallée des Rois et Temple d'Hatchepsout", "description": "Vallée des Rois (tombes des pharaons), temple d'Hatchepsout, Colosses de Memnon.", "lieuDepart": "Louxor", "lieuArrivee": "Louxor"},
    {"jour": 6, "titre": "Croisière sur le Nil - Temple d'Edfou", "description": "Embarquement sur la croisière 5★. Navigation vers Edfou. Visite du temple d'Horus.", "lieuDepart": "Louxor", "lieuArrivee": "Edfou"},
    {"jour": 7, "titre": "Temple de Kom Ombo", "description": "Navigation vers Kom Ombo. Temple double de Sobek et Haroëris. Navigation vers Assouan.", "lieuDepart": "Edfou", "lieuArrivee": "Assouan"},
    {"jour": 8, "titre": "Assouan - Haut Barrage et Philae", "description": "Haut Barrage d'Assouan, obélisque inachevé, temple de Philae sur l'île sacrée.", "lieuDepart": "Assouan", "lieuArrivee": "Assouan"},
    {"jour": 9, "titre": "Abou Simbel", "description": "Excursion matinale aux temples d'Abou Simbel (Ramsès II). Retour à Assouan. Souk.", "lieuDepart": "Assouan", "lieuArrivee": "Abou Simbel"},
    {"jour": 10, "titre": "Retour au Caire - Khan el-Khalili", "description": "Vol retour vers Le Caire. Visite du souk Khan el-Khalili, thé à la menthe au café Fishawi.", "lieuDepart": "Assouan", "lieuArrivee": "Le Caire"},
    {"jour": 11, "titre": "Jour de départ", "description": "Dernière matinée libre. Transfert à l'aéroport du Caire. Vol retour.", "lieuDepart": "Le Caire", "lieuArrivee": "Départ"},
]

body = json.dumps(data).encode()
req = urllib.request.Request(
    'http://localhost:8081/api/itineraires/batch/12',
    data=body, headers={'Content-Type': 'application/json'}, method='POST'
)
resp = urllib.request.urlopen(req)
print(f'Egypte OK: 11 jours - status {resp.status}')
