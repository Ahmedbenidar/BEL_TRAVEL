package org.example.back.repositories;

import org.example.back.entities.Sejour;
import org.example.back.entities.Saison;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface SejourRepository extends JpaRepository<Sejour, Long> {
    
    List<Sejour> findByDestinationContainingIgnoreCase(String destination);
    
    List<Sejour> findByCategorie(String categorie);
    
    List<Sejour> findByDateDebutAfterAndDateFinBefore(LocalDate dateDebut, LocalDate dateFin);
    
    List<Sejour> findByPrixBaseLessThanEqual(BigDecimal prixMax);
    
    List<Sejour> findByActiveTrue();
    
    List<Sejour> findBySaison(Saison saison);
    
    List<Sejour> findByDestinationContainingIgnoreCaseAndActiveTrue(String destination);
    
    long countByActiveTrue();
    
    @Query("SELECT s FROM Sejour s WHERE s.dateDebut >= :dateDebut AND s.dateFin <= :dateFin AND s.prixBase <= :prixMax AND s.active = true")
    List<Sejour> rechercherSejours(@Param("dateDebut") LocalDate dateDebut, 
                                   @Param("dateFin") LocalDate dateFin,
                                   @Param("prixMax") BigDecimal prixMax);
}
