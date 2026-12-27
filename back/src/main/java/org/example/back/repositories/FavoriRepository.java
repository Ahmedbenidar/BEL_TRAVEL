package org.example.back.repositories;

import org.example.back.entities.Favori;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriRepository extends JpaRepository<Favori, Long> {
    
    List<Favori> findByUtilisateurId(Long utilisateurId);
    
    Optional<Favori> findByUtilisateurIdAndSejourId(Long utilisateurId, Long sejourId);
    
    Boolean existsByUtilisateurIdAndSejourId(Long utilisateurId, Long sejourId);
    
    long countByUtilisateurId(Long utilisateurId);
}
