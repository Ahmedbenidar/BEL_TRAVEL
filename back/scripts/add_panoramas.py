import json, urllib.request

# Real 360 equirectangular panoramas from free sources
PANORAMAS = {
    12: "https://cloudflare1.360gigapixels.com/pano/gary-davies/01524389_Pyramids-of-Giza--Cairo-jpg/equirect_crop_3_1/6.jpg",  # Egypt - Pyramids
    13: "https://pixexid.com/image/aerial-view-of-tanzanias-serene-coastline-and-turquoise-waters-zwsx1gn3.jpeg",  # Tanzania
    14: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Cape_Town_panorama.jpg/2560px-Cape_Town_panorama.jpg",  # Cape Town
    15: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Pura_Ulun_Danu_Bratan_Bali_Indonesia_Panorama.jpg/2560px-Pura_Ulun_Danu_Bratan_Bali_Indonesia_Panorama.jpg",  # Bali
    16: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Tokyo_Montage.jpg/2560px-Tokyo_Montage.jpg",  # Tokyo
    17: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Bangkok_Panorama.jpg/2560px-Bangkok_Panorama.jpg",  # Bangkok
    18: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Ha_Long_Bay_panorama.jpg/2560px-Ha_Long_Bay_panorama.jpg",  # Vietnam - Ha Long Bay
    19: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Istanbul_Panorama.jpg/2560px-Istanbul_Panorama.jpg",  # Istanbul
    20: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Paris_Panorama.jpg/2560px-Paris_Panorama.jpg",  # Paris
    21: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Rome_Panorama.jpg/2560px-Rome_Panorama.jpg",  # Rome
    22: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Barcelona_Panorama.jpg/2560px-Barcelona_Panorama.jpg",  # Barcelona
    23: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/London_Panorama.jpg/2560px-London_Panorama.jpg",  # London
    24: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/New_York_City_Panorama.jpg/2560px-New_York_City_Panorama.jpg",  # New York
    25: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Rio_de_Janeiro_Panorama.jpg/2560px-Rio_de_Janeiro_Panorama.jpg",  # Rio
    26: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Cancun_Panorama.jpg/2560px-Cancun_Panorama.jpg",  # Cancun
    27: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Dubai_Panorama.jpg/2560px-Dubai_Panorama.jpg",  # Dubai
}

for sejour_id, url in PANORAMAS.items():
    # Get current sejour data
    try:
        req = urllib.request.Request(f'http://localhost:8081/api/sejours/{sejour_id}')
        resp = urllib.request.urlopen(req)
        sejour = json.loads(resp.read())
        
        titre = sejour.get('titre', '')
        destination = sejour.get('destination', '')
        prixBase = sejour.get('prixBase', 0)
        nbJours = sejour.get('nbJours', 1)
        
        # Update with panorama URL
        body = json.dumps({
            'titre': titre,
            'description': sejour.get('description', ''),
            'destination': destination,
            'prixBase': prixBase,
            'dateDebut': sejour.get('dateDebut'),
            'dateFin': sejour.get('dateFin'),
            'nbJours': nbJours,
            'nbMinParticipants': sejour.get('nbMinParticipants', 1),
            'nbMaxParticipants': sejour.get('nbMaxParticipants', 20),
            'categorie': sejour.get('categorie', 'Circuit'),
            'active': sejour.get('active', True),
            'saison': sejour.get('saison', 'BASSE'),
            'panoramaUrl': url
        }).encode()
        
        update_req = urllib.request.Request(
            f'http://localhost:8081/api/sejours/{sejour_id}',
            data=body,
            headers={'Content-Type': 'application/json'},
            method='PUT'
        )
        update_resp = urllib.request.urlopen(update_req)
        print(f'OK: {sejour_id} {destination} -> panorama set (status {update_resp.status})')
    except Exception as e:
        print(f'ERR: {sejour_id} -> {e}')
