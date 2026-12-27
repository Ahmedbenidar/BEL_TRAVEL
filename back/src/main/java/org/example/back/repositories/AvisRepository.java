package org.example.back.repositories;

import org.example.back.entities.Avis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AvisRepository extends JpaRepository<Avis, Long> {
    
    List<Avis> findBySejourId(Long sejourId);
    
    List<Avis> findByUtilisateurId(Long utilisateurId);
    
    List<Avis> findBySejourIdAndPublieTrue(Long sejourId);
    
    List<Avis> findByPublieTrue();
    
    long countByUtilisateurId(Long utilisateurId);
}
