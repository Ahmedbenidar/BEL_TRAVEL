package org.example.back.repositories;

import org.example.back.entities.Itineraire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItineraireRepository extends JpaRepository<Itineraire, Long> {
    
    List<Itineraire> findBySejourId(Long sejourId);
    
    List<Itineraire> findBySejourIdOrderByJourAsc(Long sejourId);
}
