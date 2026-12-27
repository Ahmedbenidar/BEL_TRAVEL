import json, urllib.request

# Reliable free-to-use panorama/landscape images
PANORAMAS = {
    12: "https://images.unsplash.com/photo-1539768942893-d7f22b7db1bc?w=1920&q=80",  # Egypt Pyramids
    13: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1920&q=80",  # Tanzania Serengeti
    14: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=1920&q=80",  # Cape Town
    15: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1920&q=80",  # Bali
    16: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1920&q=80",  # Tokyo
    17: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=1920&q=80",  # Bangkok
    18: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1920&q=80",  # Vietnam Ha Long Bay
    19: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1920&q=80",  # Istanbul
    20: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1920&q=80",  # Paris
    21: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1920&q=80",  # Rome
    22: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=1920&q=80",  # Barcelona
    23: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1920&q=80",  # London
    24: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1920&q=80",  # New York
    25: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=1920&q=80",  # Rio
    26: "https://images.unsplash.com/photo-1571449198111-7ed1a7a497ff?w=1920&q=80",  # Cancun
    27: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1920&q=80",  # Dubai
}

for sejour_id, url in PANORAMAS.items():
    try:
        req = urllib.request.Request(f'http://localhost:8081/api/sejours/{sejour_id}')
        resp = urllib.request.urlopen(req)
        sejour = json.loads(resp.read())
        
        body = json.dumps({
            'titre': sejour.get('titre', ''),
            'description': sejour.get('description', ''),
            'destination': sejour.get('destination', ''),
            'prixBase': sejour.get('prixBase', 0),
            'dateDebut': sejour.get('dateDebut'),
            'dateFin': sejour.get('dateFin'),
            'nbJours': sejour.get('nbJours', 1),
            'nbMinParticipants': sejour.get('nbMinParticipants', 1),
            'nbMaxParticipants': sejour.get('nbMaxParticipants', 20),
            'categorie': sejour.get('categorie', 'Circuit'),
            'active': sejour.get('active', True),
            'saison': sejour.get('saison', 'BASSE'),
            'panoramaUrl': url
        }).encode()
        
        update_req = urllib.request.Request(
            f'http://localhost:8081/api/sejours/{sejour_id}',
            data=body, headers={'Content-Type': 'application/json'}, method='PUT'
        )
        urllib.request.urlopen(update_req)
        print(f'OK: {sejour_id} {sejour.get("destination")}')
    except Exception as e:
        print(f'ERR: {sejour_id} -> {e}')
