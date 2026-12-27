import json, urllib.request

# EUR to MAD conversion rate
RATE = 11

# Get all voyages
req = urllib.request.Request('http://localhost:8081/api/sejours?all=true')
resp = urllib.request.urlopen(req)
voyages = json.loads(resp.read())
if isinstance(voyages, dict) and 'value' in voyages:
    voyages = voyages['value']

for v in voyages:
    try:
        eur_price = float(v.get('prixBase', 0))
        mad_price = round(eur_price * RATE)
        
        body = json.dumps({
            'titre': v.get('titre', ''),
            'description': v.get('description', ''),
            'destination': v.get('destination', ''),
            'prixBase': mad_price,
            'dateDebut': v.get('dateDebut'),
            'dateFin': v.get('dateFin'),
            'nbJours': v.get('nbJours', 1),
            'nbMinParticipants': v.get('nbMinParticipants', 1),
            'nbMaxParticipants': v.get('nbMaxParticipants', 20),
            'categorie': v.get('categorie', 'Circuit'),
            'active': v.get('active', True),
            'saison': v.get('saison', 'BASSE'),
            'panoramaUrl': v.get('panoramaUrl', ''),
        }).encode()
        
        update_req = urllib.request.Request(
            f'http://localhost:8081/api/sejours/{v["id"]}',
            data=body, headers={'Content-Type': 'application/json'}, method='PUT'
        )
        urllib.request.urlopen(update_req)
        print(f'{v["id"]}: {v["destination"]} -> {eur_price}€ → {mad_price} MAD')
    except Exception as e:
        print(f'ERR {v.get("id")}: {e}')
