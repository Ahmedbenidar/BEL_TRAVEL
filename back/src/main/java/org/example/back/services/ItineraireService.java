package org.example.back.services;

import org.example.back.entities.Itineraire;
import org.example.back.repositories.ItineraireRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ItineraireService {
    
    @Autowired
    private ItineraireRepository itineraireRepository;
    
    public List<Itineraire> getAllItineraires() {
        return itineraireRepository.findAll();
    }
    
    public List<Itineraire> getItinerairesBySejour(Long sejourId) {
        return itineraireRepository.findBySejourIdOrderByJourAsc(sejourId);
    }
    
    public Optional<Itineraire> getItineraireById(Long id) {
        return itineraireRepository.findById(id);
    }
    
    public Itineraire createItineraire(Itineraire itineraire) {
        return itineraireRepository.save(itineraire);
    }
    
    public Itineraire updateItineraire(Long id, Itineraire itineraireDetails) {
        Itineraire itineraire = itineraireRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Itineraire not found"));
        
        itineraire.setJour(itineraireDetails.getJour());
        itineraire.setTitre(itineraireDetails.getTitre());
        itineraire.setDescription(itineraireDetails.getDescription());
        itineraire.setLieuDepart(itineraireDetails.getLieuDepart());
        itineraire.setLieuArrivee(itineraireDetails.getLieuArrivee());
        itineraire.setDureeHeures(itineraireDetails.getDureeHeures());
        itineraire.setDistanceKm(itineraireDetails.getDistanceKm());
        itineraire.setDate(itineraireDetails.getDate());
        
        return itineraireRepository.save(itineraire);
    }
    
    public void deleteItineraire(Long id) {
        itineraireRepository.deleteById(id);
    }
}
