package org.example.back.services;

import org.example.back.entities.Sejour;
import org.example.back.repositories.SejourRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class SejourService {
    
    @Autowired
    private SejourRepository sejourRepository;
    
    public List<Sejour> getAllSejours() {
        return sejourRepository.findAll();
    }
    
    public List<Sejour> getAllActiveSejours() {
        return sejourRepository.findByActiveTrue();
    }
    
    public Optional<Sejour> getSejourById(Long id) {
        return sejourRepository.findById(id);
    }
    
    public Sejour createSejour(Sejour sejour) {
        sejour.setDateAjout(LocalDate.now());
        if (sejour.getDateDebut() == null) sejour.setDateDebut(LocalDate.now().plusDays(30));
        if (sejour.getDateFin() == null) sejour.setDateFin(LocalDate.now().plusDays(37));
        if (sejour.getCategorie() == null) sejour.setCategorie("Circuit");
        if (sejour.getSaison() == null) sejour.setSaison(org.example.back.entities.Saison.BASSE);
        return sejourRepository.save(sejour);
    }
    
    public Sejour updateSejour(Long id, Sejour sejourDetails) {
        Sejour sejour = sejourRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Sejour not found"));
        
        if (sejourDetails.getTitre() != null) sejour.setTitre(sejourDetails.getTitre());
        if (sejourDetails.getDescription() != null) sejour.setDescription(sejourDetails.getDescription());
        if (sejourDetails.getDestination() != null) sejour.setDestination(sejourDetails.getDestination());
        if (sejourDetails.getPrixBase() != null) sejour.setPrixBase(sejourDetails.getPrixBase());
        if (sejourDetails.getDateDebut() != null) sejour.setDateDebut(sejourDetails.getDateDebut());
        if (sejourDetails.getDateFin() != null) sejour.setDateFin(sejourDetails.getDateFin());
        sejour.setNbJours(sejourDetails.getNbJours());
        sejour.setNbMinParticipants(sejourDetails.getNbMinParticipants());
        sejour.setNbMaxParticipants(sejourDetails.getNbMaxParticipants());
        sejour.setPlacesDisponibles(sejourDetails.getPlacesDisponibles());
        if (sejourDetails.getCategorie() != null) sejour.setCategorie(sejourDetails.getCategorie());
        sejour.setActive(sejourDetails.isActive());
        if (sejourDetails.getSaison() != null) sejour.setSaison(sejourDetails.getSaison());
        if (sejourDetails.getPanoramaUrl() != null) sejour.setPanoramaUrl(sejourDetails.getPanoramaUrl());
        
        return sejourRepository.save(sejour);
    }
    
    public void deleteSejour(Long id) {
        sejourRepository.deleteById(id);
    }
    
    public List<Sejour> rechercherSejours(String destination, String categorie, 
                                        LocalDate dateDebut, LocalDate dateFin, 
                                        BigDecimal prixMax) {
        if (destination != null && !destination.isEmpty()) {
            return sejourRepository.findByDestinationContainingIgnoreCaseAndActiveTrue(destination);
        }
        if (categorie != null && !categorie.isEmpty()) {
            return sejourRepository.findByCategorie(categorie);
        }
        if (dateDebut != null && dateFin != null) {
            return sejourRepository.findByDateDebutAfterAndDateFinBefore(dateDebut, dateFin);
        }
        if (prixMax != null) {
            return sejourRepository.findByPrixBaseLessThanEqual(prixMax);
        }
        return sejourRepository.findByActiveTrue();
    }
}
