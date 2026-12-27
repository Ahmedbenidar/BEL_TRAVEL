package org.example.back.services;

import org.example.back.entities.Avis;
import org.example.back.repositories.AvisRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class AvisService {
    
    @Autowired
    private AvisRepository avisRepository;
    
    public List<Avis> getAllAvis() {
        return avisRepository.findAll();
    }
    
    public List<Avis> getAvisBySejour(Long sejourId) {
        return avisRepository.findBySejourIdAndPublieTrue(sejourId);
    }
    
    public List<Avis> getAvisByUtilisateur(Long utilisateurId) {
        return avisRepository.findByUtilisateurId(utilisateurId);
    }
    
    public List<Avis> getAllPublies() {
        return avisRepository.findByPublieTrue();
    }
    
    public Optional<Avis> getAvisById(Long id) {
        return avisRepository.findById(id);
    }
    
    public Avis createAvis(Avis avis) {
        avis.setDateAjout(LocalDate.now());
        avis.setPublie(true); // Auto-publish for simplicity
        return avisRepository.save(avis);
    }
    
    public Avis updateAvis(Long id, Avis avisDetails) {
        Avis avis = avisRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Avis not found"));
        
        avis.setNote(avisDetails.getNote());
        avis.setCommentaire(avisDetails.getCommentaire());
        avis.setPublie(avisDetails.isPublie());
        
        return avisRepository.save(avis);
    }
    
    public void deleteAvis(Long id) {
        avisRepository.deleteById(id);
    }
}
