package org.example.back.repositories;

import org.example.back.entities.Devis;
import org.example.back.entities.EtatDevis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DevisRepository extends JpaRepository<Devis, Long> {
    
    List<Devis> findByUtilisateurId(Long utilisateurId);
    
    List<Devis> findBySejourId(Long sejourId);
    
    List<Devis> findByEtat(EtatDevis etat);
    
    List<Devis> findByReference(String reference);
    
    long countByEtat(EtatDevis etat);
    
    long countByEtatIn(List<EtatDevis> etats);
    
    long countByUtilisateurId(Long utilisateurId);
    
    List<Devis> findTop10ByOrderByDateDemandeDesc();
    
    @Query("SELECT d.sejour.destination, COUNT(d) FROM Devis d GROUP BY d.sejour.destination ORDER BY COUNT(d) DESC")
    List<Object[]> countByDestination();
}
