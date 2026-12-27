package org.example.back.services;

import org.example.back.entities.Devis;
import org.example.back.entities.EtatDevis;
import org.example.back.entities.Sejour;
import org.example.back.repositories.DevisRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class DevisService {
    
    @Autowired
    private DevisRepository devisRepository;
    
    @Autowired
    private SejourService sejourService;
    
    public List<Devis> getAllDevis() {
        return devisRepository.findAll();
    }
    
    public List<Devis> getDevisByUtilisateur(Long utilisateurId) {
        return devisRepository.findByUtilisateurId(utilisateurId);
    }
    
    public List<Devis> getDevisBySejour(Long sejourId) {
        return devisRepository.findBySejourId(sejourId);
    }
    
    public Optional<Devis> getDevisById(Long id) {
        return devisRepository.findById(id);
    }
    
    public Devis createDevis(Devis devis, Long sejourId, Long utilisateurId) {
        Sejour sejour = sejourService.getSejourById(sejourId)
            .orElseThrow(() -> new RuntimeException("Sejour not found"));
        
        devis.setReference("DEV-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        devis.setDateDemande(LocalDate.now());
        devis.setEtat(EtatDevis.NEW);
        
        // Calculate total price based on season and number of participants
        BigDecimal prixTotal = calculateTotalPrice(sejour, devis.getDateDebut(), devis.getDateFin(), devis.getNbParticipants());
        devis.setPrixTotal(prixTotal);
        
        return devisRepository.save(devis);
    }
    
    public Devis updateDevis(Long id, Devis devisDetails) {
        Devis devis = devisRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Devis not found"));
        
        devis.setDateDebut(devisDetails.getDateDebut());
        devis.setDateFin(devisDetails.getDateFin());
        devis.setNbParticipants(devisDetails.getNbParticipants());
        devis.setCommentaires(devisDetails.getCommentaires());
        
        // Recalculate total price
        BigDecimal prixTotal = calculateTotalPrice(devis.getSejour(), devis.getDateDebut(), devis.getDateFin(), devis.getNbParticipants());
        devis.setPrixTotal(prixTotal);
        
        return devisRepository.save(devis);
    }
    
    public void updateEtat(Long id, EtatDevis etat) {
        Devis devis = devisRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Devis not found"));
        devis.setEtat(etat);
        devisRepository.save(devis);
    }
    
    public void deleteDevis(Long id) {
        devisRepository.deleteById(id);
    }
    
    private BigDecimal calculateTotalPrice(Sejour sejour, LocalDate dateDebut, LocalDate dateFin, int nbParticipants) {
        BigDecimal prixBase = sejour.getPrixBase();
        
        // Apply seasonal multiplier
        BigDecimal saisonMultiplier = BigDecimal.ONE;
        switch (sejour.getSaison()) {
            case HAUTE:
                saisonMultiplier = BigDecimal.valueOf(1.5);
                break;
            case MOYENNE:
                saisonMultiplier = BigDecimal.valueOf(1.2);
                break;
            case BASSE:
                saisonMultiplier = BigDecimal.valueOf(1.0);
                break;
        }
        
        // Calculate number of days
        long jours = java.time.temporal.ChronoUnit.DAYS.between(dateDebut, dateFin);
        if (jours <= 0) jours = 1;
        
        // Calculate total price
        BigDecimal prixTotal = prixBase.multiply(saisonMultiplier)
                                      .multiply(BigDecimal.valueOf(jours))
                                      .multiply(BigDecimal.valueOf(nbParticipants));
        
        // Apply bulk discount if more than 4 participants
        if (nbParticipants > 4) {
            prixTotal = prixTotal.multiply(BigDecimal.valueOf(0.95));
        }
        
        return prixTotal;
    }
}
